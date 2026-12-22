// EXHIBITOR routes: profile + "Register Exhibition" (booth -> date -> time slot)
var express = require("express");
var h = require("./helpers");
var sendemail = require("../service/emailservice.js");
var router = express.Router();

async function myRequest(db, userId) {
  return db.collection("exhibitors").findOne({ "userid": new h.ObjectId(userId), "status": "approved" }, { "sort": { "createdAt": -1 } });
}

function profileShape(r, boothId) {
  var docStatus = r.status === "approved" ? "Verified" : r.status === "rejected" ? "Rejected" : "Pending";
  return {
    "companyName": r.companyname, "tagline": r.tagline || "", "category": r.category || "", "website": r.website || "",
    "country": r.country || "", "city": r.city || "", "description": r.companydescription || "",
    "logoInitials": String(r.companyname || "").slice(0, 2).toUpperCase(), "logo": h.fileUrl(r.logo),
    "assignedBoothId": boothId || null,
    "documents": r.document ? [{
      "id": "doc-" + r._id, "name": r.documentName || String(r.document).split(/[\\/]/).pop(),
      "type": "Company Registration", "status": docStatus, "url": h.fileUrl(r.document)
    }] : []
  };
}

// GET /portal/exhibitor/profile
router.get("/profile", async (req, res) => {
  var db = await h.ConnectToDb();
  var r = await myRequest(db, req.user.id);
  if (!r) return res.json({ "profile": null });
  var expo = await db.collection("expos").findOne(
    { "createdBy.userid": r.userid, "status": { "$in": ["pending", "approved"] }, "boothId": { "$exists": true } }, { "sort": { "createdAt": -1 } }
  );
  res.json({ "profile": profileShape(r, expo && expo.boothId) });
});

// PUT /portal/exhibitor/profile  (country aur city locked hain)
router.put("/profile", async (req, res) => {
  var b = req.body || {};
  var set = {};
  if (b.companyName !== undefined) {
    var name = String(b.companyName).trim();
    if (!name) return res.status(400).json({ "message": "Company name cannot be empty." });
    set.companyname = name;
  }
  if (b.tagline !== undefined) set.tagline = String(b.tagline).trim();
  if (b.category !== undefined) set.category = String(b.category).trim();
  if (b.website !== undefined) set.website = String(b.website).trim();
  if (b.description !== undefined) set.companydescription = String(b.description).trim();

  var db = await h.ConnectToDb();
  var r = await myRequest(db, req.user.id);
  if (!r) return res.status(404).json({ "message": "Exhibitor profile not found." });
  await db.collection("exhibitors").updateOne({ "_id": r._id }, { "$set": set });
  var fresh = await db.collection("exhibitors").findOne({ "_id": r._id });
  res.json({ "profile": profileShape(fresh) });
});

// GET /portal/exhibitor/exhibitions -> meri registered exhibitions
router.get("/exhibitions", async (req, res) => {
  var db = await h.ConnectToDb();
  var r = await myRequest(db, req.user.id);
  var me = await db.collection("users").findOne({ "_id": new h.ObjectId(req.user.id) });
  var list = await db.collection("expos").find({ "createdBy.userid": new h.ObjectId(req.user.id), "source": "portal" }).sort({ "createdAt": -1 }).toArray();
  var exhibitor = { "companyName": r && r.companyname, "name": me && me.name, "email": me && me.email, "city": r && r.city, "photo": me && me.photo };
  res.json({ "data": list.map(function (e) { return h.mapRequest(e, exhibitor); }) });
});

// POST /portal/exhibitor/exhibitions
router.post("/exhibitions", async (req, res) => {
  var b = req.body || {};
  var topic = String(b.topic || "").trim();
  var description = String(b.description || "").trim();
  var type = String(b.type || "").trim().toLowerCase();
  var fee = String(b.fee || "").trim().toLowerCase();
  var feeAmount = fee === "paid" ? Number(b.feeAmount) : 0;
  var boothId = String(b.boothId || "").trim().toUpperCase();
  var date = String(b.date || "").trim();
  var timeSlot = String(b.timeSlot || "").trim();
  var seats = b.seats === undefined ? h.DEFAULT_SEATS : Number(b.seats);
  var poster = String(b.poster || "");

  if (!Number.isInteger(seats) || seats < 1 || seats > 1000) return res.status(400).json({ "message": "Seats must be a whole number between 1 and 1000." });
  if (poster && !/^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(poster)) return res.status(400).json({ "message": "The poster must be a JPEG, PNG or WebP image." });
  if (poster.length > 2500000) return res.status(413).json({ "message": "The poster is too large. Use an image under 1.8 MB." });
  if (!topic) return res.status(400).json({ "message": "Please choose or enter a topic." });
  if (topic.length > 120) return res.status(400).json({ "message": "Topic is too long." });
  if (!description) return res.status(400).json({ "message": "Please add a description." });
  if (type !== "workshop" && type !== "event") return res.status(400).json({ "message": "Type must be Workshop or Event." });
  if (fee !== "free" && fee !== "paid") return res.status(400).json({ "message": "Fee must be Free or Paid." });
  if (fee === "paid" && !(feeAmount > 0)) return res.status(400).json({ "message": "Enter the fee amount for a paid exhibition." });
  if (feeAmount > 10000) return res.status(400).json({ "message": "Fee cannot be more than $10,000." });
  if (h.TIME_SLOTS.indexOf(timeSlot) === -1) return res.status(400).json({ "message": "Please select a time slot." });

  var range = h.slotRange(date, timeSlot);
  var tomorrow = new Date(); tomorrow.setHours(0, 0, 0, 0); tomorrow.setDate(tomorrow.getDate() + 1);
  if (!range || range.start < tomorrow) return res.status(400).json({ "message": "Please select a valid future date." });

  var db = await h.ConnectToDb();
  await h.ensureBooths(db);
  var company = await myRequest(db, req.user.id);
  if (!company) return res.status(403).json({ "message": "Your exhibitor profile is not approved yet." });

  // booth sirf tab milta hai jab Available ho (ek hi query mein check + hold, double booking nahi hoti)
  var booth = await db.collection("boothInventory").findOneAndUpdate(
    { "boothId": boothId, "status": "Available" },
    { "$set": { "status": "Reserved", "exhibitorName": company.companyname + " (Hold)" } },
    { "returnDocument": "after" }
  );
  if (!booth) return res.status(409).json({ "message": "That booth is no longer available." });

  var clash = await db.collection("expos").findOne({ "boothId": boothId, "slotDate": date, "timeSlot": timeSlot, "status": { "$in": ["pending", "approved"] } });
  if (clash) {
    await db.collection("boothInventory").updateOne({ "boothId": boothId }, { "$set": { "status": "Available", "exhibitorName": null, "expoId": null } });
    return res.status(409).json({ "message": "That time slot was just taken. Pick another." });
  }

  var expo = {
    "title": topic, "description": description, "theme": null, "category": company.category || "Exhibition",
    "venue": "Booth " + booth.boothId + " · " + booth.floor, "city": company.city || "",
    "hallNumber": booth.floor, "boothNumber": booth.boothId, "boothId": booth.boothId, "floor": booth.floor, "boothSize": booth.size,
    "type": type, "expoType": fee, "amount": feeAmount, "currency": "USD",
    "totalSeats": seats, "availableSeats": seats, "seatStatus": "available", "poster": poster,
    "startDate": range.start, "endDate": range.end, "slotDate": date, "timeSlot": timeSlot,
    "status": "pending", "source": "portal", "createdBy": { "userid": new h.ObjectId(req.user.id) }, "createdAt": new Date()
  };
  var result = await db.collection("expos").insertOne(expo);
  await db.collection("boothInventory").updateOne({ "boothId": booth.boothId }, { "$set": { "expoId": result.insertedId } });

  await db.collection("Notifications").insertOne({
    "sendTo": "admin", "title": "Exhibition submitted", "exhibitionid": result.insertedId,
    "message": company.companyname + " requested Booth " + booth.boothId + " for \"" + topic + "\".", "isRead": false, "createdAt": new Date()
  });
  expo._id = result.insertedId;
  var meUser = await db.collection("users").findOne({ "_id": new h.ObjectId(req.user.id) });
  res.json({ "ok": true, "data": h.mapRequest(expo, { "companyName": company.companyname, "city": company.city, "name": meUser && meUser.name, "email": meUser && meUser.email, "photo": meUser && meUser.photo }) });
});

// ---------------- Helpers ----------------
var esc = function (t) { return String(t || "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;"); };

async function myExpo(db, id, userId) {
  if (!h.isId(id)) return null;
  return db.collection("expos").findOne({ "_id": new h.ObjectId(id), "createdBy.userid": new h.ObjectId(userId) });
}

async function notifyAdmins(db, doc) {
  var admins = await db.collection("users").find({ "role": "admin" }).toArray();
  if (admins.length) {
    await db.collection("Notifications").insertMany(admins.map(function (a) {
      return Object.assign({ "sendTo": "admin", "userid": a._id, "isRead": false, "createdAt": new Date() }, doc);
    }));
  }
  return admins;
}

// Attendee ko wapas paisa + seat (reject / cancel / remove par)
async function releaseRegistration(db, reg) {
  if (reg.paid > 0) await db.collection("users").updateOne({ "_id": reg.userid }, { "$inc": { "income": reg.paid } });
  await db.collection("expos").updateOne({ "_id": reg.exhibitionid }, { "$inc": { "availableSeats": 1 } });
}

// ---------------- Edit my exhibition ----------------
// PUT /portal/exhibitor/exhibitions/:id   (booth, date aur slot lock hain; baqi cheezein badal sakte hain)
router.put("/exhibitions/:id", async (req, res) => {
  var db = await h.ConnectToDb();
  var expo = await myExpo(db, req.params.id, req.user.id);
  if (!expo) return res.status(404).json({ "message": "Exhibition not found." });
  if (expo.status === "completed" || expo.status === "rejected") return res.status(409).json({ "message": "A " + expo.status + " exhibition cannot be edited." });

  var b = req.body || {};
  var set = {};
  if (b.topic !== undefined) {
    var topic = String(b.topic).trim();
    if (!topic || topic.length > 120) return res.status(400).json({ "message": "Topic is required (max 120 characters)." });
    set.title = topic;
  }
  if (b.description !== undefined) {
    var d = String(b.description).trim();
    if (!d) return res.status(400).json({ "message": "Description cannot be empty." });
    set.description = d;
  }
  if (b.type !== undefined) {
    var type = String(b.type).toLowerCase();
    if (type !== "workshop" && type !== "event") return res.status(400).json({ "message": "Type must be Workshop or Event." });
    set.type = type;
  }
  if (b.fee !== undefined || b.feeAmount !== undefined) {
    var fee = String(b.fee || (expo.expoType === "paid" ? "paid" : "free")).toLowerCase();
    var amount = fee === "paid" ? Number(b.feeAmount !== undefined ? b.feeAmount : expo.amount) : 0;
    if (fee !== "free" && fee !== "paid") return res.status(400).json({ "message": "Fee must be Free or Paid." });
    if (fee === "paid" && !(amount > 0)) return res.status(400).json({ "message": "Enter the fee amount for a paid exhibition." });
    if ((fee !== expo.expoType || amount !== Number(expo.amount || 0)) && (await db.collection("Registrations").countDocuments({ "exhibitionid": expo._id })) > 0) {
      return res.status(409).json({ "message": "The fee cannot be changed after attendees have registered." });
    }
    set.expoType = fee; set.amount = amount;
  }
  if (!Object.keys(set).length) return res.status(400).json({ "message": "Nothing to update." });
  await db.collection("expos").updateOne({ "_id": expo._id }, { "$set": set });
  var fresh = await db.collection("expos").findOne({ "_id": expo._id });
  var company = await myRequest(db, req.user.id);
  res.json({ "ok": true, "data": h.mapRequest(fresh, { "companyName": company && company.companyname, "city": company && company.city }) });
});

// ---------------- Attendees of my exhibition ----------------
// GET /portal/exhibitor/exhibitions/:id/registrations
router.get("/exhibitions/:id/registrations", async (req, res) => {
  var db = await h.ConnectToDb();
  var expo = await myExpo(db, req.params.id, req.user.id);
  if (!expo) return res.status(404).json({ "message": "Exhibition not found." });
  var regs = await db.collection("Registrations").find({ "exhibitionid": expo._id }).sort({ "registeredAt": -1 }).toArray();
  var out = [];
  for (var r of regs) {
    var u = await db.collection("users").findOne({ "_id": r.userid }, { "projection": { "name": 1, "email": 1 } });
    out.push({
      "id": String(r._id), "ticketNo": h.ticketNo(r._id), "name": (u && u.name) || r.userName || "", "email": u ? u.email : "",
      "status": r.status || "approved", "paid": r.paid || 0, "registeredAt": r.registeredAt
    });
  }
  res.json({ "data": out, "expo": { "id": String(expo._id), "title": expo.title, "currency": expo.currency || "USD" } });
});

async function ownReg(db, regId, userId) {
  if (!h.isId(regId)) return {};
  var reg = await db.collection("Registrations").findOne({ "_id": new h.ObjectId(regId) });
  if (!reg) return {};
  var expo = await db.collection("expos").findOne({ "_id": reg.exhibitionid, "createdBy.userid": new h.ObjectId(userId) });
  return expo ? { "reg": reg, "expo": expo } : {};
}

function tellAttendee(db, reg, expo, title, text, email) {
  db.collection("Notifications").insertOne({
    "sendTo": "attendee", "userid": reg.userid, "exhibitionid": expo._id, "exhibitionName": expo.title, "registrationid": reg._id,
    "title": title, "message": text, "isRead": false, "createdAt": new Date()
  });
  if (email) sendemail(email, title, "<p>" + esc(text) + "</p>", function () {});
}

// PUT /portal/exhibitor/registrations/:regId  { status: approved | rejected | cancelled }
router.put("/registrations/:regId", async (req, res) => {
  var status = String((req.body || {}).status || "").toLowerCase();
  if (["approved", "rejected", "cancelled"].indexOf(status) === -1) return res.status(400).json({ "message": "Status must be approved, rejected or cancelled." });
  var db = await h.ConnectToDb();
  var own = await ownReg(db, req.params.regId, req.user.id);
  if (!own.reg) return res.status(404).json({ "message": "Registration not found in your exhibitions." });
  var current = own.reg.status || "approved";
  if (current === status) return res.json({ "ok": true, "status": status });
  if (current === "rejected" || current === "cancelled") return res.status(409).json({ "message": "This registration is already " + current + "." });

  await db.collection("Registrations").updateOne({ "_id": own.reg._id }, { "$set": { "status": status, "reviewedAt": new Date() } });
  if (status !== "approved") await releaseRegistration(db, own.reg);
  var u = await db.collection("users").findOne({ "_id": own.reg.userid }, { "projection": { "email": 1 } });
  tellAttendee(db, own.reg, own.expo, "Registration " + status, "Your registration for " + own.expo.title + " has been " + status + "." + (status !== "approved" && own.reg.paid > 0 ? " Your payment was refunded." : ""), u && u.email);
  res.json({ "ok": true, "status": status });
});

// DELETE /portal/exhibitor/registrations/:regId  -> attendee ko hata do
router.delete("/registrations/:regId", async (req, res) => {
  var db = await h.ConnectToDb();
  var own = await ownReg(db, req.params.regId, req.user.id);
  if (!own.reg) return res.status(404).json({ "message": "Registration not found in your exhibitions." });
  var current = own.reg.status || "approved";
  await db.collection("Registrations").deleteOne({ "_id": own.reg._id });
  if (current !== "rejected" && current !== "cancelled") await releaseRegistration(db, own.reg);
  var u = await db.collection("users").findOne({ "_id": own.reg.userid }, { "projection": { "email": 1 } });
  tellAttendee(db, own.reg, own.expo, "Registration removed", "You were removed from " + own.expo.title + " by the exhibitor." + (current !== "rejected" && current !== "cancelled" && own.reg.paid > 0 ? " Your payment was refunded." : ""), u && u.email);
  res.json({ "ok": true });
});

// POST /portal/exhibitor/exhibitions/:id/report  { complaint, emails? }  -> admin ko complaint
router.post("/exhibitions/:id/report", async (req, res) => {
  var complaint = String((req.body || {}).complaint || "").trim();
  var emails = Array.isArray((req.body || {}).emails) ? req.body.emails.map(function (e) { return String(e).trim().toLowerCase(); }).filter(Boolean) : [];
  if (!complaint) return res.status(400).json({ "message": "Enter the complaint." });
  for (var e of emails) if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e)) return res.status(400).json({ "message": "Invalid email address: " + e });
  var db = await h.ConnectToDb();
  var expo = await myExpo(db, req.params.id, req.user.id);
  if (!expo) return res.status(404).json({ "message": "Exhibition not found." });
  var me = await db.collection("users").findOne({ "_id": new h.ObjectId(req.user.id) });
  var now = new Date();
  await db.collection("Reports").insertOne({ "exhibitorid": me._id, "exhibitionid": expo._id, "exhibitionName": expo.title, "complaint": complaint, "attendeeEmails": emails, "status": "pending", "createdAt": now });
  await db.collection("Messages").insertOne({
    "from": "exhibitor", "to": "admin", "exhibitorid": me._id, "exhibitorName": me.name || me.email, "exhibitionid": expo._id, "exhibitionName": expo.title,
    "topic": "complaint", "subject": "Complaint: " + expo.title, "message": complaint + (emails.length ? "\n\nAbout: " + emails.join(", ") : ""), "isRead": false, "createdAt": now
  });
  var admins = await notifyAdmins(db, { "type": "complaint", "title": "New report and complaint: " + expo.title, "message": (me.name || me.email) + " reported: " + complaint.slice(0, 160), "exhibitorid": me._id, "exhibitionid": expo._id });
  admins.forEach(function (a) { sendemail(a.email, "Report and complaint: " + expo.title, "<p><b>" + esc(me.name || me.email) + "</b> reported an issue about <b>" + esc(expo.title) + "</b>:</p><p>" + esc(complaint) + "</p>" + (emails.length ? "<p>Attendees: " + esc(emails.join(", ")) + "</p>" : ""), function () {}); });
  res.json({ "ok": true });
});

// ---------------- Messages with the organizer (admin) ----------------
function mapMessage(m, meFrom) {
  return {
    "id": String(m._id), "fromMe": m.from === meFrom, "sender": m.from === "admin" ? (m.adminName || "Organizer") : (m.exhibitorName || "Exhibitor"),
    "subject": m.subject || "", "text": m.message, "topic": m.topic || "general", "exhibitionName": m.exhibitionName || "",
    "isRead": !!m.isRead, "createdAt": m.createdAt
  };
}
router.mapMessage = mapMessage;

// GET /portal/exhibitor/messages
router.get("/messages", async (req, res) => {
  var db = await h.ConnectToDb();
  var list = await db.collection("Messages").find({ "exhibitorid": new h.ObjectId(req.user.id) }).sort({ "createdAt": 1 }).toArray();
  res.json({ "data": list.map(function (m) { return mapMessage(m, "exhibitor"); }), "unread": list.filter(function (m) { return m.from === "admin" && !m.isRead; }).length });
});

// POST /portal/exhibitor/messages  { message, subject?, exhibitionId? }
router.post("/messages", async (req, res) => {
  var b = req.body || {};
  var text = String(b.message || "").trim();
  var subject = String(b.subject || "").trim();
  if (!text) return res.status(400).json({ "message": "Enter the message." });
  if (text.length > 2000) return res.status(400).json({ "message": "Message is too long (max 2000 characters)." });
  if (subject.length > 120) return res.status(400).json({ "message": "Subject is too long (max 120 characters)." });
  var db = await h.ConnectToDb();
  var me = await db.collection("users").findOne({ "_id": new h.ObjectId(req.user.id) });
  var expo = b.exhibitionId ? await myExpo(db, b.exhibitionId, req.user.id) : null;
  var admins = await db.collection("users").find({ "role": "admin" }).toArray();
  if (!admins.length) return res.status(503).json({ "message": "No organizer is available to receive the message." });
  var now = new Date();
  var doc = {
    "from": "exhibitor", "to": "admin", "exhibitorid": me._id, "exhibitorName": me.name || me.email,
    "exhibitionid": expo ? expo._id : null, "exhibitionName": expo ? expo.title : "", "topic": "general",
    "subject": subject || (expo ? "Exhibition: " + expo.title : "Message from exhibitor"), "message": text, "isRead": false, "createdAt": now
  };
  var saved = await db.collection("Messages").insertOne(doc);
  doc._id = saved.insertedId;
  await notifyAdmins(db, { "type": "exhibitor_message", "title": "New message: " + doc.subject, "message": (me.name || me.email) + ": " + text.slice(0, 160), "exhibitorid": me._id, "messageid": saved.insertedId });
  admins.forEach(function (a) { sendemail(a.email, "Message from exhibitor: " + doc.subject, "<p><b>" + esc(doc.exhibitorName) + "</b> wrote:</p><p>" + esc(text) + "</p>", function () {}); });
  res.json({ "ok": true, "data": mapMessage(doc, "exhibitor") });
});

// PUT /portal/exhibitor/messages/read -> organizer ke messages parhe hue
router.put("/messages/read", async (req, res) => {
  var db = await h.ConnectToDb();
  await db.collection("Messages").updateMany({ "exhibitorid": new h.ObjectId(req.user.id), "from": "admin", "isRead": false }, { "$set": { "isRead": true } });
  res.json({ "ok": true });
});

module.exports = router;
