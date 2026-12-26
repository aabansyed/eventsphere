// ADMIN routes (server.js mein verifyToken + isAdmin laga hua hai): /admin/portal/...
var express = require("express");
var sendemail = require("../service/emailservice.js");
var h = require("./helpers");
var PDFDocument = require("pdfkit");
var router = express.Router();

var cap = function (s) { s = String(s || ""); return s.charAt(0).toUpperCase() + s.slice(1); };
var USER_STATUS_UI = { "confirmed": "Approved", "pending": "Pending", "blocked": "Rejected" };
var USER_STATUS_DB = { "approved": "confirmed", "pending": "pending", "rejected": "blocked" };
var SAFE_USER = { "password": 0, "pollKeyHash": 0, "resetOtpHash": 0, "resetOtpExpires": 0, "resetAttempts": 0, "otp": 0, "resetToken": 0, "resetTokenExpiry": 0 };

function notify(db, doc) {
  doc.isRead = false; doc.createdAt = new Date();
  return db.collection("Notifications").insertOne(doc);
}

async function freeBooth(db, expo) {
  if (!expo || !expo.boothId) return;
  await db.collection("boothInventory").updateOne(
    { "boothId": expo.boothId, "expoId": expo._id },
    { "$set": { "status": "Available", "exhibitorName": null, "expoId": null } }
  );
}

async function exhibitorInfo(db, userId) {
  if (!userId) return {};
  var user = await db.collection("users").findOne({ "_id": userId }, { "projection": { "name": 1, "email": 1, "photo": 1 } });
  var company = await db.collection("exhibitors").findOne({ "userid": userId }, { "sort": { "createdAt": -1 } });
  return {
    "name": user && user.name, "email": user && user.email, "photo": user && user.photo,
    "companyName": company && company.companyname, "city": company && company.city
  };
}

// ---------------- Exhibition requests ----------------
router.get("/exhibitions", async (req, res) => {
  var db = await h.ConnectToDb();
  var list = await db.collection("expos").find({ "source": "portal" }).sort({ "createdAt": -1 }).toArray();
  var out = [];
  for (var e of list) out.push(h.mapRequest(e, await exhibitorInfo(db, e.createdBy && e.createdBy.userid)));
  res.json({ "data": out });
});

router.post("/exhibitions/:id/decision", async (req, res) => {
  var decision = String((req.body || {}).decision || "").toLowerCase();
  var reason = String((req.body || {}).reason || "").trim();
  if (!h.isId(req.params.id)) return res.status(400).json({ "message": "Invalid id" });
  if (decision !== "approved" && decision !== "rejected") return res.status(400).json({ "message": "Decision must be approved or rejected." });

  var db = await h.ConnectToDb();
  var expo = await db.collection("expos").findOne({ "_id": new h.ObjectId(req.params.id) });
  if (!expo) return res.status(404).json({ "message": "Exhibition not found." });
  if (expo.status !== "pending") return res.status(409).json({ "message": "This request was already " + expo.status + "." });

  await db.collection("expos").updateOne({ "_id": expo._id }, { "$set": { "status": decision, "reviewedAt": new Date() } });
  var info = await exhibitorInfo(db, expo.createdBy && expo.createdBy.userid);

  if (decision === "approved") {
    await db.collection("boothInventory").updateOne(
      { "boothId": expo.boothId, "expoId": expo._id },
      { "$set": { "status": "Booked", "exhibitorName": info.companyName || info.name } }
    );
  } else {
    await freeBooth(db, expo);
  }

  var text = "Your exhibition \"" + expo.title + "\" has been " + decision + "." + (reason ? " Message from admin: " + reason : "");
  await notify(db, { "sendTo": "exhibitor", "userid": expo.createdBy && expo.createdBy.userid, "exhibitionid": expo._id, "title": "Exhibition " + decision, "message": text });
  if (info.email) sendemail(info.email, "Your exhibition has been " + decision, "<p>" + text.replace(/</g, "&lt;") + "</p>", function () {});
  res.json({ "ok": true, "status": cap(decision) });
});

router.delete("/exhibitions/:id", async (req, res) => {
  if (!h.isId(req.params.id)) return res.status(400).json({ "message": "Invalid id" });
  var db = await h.ConnectToDb();
  var expo = await db.collection("expos").findOne({ "_id": new h.ObjectId(req.params.id) });
  if (!expo) return res.status(404).json({ "message": "Exhibition not found." });
  await freeBooth(db, expo);
  await db.collection("expos").deleteOne({ "_id": expo._id });
  await db.collection("Registrations").deleteMany({ "exhibitionid": expo._id });
  res.json({ "ok": true });
});

// ---------------- Exhibitor requests (Become an exhibitor) ----------------
function mapExhibitorRequest(r, user) {
  return {
    "id": String(r._id), "userId": String(r.userid),
    "companyName": r.companyname, "contactName": user ? user.name : "", "email": user ? user.email : "",
    "website": r.website || "", "country": r.country || "", "city": r.city || "", "category": r.category || "",
    "tagline": r.tagline || "", "description": r.companydescription || "", "expoName": r.expoInterest || "",
    "logoUrl": h.fileUrl(r.logo), "documentUrl": h.fileUrl(r.document), "files": h.requestDocs(r),
    "documentName": r.documentName || (r.document ? String(r.document).split(/[\\/]/).pop() : ""),
    "submittedAt": r.createdAt ? new Date(r.createdAt).toISOString().slice(0, 10) : "", "status": cap(r.status)
  };
}

router.get("/exhibitor-requests", async (req, res) => {
  var db = await h.ConnectToDb();
  var list = await db.collection("exhibitors").find({}).sort({ "createdAt": -1 }).toArray();
  var out = [];
  for (var r of list) out.push(mapExhibitorRequest(r, await db.collection("users").findOne({ "_id": r.userid }, { "projection": { "name": 1, "email": 1 } })));
  res.json({ "data": out });
});

router.put("/exhibitor-requests/:id", async (req, res) => {
  var status = String((req.body || {}).status || "").toLowerCase();
  if (!h.isId(req.params.id)) return res.status(400).json({ "message": "Invalid id" });
  if (["approved", "rejected", "pending"].indexOf(status) === -1) return res.status(400).json({ "message": "Status must be approved, rejected or pending." });

  var db = await h.ConnectToDb();
  var r = await db.collection("exhibitors").findOne({ "_id": new h.ObjectId(req.params.id) });
  if (!r) return res.status(404).json({ "message": "Request not found." });

  await db.collection("exhibitors").updateOne({ "_id": r._id }, { "$set": { "status": status, "updatedAt": new Date() } });
  // approved = exhibitor, baaki sab attendee (admin ka role kabhi nahi badalta)
  await db.collection("users").updateOne({ "_id": r.userid, "role": { "$ne": "admin" } }, { "$set": { "role": status === "approved" ? "exhibitor" : "attendee" } });

  var user = await db.collection("users").findOne({ "_id": r.userid });
  var text = "Your request to become an exhibitor (" + r.companyname + ") is now " + status + ".";
  await notify(db, { "sendTo": status === "approved" ? "exhibitor" : "attendee", "userid": r.userid, "title": "Exhibitor request " + status, "message": text });
  if (user && user.email) sendemail(user.email, "Exhibitor request " + status, "<p>" + text.replace(/</g, "&lt;") + "</p>", function () {});
  res.json({ "ok": true, "status": cap(status) });
});

router.delete("/exhibitor-requests/:id", async (req, res) => {
  if (!h.isId(req.params.id)) return res.status(400).json({ "message": "Invalid id" });
  var db = await h.ConnectToDb();
  var r = await db.collection("exhibitors").findOne({ "_id": new h.ObjectId(req.params.id) });
  if (!r) return res.status(404).json({ "message": "Request not found." });
  await db.collection("exhibitors").deleteOne({ "_id": r._id });
  await db.collection("users").updateOne({ "_id": r.userid, "role": "exhibitor" }, { "$set": { "role": "attendee" } });
  res.json({ "ok": true });
});

// ---------------- Users ----------------
function mapUser(u, extra) {
  return Object.assign({
    "id": String(u._id), "name": u.name, "email": u.email,
    "role": u.role === "admin" ? "Admin / Organizer" : cap(u.role),
    "status": USER_STATUS_UI[u.status] || cap(u.status),
    "joined": (u.createdAt ? new Date(u.createdAt) : new Date()).toISOString().slice(0, 10),
    "phone": u.phone || "", "invited": Boolean(u.exhibitorInvitedAt), "photo": u.photo || "", "wallet": u.income || 0, "currency": u.currency || "PKR"
  }, extra || {});
}

router.get("/users", async (req, res) => {
  var db = await h.ConnectToDb();
  var list = await db.collection("users").find({}, { "projection": SAFE_USER }).sort({ "createdAt": -1 }).toArray();
  var counts = await db.collection("Registrations").aggregate([{ "$group": { "_id": "$userid", "n": { "$sum": 1 } } }]).toArray();
  var map = {};
  counts.forEach(function (c) { map[String(c._id)] = c.n; });
  res.json({ "data": list.map(function (u) { return mapUser(u, { "registrations": map[String(u._id)] || 0 }); }) });
});

router.get("/users/:id", async (req, res) => {
  if (!h.isId(req.params.id)) return res.status(400).json({ "message": "Invalid id" });
  var db = await h.ConnectToDb();
  var u = await db.collection("users").findOne({ "_id": new h.ObjectId(req.params.id) }, { "projection": SAFE_USER });
  if (!u) return res.status(404).json({ "message": "User not found." });
  var regs = await db.collection("Registrations").find({ "userid": u._id }).sort({ "registeredAt": -1 }).toArray();
  var company = await db.collection("exhibitors").findOne({ "userid": u._id }, { "sort": { "createdAt": -1 } });
  res.json({
    "data": mapUser(u, {
      "registrationList": regs.map(function (r) { return { "title": r.exhibitionName, "registeredAt": r.registeredAt, "paid": r.paid || 0 }; }),
      "company": company ? { "name": company.companyname, "country": company.country, "city": company.city, "category": company.category, "website": company.website, "status": cap(company.status) } : null
    })
  });
});

// Attendee ko exhibitor banne ki email invite. Role tabhi badalta hai jab wo details bhare.
router.post("/users/:id/invite-exhibitor", async (req, res) => {
  if (!h.isId(req.params.id)) return res.status(400).json({ "message": "Invalid id" });
  var db = await h.ConnectToDb();
  var user = await db.collection("users").findOne({ "_id": new h.ObjectId(req.params.id) });
  if (!user) return res.status(404).json({ "message": "User not found." });
  if (user.role !== "attendee") return res.status(400).json({ "message": "Only an attendee can be invited." });
  if (user.status !== "confirmed") return res.status(400).json({ "message": "Approve this account first." });
  if (await db.collection("exhibitors").findOne({ "userid": user._id, "status": "pending" })) {
    return res.status(409).json({ "message": "A request is already pending. Accept it in Exhibitor Requests." });
  }
  if (String(process.env.SKIP_EMAIL).toLowerCase() === "true") return res.status(400).json({ "message": "Email is off. Set SKIP_EMAIL=false on the backend." });
  var site = String(process.env.FRONTEND_URL || "").replace(/\/$/, "");
  if (!site) return res.status(500).json({ "message": "FRONTEND_URL is not set on the backend." });

  var link = site + "/get-started?role=exhibitor&invite=1";
  var html = "<p>Hello " + esc(user.name) + ",</p>" +
    "<p>The organizer has invited you to become an exhibitor on EventSphere. Please tell us about your company.</p>" +
    '<p><a href="' + link + '" style="display:inline-block;padding:12px 22px;background:#D4AF37;color:#111;text-decoration:none;border-radius:8px">Complete company details</a></p>' +
    "<p>This invitation is valid for 14 days. If you are not interested, simply ignore this email.</p>";

  var failed = await new Promise(function (done) {
    try { sendemail(user.email, "Invitation to become an exhibitor", html, function (err) { done(err); }); }
    catch (err) { done(err); }
  });
  if (failed) {
    console.log(failed.message);
    return res.status(502).json({ "message": "Email could not be sent. Check the email settings." });
  }
  await db.collection("users").updateOne({ "_id": user._id }, { "$set": { "exhibitorInvitedAt": new Date() } });
  res.json({ "ok": true });
});

router.put("/users/:id", async (req, res) => {
  var b = req.body || {};
  if (!h.isId(req.params.id)) return res.status(400).json({ "message": "Invalid id" });
  if (req.params.id === req.user.id) return res.status(400).json({ "message": "You cannot change your own account here." });
  var set = {};
  if (b.role !== undefined) {
    var role = String(b.role).toLowerCase().indexOf("admin") === 0 ? "admin" : String(b.role).toLowerCase();
    if (["attendee", "exhibitor", "admin"].indexOf(role) === -1) return res.status(400).json({ "message": "Invalid role." });
    set.role = role;
  }
  if (b.status !== undefined) {
    var st = USER_STATUS_DB[String(b.status).toLowerCase()] || String(b.status).toLowerCase();
    if (["confirmed", "pending", "blocked"].indexOf(st) === -1) return res.status(400).json({ "message": "Invalid status." });
    set.status = st;
  }
  if (!Object.keys(set).length) return res.status(400).json({ "message": "Nothing to update." });
  var db = await h.ConnectToDb();
  var r = await db.collection("users").updateOne({ "_id": new h.ObjectId(req.params.id) }, { "$set": set });
  if (!r.matchedCount) return res.status(404).json({ "message": "User not found." });
  res.json({ "ok": true });
});

router.delete("/users/:id", async (req, res) => {
  if (!h.isId(req.params.id)) return res.status(400).json({ "message": "Invalid id" });
  if (req.params.id === req.user.id) return res.status(400).json({ "message": "You cannot delete your own account." });
  var db = await h.ConnectToDb();
  var uid = new h.ObjectId(req.params.id);
  var user = await db.collection("users").findOne({ "_id": uid });
  if (!user) return res.status(404).json({ "message": "User not found." });

  var theirs = await db.collection("expos").find({ "createdBy.userid": uid }).toArray();
  for (var e of theirs) { await freeBooth(db, e); await db.collection("Registrations").deleteMany({ "exhibitionid": e._id }); }
  await db.collection("expos").deleteMany({ "createdBy.userid": uid });
  await db.collection("Registrations").deleteMany({ "userid": uid });
  await db.collection("exhibitors").deleteMany({ "userid": uid });
  await db.collection("Notifications").deleteMany({ "userid": uid });
  await db.collection("users").deleteOne({ "_id": uid });
  res.json({ "ok": true });
});

// ---------------- Contact leads ----------------
function mapLead(c) {
  return {
    "id": String(c._id), "ticketId": "TKT-" + String(c._id).slice(-5).toUpperCase(), "name": c.name, "email": c.email, "category": c.category || "General", "subject": c.subject || "(no subject)",
    "message": c.message, "isRead": !!c.isRead, "createdAt": c.createdAt,
    "status": c.isRead ? "Read" : "Unread", "submittedAt": c.createdAt
  };
}

router.get("/contacts", async (req, res) => {
  var db = await h.ConnectToDb();
  var list = await db.collection("contact").find({}).sort({ "createdAt": -1 }).toArray();
  res.json({ "data": list.map(mapLead) });
});

router.put("/contacts/:id", async (req, res) => {
  if (!h.isId(req.params.id)) return res.status(400).json({ "message": "Invalid id" });
  var db = await h.ConnectToDb();
  await db.collection("contact").updateOne({ "_id": new h.ObjectId(req.params.id) }, { "$set": { "isRead": (req.body || {}).isRead !== false } });
  res.json({ "ok": true });
});

router.delete("/contacts/:id", async (req, res) => {
  if (!h.isId(req.params.id)) return res.status(400).json({ "message": "Invalid id" });
  var db = await h.ConnectToDb();
  await db.collection("contact").deleteOne({ "_id": new h.ObjectId(req.params.id) });
  res.json({ "ok": true });
});

// ---------------- Messages with exhibitors ----------------
var esc = function (t) { return String(t || "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;"); };
var mapMsg = function (m) {
  return {
    "id": String(m._id), "fromMe": m.from === "admin", "sender": m.from === "admin" ? (m.adminName || "Organizer") : (m.exhibitorName || "Exhibitor"),
    "subject": m.subject || "", "text": m.message, "topic": m.topic || "general", "exhibitionName": m.exhibitionName || "",
    "isRead": !!m.isRead, "createdAt": m.createdAt
  };
};

// GET /admin/portal/messages -> exhibitor ke hisaab se conversations
router.get("/messages", async (req, res) => {
  var db = await h.ConnectToDb();
  var all = await db.collection("Messages").find({ "exhibitorid": { "$exists": true } }).sort({ "createdAt": 1 }).toArray();
  var map = {};
  all.forEach(function (m) { (map[String(m.exhibitorid)] = map[String(m.exhibitorid)] || []).push(m); });
  var threads = [];
  for (var id of Object.keys(map)) {
    var msgs = map[id];
    var user = await db.collection("users").findOne({ "_id": new h.ObjectId(id) }, { "projection": { "name": 1, "email": 1 } });
    var company = await db.collection("exhibitors").findOne({ "userid": new h.ObjectId(id) }, { "sort": { "createdAt": -1 } });
    var last = msgs[msgs.length - 1];
    threads.push({
      "exhibitorId": id, "name": user ? user.name : msgs[0].exhibitorName, "email": user ? user.email : "", "company": company ? company.companyname : "",
      "unread": msgs.filter(function (m) { return m.from === "exhibitor" && !m.isRead; }).length,
      "lastMessage": last.message, "lastAt": last.createdAt, "messages": msgs.map(mapMsg)
    });
  }
  threads.sort(function (a, b) { return new Date(b.lastAt) - new Date(a.lastAt); });
  res.json({ "data": threads, "unread": threads.reduce(function (n, t) { return n + t.unread; }, 0) });
});

// POST /admin/portal/messages/:exhibitorId  { message, subject? }
router.post("/messages/:exhibitorId", async (req, res) => {
  var text = String((req.body || {}).message || "").trim();
  if (!h.isId(req.params.exhibitorId)) return res.status(400).json({ "message": "Invalid id" });
  if (!text) return res.status(400).json({ "message": "Enter the message." });
  if (text.length > 2000) return res.status(400).json({ "message": "Message is too long (max 2000 characters)." });
  var db = await h.ConnectToDb();
  var ex = await db.collection("users").findOne({ "_id": new h.ObjectId(req.params.exhibitorId), "role": "exhibitor" });
  if (!ex) return res.status(404).json({ "message": "Exhibitor not found." });
  var me = await db.collection("users").findOne({ "_id": new h.ObjectId(req.user.id) });
  var now = new Date();
  var doc = {
    "from": "admin", "to": "exhibitor", "exhibitorid": ex._id, "exhibitorName": ex.name, "adminid": me._id, "adminName": me.name || "Organizer",
    "topic": "general", "subject": String((req.body || {}).subject || "Reply from organizer").trim().slice(0, 120), "message": text, "isRead": false, "createdAt": now
  };
  var saved = await db.collection("Messages").insertOne(doc);
  doc._id = saved.insertedId;
  // is exhibitor ke purane messages ke jawab ho gaye: unko parha hua mark karo
  await db.collection("Messages").updateMany({ "exhibitorid": ex._id, "from": "exhibitor", "isRead": false }, { "$set": { "isRead": true } });
  await notify(db, { "sendTo": "exhibitor", "userid": ex._id, "exhibitorid": ex._id, "type": "admin_reply", "title": "New message from organizer", "message": text.slice(0, 160) });
  sendemail(ex.email, "New message from the organizer", "<p>" + esc(text) + "</p>", function () {});
  res.json({ "ok": true, "data": mapMsg(doc) });
});

// PUT /admin/portal/messages/:exhibitorId/read
router.put("/messages/:exhibitorId/read", async (req, res) => {
  if (!h.isId(req.params.exhibitorId)) return res.status(400).json({ "message": "Invalid id" });
  var db = await h.ConnectToDb();
  await db.collection("Messages").updateMany({ "exhibitorid": new h.ObjectId(req.params.exhibitorId), "from": "exhibitor", "isRead": false }, { "$set": { "isRead": true } });
  res.json({ "ok": true });
});

// ---------------- Overview (dashboard numbers) ----------------
router.get("/overview", async (req, res) => {
  var db = await h.ConnectToDb();
  await h.ensureBooths(db);
  var c = function (col, q) { return db.collection(col).countDocuments(q || {}); };
  var r = await Promise.all([
    c("users", { "role": "attendee" }), c("users", { "role": "exhibitor" }), c("users", {}),
    c("exhibitors", { "status": "pending" }), c("expos", { "status": "pending" }), c("expos", { "status": "approved" }), c("expos", { "status": "completed" }),
    c("Registrations", {}), c("contact", { "isRead": { "$ne": true } }), c("Messages", { "from": "exhibitor", "isRead": false }),
    c("boothInventory", { "status": "Booked" }), c("boothInventory", { "status": "Reserved" }), c("boothInventory", { "status": "Available" }),
    db.collection("Registrations").aggregate([{ "$match": { "status": { "$nin": ["rejected", "cancelled"] } } }, { "$group": { "_id": null, "total": { "$sum": "$paid" } } }]).toArray()
  ]);
  res.json({
    "attendees": r[0], "exhibitors": r[1], "users": r[2], "pendingExhibitorRequests": r[3], "pendingExhibitions": r[4],
    "liveExhibitions": r[5], "completedExhibitions": r[6], "registrations": r[7], "unreadLeads": r[8], "unreadMessages": r[9],
    "booths": { "booked": r[10], "reserved": r[11], "available": r[12] }, "revenue": r[13][0] ? r[13][0].total : 0
  });
});

// ---------------- Report download ----------------
// GET /admin/portal/report?months=1|6&format=pdf|csv
router.get("/report", async (req, res) => {
  var months = Number(req.query.months) === 6 ? 6 : 1;
  var format = String(req.query.format || "pdf").toLowerCase() === "csv" ? "csv" : "pdf";
  var since = new Date(); since.setMonth(since.getMonth() - months);
  var db = await h.ConnectToDb();
  var d = function (v) { return v ? new Date(v).toISOString().slice(0, 10) : ""; };

  var users = await db.collection("users").find({ "createdAt": { "$gte": since } }, { "projection": SAFE_USER }).toArray();
  var expos = await db.collection("expos").find({ "createdAt": { "$gte": since } }).toArray();
  var regs = await db.collection("Registrations").find({ "registeredAt": { "$gte": since } }).toArray();
  var leads = await db.collection("contact").find({ "createdAt": { "$gte": since } }).toArray();
  var revenue = regs.filter(function (r) { return r.status !== "rejected" && r.status !== "cancelled"; }).reduce(function (n, r) { return n + (r.paid || 0); }, 0);

  var sections = [
    { "heading": "Summary (last " + months + " month" + (months > 1 ? "s" : "") + ")", "rows": [["New users", users.length, "", "", ""], ["Exhibitions submitted", expos.length, "", "", ""], ["Registrations", regs.length, "", "", ""], ["Contact messages", leads.length, "", "", ""], ["Revenue", revenue, "", "", ""]] },
    { "heading": "Users", "rows": users.map(function (u) { return [u.name, u.email, u.role, u.status, d(u.createdAt)]; }) },
    { "heading": "Exhibitions", "rows": expos.map(function (e) { return [e.title, e.boothId || "-", (e.timeSlot || "-"), e.status, d(e.slotDate || e.startDate)]; }) },
    { "heading": "Registrations", "rows": regs.map(function (r) { return [r.userName || "-", r.exhibitionName || "-", "paid " + (r.paid || 0), r.status || "approved", d(r.registeredAt)]; }) },
    { "heading": "Contact messages", "rows": leads.map(function (l) { return [l.name, l.email, l.subject || "-", l.isRead ? "read" : "unread", d(l.createdAt)]; }) }
  ];

  var stamp = d(new Date());
  if (format === "csv") {
    var cell = function (v) {
      var t = String(v === undefined || v === null ? "" : v);
      if (typeof v === "string" && /^[=+\-@\t\r]/.test(t)) t = "'" + t; // Excel formula injection se bachao
      return '"' + t.replace(/"/g, '""') + '"';
    };
    var lines = [["Section", "Col1", "Col2", "Col3", "Col4", "Col5"].map(cell).join(",")];
    sections.forEach(function (s) { s.rows.forEach(function (r) { lines.push([s.heading].concat(r).map(cell).join(",")); }); });
    res.setHeader("Content-Type", "text/csv; charset=utf-8");
    res.setHeader("Content-Disposition", "attachment; filename=eventsphere-report-" + stamp + ".csv");
    return res.send(Buffer.from("\uFEFF" + lines.join("\r\n"), "utf8"));
  }

  var pdf = await new Promise(function (resolve, reject) {
    var doc = new PDFDocument({ "size": "A4", "margin": 50 });
    var chunks = [];
    doc.on("data", function (c) { chunks.push(c); });
    doc.on("end", function () { resolve(Buffer.concat(chunks)); });
    doc.on("error", reject);
    doc.font("Helvetica-Bold").fontSize(20).text("EventSphere Admin Report", { "align": "center" });
    doc.font("Helvetica").fontSize(10).text("Generated " + stamp + " - last " + months + " month" + (months > 1 ? "s" : ""), { "align": "center" });
    sections.forEach(function (s) {
      doc.moveDown().font("Helvetica-Bold").fontSize(13).text(s.heading + " (" + s.rows.length + ")");
      doc.font("Helvetica").fontSize(9);
      if (!s.rows.length) doc.text("No records.");
      s.rows.forEach(function (r, i) { doc.moveDown(0.2).text((i + 1) + ". " + r.filter(function (x) { return x !== ""; }).join("  |  ")); });
    });
    doc.end();
  });
  res.setHeader("Content-Type", "application/pdf");
  res.setHeader("Content-Disposition", "attachment; filename=eventsphere-report-" + stamp + ".pdf");
  res.send(pdf);
});

module.exports = router;
