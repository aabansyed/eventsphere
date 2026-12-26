// ================= Rate limiting (saari limits isi ek file mein) =================
// Counts MongoDB mein save hote hain (collection "ratelimits"), taake Vercel ke
// multiple servers ek hi ginti dekhein. Purane records TTL index se khud delete hote hain.
var { rateLimit, ipKeyGenerator } = require("express-rate-limit");
var jwt = require("jsonwebtoken");
var { ConnectToDb } = require("../mongo");

var MINUTE = 60 * 1000;
var HOUR = 60 * MINUTE;

// ---------- MongoDB store ----------
var indexReady = null;
var collection = async () => {
  var db = await ConnectToDb();
  var col = db.collection("ratelimits");
  if (!indexReady) {
    indexReady = col.createIndex({ "resetAt": 1 }, { "expireAfterSeconds": 0 })
      .catch((err) => { indexReady = null; console.log("Rate limit index:", err.message); });
  }
  await indexReady;
  return col;
};

class MongoStore {
  constructor(name) {
    this.prefix = name + ":";
    this.localKeys = false;
  }
  init(options) {
    this.windowMs = options.windowMs;
  }
  async increment(key) {
    var col = await collection();
    var now = new Date();
    var expired = { "$lte": [{ "$ifNull": ["$resetAt", now] }, now] };
    // ek hi atomic update: window khatam ho chuki to 1 se shuru, warna +1
    var run = () => col.findOneAndUpdate(
      { "_id": this.prefix + key },
      [{ "$set": {
        "hits": { "$cond": [expired, 1, { "$add": ["$hits", 1] }] },
        "resetAt": { "$cond": [expired, new Date(now.getTime() + this.windowMs), "$resetAt"] }
      } }],
      { "upsert": true, "returnDocument": "after" }
    );
    var doc;
    try {
      doc = await run();
    } catch (err) {
      if (err.code !== 11000) throw err; // do requests ne aik saath naya record banaya
      doc = await run();
    }
    return { "totalHits": doc.hits, "resetTime": doc.resetAt };
  }
  async decrement(key) {
    var col = await collection();
    await col.updateOne({ "_id": this.prefix + key, "hits": { "$gt": 0 } }, { "$inc": { "hits": -1 } });
  }
  async resetKey(key) {
    var col = await collection();
    await col.deleteOne({ "_id": this.prefix + key });
  }
}

// ---------- Kis ko ginna hai ----------
var ipKey = (req) => ipKeyGenerator(req.ip || "0.0.0.0");

// login user ho to uski id (ek hi WiFi par sab students aik dusre ko block na karein).
// Token sirf verify hone par maana jata hai; nakli token ho to IP hi ginti hai.
var userKey = (req) => {
  var header = req.headers.authorization || "";
  var token = header.startsWith("Bearer ") ? header.slice(7) : String((req.body && req.body.token) || "").trim();
  if (token) {
    try {
      var decoded = jwt.verify(token, process.env.JWT_SECRET);
      if (decoded.id) return "user:" + decoded.id;
    } catch (err) {
      // invalid token: IP se gino
    }
  }
  return ipKey(req);
};

var emailKey = (req) => "email:" + String((req.body && req.body.email) || "").trim().toLowerCase().slice(0, 254);

// ---------- Limiter banane ka function ----------
var limiter = (name, windowMs, limit, extra) => rateLimit(Object.assign({
  "windowMs": windowMs,
  "limit": limit,
  "store": new MongoStore(name),
  "keyGenerator": ipKey,
  "standardHeaders": "draft-8", // RateLimit headers (browser ke Network tab mein dikhte hain)
  "legacyHeaders": false,
  "passOnStoreError": true, // database ka masla ho to poori site band na ho
  "skip": (req) => req.method === "OPTIONS",
  "handler": (req, res) => {
    var reset = req.rateLimit && req.rateLimit.resetTime;
    var seconds = Math.max(1, Math.ceil(((reset ? reset.getTime() : Date.now() + windowMs) - Date.now()) / 1000));
    var wait = seconds < 60 ? seconds + " seconds" : Math.ceil(seconds / 60) + " minutes";
    var text = "Too many requests. Please try again in " + wait + ".";
    res.setHeader("Retry-After", seconds);
    res.status(429).json({ "success": false, "message": text, "error": text, "retryAfter": seconds });
  }
}, extra || {}));

// ================= Limits =================
// 1. General
var globalLimiter = limiter("global", MINUTE, 3000, { "skip": (req) => req.method === "OPTIONS" || req.path.startsWith("/uploads/") });
var uploadsLimiter = limiter("uploads", MINUTE, 600);
var apiLimiter = limiter("api", MINUTE, 2000, { "keyGenerator": userKey });
var writeLimiter = limiter("write", MINUTE, 60, { "keyGenerator": userKey, "skip": (req) => ["GET", "HEAD", "OPTIONS"].includes(req.method) });

// 2. Login: sirf GALAT koshishein ginti hain (login route res.locals.loginOk set karta hai)
var loginOnlyFailures = { "skipSuccessfulRequests": true, "requestWasSuccessful": (req, res) => res.locals.loginOk === true };
var loginLimiters = [
  limiter("login-ip", 15 * MINUTE, 30, loginOnlyFailures),
  limiter("login-account", 15 * MINUTE, 5, Object.assign({ "keyGenerator": (req) => ipKey(req) + "|" + emailKey(req) }, loginOnlyFailures))
];

// 3. Account / email wale public routes
var registerLimiters = [
  limiter("register-ip", HOUR, 10),
  limiter("register-email", 15 * MINUTE, 3, { "keyGenerator": emailKey })
];
// ConfirmWait screen har 3 second mein poochti hai (20 per minute), is liye 60
var registerStatusLimiter = limiter("register-status", MINUTE, 60, { "keyGenerator": (req) => ipKey(req) + "|" + String(req.query.email || "").toLowerCase().slice(0, 254) });
var confirmLimiter = limiter("confirm", 15 * MINUTE, 20);
var forgotLimiters = [
  limiter("forgot-ip", 15 * MINUTE, 10),
  limiter("forgot-email", 15 * MINUTE, 3, { "keyGenerator": emailKey })
];
var otpLimiter = limiter("otp", 15 * MINUTE, 10, { "keyGenerator": (req) => ipKey(req) + "|" + emailKey(req) });
var resetLimiter = limiter("reset", 15 * MINUTE, 10);
var passwordChangeLimiter = limiter("password-change", 15 * MINUTE, 5, { "keyGenerator": userKey, "skipSuccessfulRequests": true });

// 4. Spam / mehnge kaam
var contactLimiter = limiter("contact", 10 * MINUTE, 5);
var aiLimiter = limiter("ai", MINUTE, 15, { "keyGenerator": userKey });
var emailLimiter = limiter("email", 10 * MINUTE, 5, { "keyGenerator": userKey });
var messageLimiter = limiter("message", MINUTE, 10, { "keyGenerator": userKey });
var fileLimiter = limiter("file", MINUTE, 10, { "keyGenerator": userKey }); // PDF / report banana
var uploadWriteLimiter = limiter("upload", 10 * MINUTE, 10, { "keyGenerator": userKey }); // photo / documents

// ---------- Sensitive routes par limits lagana ----------
function applyRouteLimits(server) {
  server.post("/user/login", loginLimiters);
  server.post("/user/register", registerLimiters);
  server.get("/user/register-status", registerStatusLimiter);
  server.get("/user/confirm", confirmLimiter);
  server.post("/user/forget-password", forgotLimiters);
  server.post("/user/verifyotp", otpLimiter);
  server.post("/user/resetpassword", resetLimiter);
  server.post("/portal/me/password", passwordChangeLimiter);

  server.post(["/portal/contact", "/user/contact-form"], contactLimiter);
  server.post(["/portal/rocco", "/chatbot/ask"], aiLimiter);

  server.post([
    "/user/ticket/:id",
    "/portal/attendee/tickets/:regId/email",
    "/portal/exhibitor/exhibitions/:id/report",
    "/exhibitor/send-report/:exhibitionid",
    "/admin/admin-report"
  ], emailLimiter);
  server.post([
    "/portal/exhibitor/messages",
    "/portal/admin/messages/:exhibitorId",
    "/admin/portal/messages/:exhibitorId",
    "/admin/replymessage/:exhibitorId",
    "/exhibitor/send-message/:exhibitionid"
  ], messageLimiter);
  server.get(["/portal/attendee/tickets/:regId/pdf", "/admin/portal/report"], fileLimiter);

  server.put("/portal/me/photo", uploadWriteLimiter);
  server.post(["/portal/attendee/become-exhibitor", "/exhibitor/become-exhibitor"], uploadWriteLimiter);
}

module.exports = { globalLimiter, uploadsLimiter, apiLimiter, writeLimiter, applyRouteLimits };