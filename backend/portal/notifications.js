// NOTIFICATIONS (har role ke liye): bell icon isi se chalta hai. Mounted: /portal/notifications (verifyToken)
var express = require("express");
var h = require("./helpers");
var router = express.Router();

// Backend alag alag jagah alag fields se notification likhta hai, isliye role ke hisaab se filter
function mine(req) {
  var me = new h.ObjectId(req.user.id);
  if (req.user.role === "admin") return { "sendTo": "admin" };
  if (req.user.role === "exhibitor") return { "sendTo": "exhibitor", "$or": [{ "exhibitorid": me }, { "userid": me }] };
  return { "sendTo": "attendee", "userid": me };
}

function mapNote(n) {
  return { "id": String(n._id), "title": n.title || "Notification", "detail": n.message || "", "type": n.type || "", "unread": !n.isRead, "createdAt": n.createdAt };
}

// GET /portal/notifications?limit=30
router.get("/", async (req, res) => {
  var db = await h.ConnectToDb();
  var limit = Math.min(Math.max(parseInt(req.query.limit, 10) || 30, 1), 100);
  var filter = mine(req);
  var list = await db.collection("Notifications").find(filter).sort({ "createdAt": -1 }).limit(limit).toArray();
  var unread = await db.collection("Notifications").countDocuments(Object.assign({}, filter, { "isRead": false }));
  res.json({ "data": list.map(mapNote), "unread": unread });
});

// PUT /portal/notifications/read-all
router.put("/read-all", async (req, res) => {
  var db = await h.ConnectToDb();
  await db.collection("Notifications").updateMany(Object.assign({}, mine(req), { "isRead": false }), { "$set": { "isRead": true } });
  res.json({ "ok": true });
});

// PUT /portal/notifications/:id/read
router.put("/:id/read", async (req, res) => {
  if (!h.isId(req.params.id)) return res.status(400).json({ "message": "Invalid id" });
  var db = await h.ConnectToDb();
  await db.collection("Notifications").updateOne(Object.assign({}, mine(req), { "_id": new h.ObjectId(req.params.id) }), { "$set": { "isRead": true } });
  res.json({ "ok": true });
});

// DELETE /portal/notifications/:id  and  DELETE /portal/notifications (sab)
router.delete("/:id", async (req, res) => {
  if (!h.isId(req.params.id)) return res.status(400).json({ "message": "Invalid id" });
  var db = await h.ConnectToDb();
  await db.collection("Notifications").deleteOne(Object.assign({}, mine(req), { "_id": new h.ObjectId(req.params.id) }));
  res.json({ "ok": true });
});

router.delete("/", async (req, res) => {
  var db = await h.ConnectToDb();
  await db.collection("Notifications").deleteMany(mine(req));
  res.json({ "ok": true });
});

module.exports = router;
