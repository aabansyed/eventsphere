// ATTENDEE routes: events ke liye register / cancel, aur "Become an exhibitor" request
var express = require("express");
var multer = require("multer");
var h = require("./helpers");
var sendemail = require("../service/emailservice.js");
var router = express.Router();

var upload = multer({
  "storage": require("../storage").storage,
  "limits": { "fileSize": 4 * 1024 * 1024 },
  "fileFilter": function (req, file, cb) {
    var ok = (file.fieldname === "logo" && file.mimetype.startsWith("image/")) ||
             (file.fieldname === "document" && (["application/pdf", "image/jpeg", "image/png", "application/vnd.openxmlformats-officedocument.wordprocessingml.document"].indexOf(file.mimetype) !== -1 || /\.docx$/i.test(file.originalname)));
    cb(null, ok);
  }
}).fields([{ "name": "logo", "maxCount": 1 }, { "name": "document", "maxCount": 5 }]);

// GET /portal/attendee/registrations  -> mere registered events + wallet
router.get("/registrations", async (req, res) => {
  var db = await h.ConnectToDb();
  var uid = new h.ObjectId(req.user.id);
  var user = await db.collection("users").findOne({ "_id": uid });
  var list = await db.collection("Registrations").find({ "userid": uid }).toArray();
  res.json({
    "wallet": user ? user.income || 0 : 0,
    "currency": user ? user.currency || "PKR" : "PKR",
    "registrations": list.map(function (r) {
      return { "registrationId": String(r._id), "ticketNo": h.ticketNo(r._id), "expoId": String(r.exhibitionid), "paid": r.paid || 0, "status": r.status || "approved", "registeredAt": r.registeredAt };
    })
  });
});

// POST /portal/attendee/registrations  { expoId }
router.post("/registrations", async (req, res) => {
  var expoId = String((req.body || {}).expoId || "");
  if (!h.isId(expoId)) return res.status(400).json({ "message": "Invalid event id" });

  var db = await h.ConnectToDb();
  var uid = new h.ObjectId(req.user.id);
  var expo = await db.collection("expos").findOne({ "_id": new h.ObjectId(expoId) });
  if (!expo || expo.status !== "approved") return res.status(404).json({ "message": "This event is not available" });
  var old = await db.collection("Registrations").findOne({ "exhibitionid": expo._id, "userid": uid });
  if (old && (old.status === "rejected" || old.status === "cancelled")) {
    return res.status(409).json({ "message": "Your registration for this event was " + old.status + " by the organizer." });
  }
  if (old) return res.status(409).json({ "message": "You are already registered." });

  var price = expo.expoType === "paid" ? Number(expo.amount) || 0 : 0;
  var total = Number(expo.totalSeats) || h.DEFAULT_SEATS;
  await db.collection("expos").updateOne(
    { "_id": expo._id, "availableSeats": { "$exists": false } }, { "$set": { "availableSeats": total } }
  );

  // 1. seat lo (agar seat nahi to yahin ruk jao)
  var seat = await db.collection("expos").updateOne(
    { "_id": expo._id, "availableSeats": { "$gt": 0 } }, { "$inc": { "availableSeats": -1 } }
  );
  if (seat.modifiedCount !== 1) return res.status(409).json({ "message": "This event is sold out." });

  // 2. wallet se paisa kato (paid event)
  if (price > 0) {
    var pay = await db.collection("users").updateOne(
      { "_id": uid, "income": { "$gte": price } }, { "$inc": { "income": -price } }
    );
    if (pay.modifiedCount !== 1) {
      await db.collection("expos").updateOne({ "_id": expo._id }, { "$inc": { "availableSeats": 1 } });
      var me = await db.collection("users").findOne({ "_id": uid });
      return res.status(402).json({ "message": "Not enough balance. You need " + price + ", wallet has " + (me ? me.income : 0) + "." });
    }
  }

  var now = new Date();
  var result = await db.collection("Registrations").insertOne({
    "exhibitionid": expo._id, "exhibitionName": expo.title, "userid": uid, "userName": req.user.name || req.user.email,
    "status": "approved", "paid": price, "registeredAt": now
  });
  await db.collection("Notifications").insertMany([
    { "sendTo": "exhibitor", "type": "new_registration", "exhibitorid": expo.createdBy && expo.createdBy.userid, "exhibitionid": expo._id,
      "exhibitionName": expo.title, "registrationid": result.insertedId, "userid": uid, "userName": req.user.name,
      "title": "New registration", "message": (req.user.name || req.user.email) + " registered for " + expo.title + ".", "isRead": false, "createdAt": now },
    { "sendTo": "attendee", "type": "registration_success", "userid": uid, "exhibitionid": expo._id, "exhibitionName": expo.title,
      "registrationid": result.insertedId, "title": "Registration successful", "message": "You have registered for " + expo.title + ".", "isRead": false, "createdAt": now }
  ]);

  var user = await db.collection("users").findOne({ "_id": uid });
  res.json({ "ok": true, "paid": price, "wallet": user ? user.income : 0, "ticketNo": h.ticketNo(result.insertedId) });

  // Ticket PDF email par (agar email chal rahi ho). Fail ho to registration par asar nahi.
  try {
    var regDoc = { "_id": result.insertedId, "status": "approved" };
    var pdf = await h.ticketPdf({ "expo": expo, "user": user, "registration": regDoc });
    var no = h.ticketNo(result.insertedId);
    var name = String(user.name || user.email).replace(/</g, "&lt;");
    sendemail(user.email, "You are registered: " + expo.title,
      "<p>Dear " + name + ",</p><p>Thank you for registering for <b>" + String(expo.title).replace(/</g, "&lt;") + "</b>. Your ticket <b>" + no + "</b> is attached.</p>",
      function () {}, [{ "filename": "ticket-" + no + ".pdf", "content": pdf, "contentType": "application/pdf" }]);
  } catch (mailErr) {
    console.log("Ticket email skipped:", mailErr.message);
  }
});

// DELETE /portal/attendee/registrations/:expoId  -> cancel + refund
router.delete("/registrations/:expoId", async (req, res) => {
  if (!h.isId(req.params.expoId)) return res.status(400).json({ "message": "Invalid event id" });
  var db = await h.ConnectToDb();
  var uid = new h.ObjectId(req.user.id);
  var eid = new h.ObjectId(req.params.expoId);
  var reg = await db.collection("Registrations").findOne({ "exhibitionid": eid, "userid": uid });
  if (!reg) return res.status(404).json({ "message": "You are not registered for this event." });

  await db.collection("Registrations").deleteOne({ "_id": reg._id });
  await db.collection("expos").updateOne({ "_id": eid }, { "$inc": { "availableSeats": 1 } });
  if (reg.paid > 0) await db.collection("users").updateOne({ "_id": uid }, { "$inc": { "income": reg.paid } });
  var user = await db.collection("users").findOne({ "_id": uid });
  res.json({ "ok": true, "refund": reg.paid || 0, "wallet": user ? user.income : 0 });
});

// GET /portal/attendee/exhibitor-request -> meri "become an exhibitor" request ka status
router.get("/exhibitor-request", async (req, res) => {
  var db = await h.ConnectToDb();
  var doc = await db.collection("exhibitors").findOne({ "userid": new h.ObjectId(req.user.id) }, { "sort": { "createdAt": -1 } });
  res.json({ "request": doc ? { "id": String(doc._id), "status": doc.status, "companyName": doc.companyname } : null });
});

// POST /portal/attendee/become-exhibitor   (multipart: logo, document + text fields)
router.post("/become-exhibitor", function (req, res) {
  upload(req, res, async function (uploadError) {
    if (uploadError) return res.status(400).json({ "message": uploadError.message });

    var b = req.body || {};
    var companyname = String(b.companyname || "").trim();
    var description = String(b.companydescription || "").trim();
    var logo = req.files && req.files.logo && req.files.logo[0];
    var docs = (req.files && req.files.document) || [];
    var doc = docs[0];

    if (!companyname) return res.status(400).json({ "message": "Company name is required." });
    if (description.length > 1000) return res.status(400).json({ "message": "Description is too long (max 1000 characters)." });
    if (!/^[\p{L}\p{N}][\p{L}\p{N}\p{M} &.,'()-]{1,79}$/u.test(companyname)) return res.status(400).json({ "message": "Company name has invalid characters." });
    if (!doc) return res.status(400).json({ "message": "Upload the company registration document (PDF, DOCX, JPG or PNG)." });

    var db = await h.ConnectToDb();
    var uid = new h.ObjectId(req.user.id);
    if (req.user.role === "exhibitor") return res.status(409).json({ "message": "You are already an exhibitor." });
    var account = await db.collection("users").findOne({ "_id": uid });
    var invited = Boolean(account && account.exhibitorInvitedAt && Date.now() - new Date(account.exhibitorInvitedAt).getTime() < 14 * 24 * 60 * 60 * 1000);
    if (invited) await db.collection("exhibitors").deleteMany({ "userid": uid, "status": "pending" });
    if (await db.collection("exhibitors").findOne({ "userid": uid, "status": "pending" })) {
      return res.status(409).json({ "message": "Your request is already pending." });
    }

    await db.collection("exhibitors").insertOne({
      "userid": uid, "companyname": companyname, "companydescription": description,
      "tagline": String(b.tagline || "").trim(), "category": String(b.category || "").trim(),
      "website": String(b.website || "").trim(), "country": String(b.country || "").trim(), "city": String(b.city || "").trim(),
      "expoInterest": String(b.expoInterest || "").trim(),
      "logo": logo ? logo.path : null, "document": doc.path, "documentName": doc.originalname,
      "documents": docs.map(function (d) { return { "path": d.path, "name": d.originalname }; }),
      "status": invited ? "approved" : "pending", "createdAt": new Date()
    });
    if (invited) {
      await db.collection("users").updateOne({ "_id": uid }, { "$set": { "role": "exhibitor" }, "$unset": { "exhibitorInvitedAt": "" } });
      return res.json({ "ok": true, "approved": true, "message": "Your exhibitor portal is ready." });
    }
    res.json({ "ok": true, "message": "Request sent. Wait for admin approval." });
  });
});

// ---------------- Tickets ----------------
async function myTicketData(db, regId, userId) {
  if (!h.isId(regId)) return null;
  var reg = await db.collection("Registrations").findOne({ "_id": new h.ObjectId(regId), "userid": new h.ObjectId(userId) });
  if (!reg) return null;
  var expo = await db.collection("expos").findOne({ "_id": reg.exhibitionid });
  var user = await db.collection("users").findOne({ "_id": new h.ObjectId(userId) });
  return expo && user ? { "reg": reg, "expo": expo, "user": user } : null;
}

// GET /portal/attendee/tickets -> meri saari tickets
router.get("/tickets", async (req, res) => {
  var db = await h.ConnectToDb();
  var list = await db.collection("Registrations").find({ "userid": new h.ObjectId(req.user.id) }).sort({ "registeredAt": -1 }).toArray();
  var out = [];
  for (var r of list) {
    var e = await db.collection("expos").findOne({ "_id": r.exhibitionid });
    if (!e) continue;
    var owner = e.createdBy && e.createdBy.userid ? await db.collection("exhibitors").findOne({ "userid": e.createdBy.userid }) : null;
    var m = h.mapExpo(e, owner && owner.companyname);
    var status = r.status || "approved";
    out.push({
      "registrationId": String(r._id), "ticketNo": h.ticketNo(r._id), "status": status, "paid": r.paid || 0,
      "registeredAt": r.registeredAt, "eventStatus": e.status,
      "ticketAvailable": e.status === "approved" && status === "approved",
      "expo": { "id": m.id, "title": m.title, "category": m.category, "venue": m.venue, "boothId": m.boothId, "floor": m.floor,
        "date": m.date, "slotDate": m.slotDate, "timeSlot": m.timeSlot, "price": m.price, "currency": m.currency, "exhibitorName": m.exhibitorName, "image": m.image }
    });
  }
  res.json({ "data": out });
});

// GET /portal/attendee/tickets/:regId/pdf -> PDF download
router.get("/tickets/:regId/pdf", async (req, res) => {
  var db = await h.ConnectToDb();
  var t = await myTicketData(db, req.params.regId, req.user.id);
  if (!t) return res.status(404).json({ "message": "Ticket not found." });
  if (t.expo.status !== "approved" || (t.reg.status || "approved") !== "approved") {
    return res.status(409).json({ "message": "A ticket is available only for an approved registration of an approved event." });
  }
  var pdf = await h.ticketPdf({ "expo": t.expo, "user": t.user, "registration": t.reg });
  res.setHeader("Content-Type", "application/pdf");
  res.setHeader("Content-Disposition", "attachment; filename=ticket-" + h.ticketNo(t.reg._id) + ".pdf");
  res.send(pdf);
});

// POST /portal/attendee/tickets/:regId/email  { email? } -> ticket PDF email par bhejo
router.post("/tickets/:regId/email", async (req, res) => {
  var db = await h.ConnectToDb();
  var t = await myTicketData(db, req.params.regId, req.user.id);
  if (!t) return res.status(404).json({ "message": "Ticket not found." });
  if (t.expo.status !== "approved" || (t.reg.status || "approved") !== "approved") {
    return res.status(409).json({ "message": "A ticket is available only for an approved registration of an approved event." });
  }
  var typed = String((req.body || {}).email || "").trim();
  if (typed && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(typed)) return res.status(400).json({ "message": "Please enter a valid email address." });
  var to = typed || t.user.email;
  var no = h.ticketNo(t.reg._id);
  var pdf = await h.ticketPdf({ "expo": t.expo, "user": t.user, "registration": t.reg });
  var html = "<p>Dear " + String(t.user.name || t.user.email).replace(/</g, "&lt;") + ",</p><p>Your ticket <b>" + no + "</b> for <b>" +
    String(t.expo.title).replace(/</g, "&lt;") + "</b> is attached as a PDF. Please bring it to the event.</p>";
  sendemail(to, "Your ticket - " + t.expo.title, html, function (err) {
    if (err) return res.status(502).json({ "message": "Could not send the email: " + err.message });
    res.json({ "ok": true, "sentTo": to });
  }, [{ "filename": "ticket-" + no + ".pdf", "content": pdf, "contentType": "application/pdf" }]);
});

module.exports = router;
