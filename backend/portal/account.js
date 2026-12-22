// Logged in user (attendee / exhibitor / admin) apna account yahan se dekhta aur badalta hai
var express = require("express");
var bcrypt = require("bcrypt");
var h = require("./helpers");
var router = express.Router();

function publicUser(u) {
  return {
    "id": String(u._id), "name": u.name, "email": u.email, "role": u.role,
    "status": u.status, "phone": u.phone || "", "photo": u.photo || "",
    "wallet": u.income === undefined ? 0 : u.income, "currency": u.currency || "PKR"
  };
}

// GET /portal/me  -> frontend page load par token check karta hai aur role refresh karta hai
router.get("/", async (req, res) => {
  var db = await h.ConnectToDb();
  var user = await db.collection("users").findOne({ "_id": new h.ObjectId(req.user.id) });
  if (!user) return res.status(401).json({ "message": "Please login first" });
  res.json({ "user": publicUser(user) });
});

// PUT /portal/me  { name, email?, phone? }
router.put("/", async (req, res) => {
  var b = req.body || {};
  var name = String(b.name || "").trim();
  if (!name) return res.status(400).json({ "message": "Name cannot be empty." });
  if (name.length > 60) return res.status(400).json({ "message": "Name is too long." });
  var set = { "name": name };
  var db = await h.ConnectToDb();
  if (b.phone !== undefined) {
    var phone = String(b.phone).trim();
    if (phone && !/^[0-9+()\-\s]{6,20}$/.test(phone)) return res.status(400).json({ "message": "Enter a valid phone number." });
    set.phone = phone;
  }
  if (b.email !== undefined) {
    var email = String(b.email).trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return res.status(400).json({ "message": "Enter a valid email address." });
    var clash = await db.collection("users").findOne({ "email": email, "_id": { "$ne": new h.ObjectId(req.user.id) } });
    if (clash) return res.status(409).json({ "message": "That email is already used by another account." });
    set.email = email;
  }
  await db.collection("users").updateOne({ "_id": new h.ObjectId(req.user.id) }, { "$set": set });
  var user = await db.collection("users").findOne({ "_id": new h.ObjectId(req.user.id) });
  res.json({ "user": publicUser(user) });
});

// PUT /portal/me/photo  { photo }  (chhoti JPEG/PNG data URL; "" se photo hat jati hai)
router.put("/photo", async (req, res) => {
  var photo = String((req.body || {}).photo || "");
  if (photo && !/^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(photo)) return res.status(400).json({ "message": "Photo must be a JPEG, PNG or WebP image." });
  if (photo.length > 1500000) return res.status(413).json({ "message": "Photo is too large. Use an image under 1 MB." });
  var db = await h.ConnectToDb();
  await db.collection("users").updateOne({ "_id": new h.ObjectId(req.user.id) }, { "$set": { "photo": photo } });
  res.json({ "ok": true });
});

// POST /portal/me/password  { current, next }
router.post("/password", async (req, res) => {
  var b = req.body || {};
  var current = String(b.current || "");
  var next = String(b.next || "");
  if (next.length < 6) return res.status(400).json({ "message": "New password must be at least 6 characters." });
  var db = await h.ConnectToDb();
  var user = await db.collection("users").findOne({ "_id": new h.ObjectId(req.user.id) });
  if (!user || !user.password || !(await bcrypt.compare(current, user.password))) {
    return res.status(400).json({ "message": "Current password is incorrect." });
  }
  await db.collection("users").updateOne(
    { "_id": user._id },
    { "$set": { "password": await bcrypt.hash(next, 10) } }
  );
  res.json({ "ok": true });
});

module.exports = router;
