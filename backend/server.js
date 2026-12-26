require("dotenv").config({ "path": require("path").join(__dirname, ".env") });
var express = require("express");
var cors = require("cors");
// NOTE: folder ka naam "admin" (chhota) hai. Pehle yahan "./Admin/admin.js" tha jo Linux/Mac par crash karta tha.
var adminapi = require("./admin/admin.js");
var userapi = require("./user/user.js");
var exhibitorapi = require("./Exhibitor/Exhibitor.js");
var ChatbotRouter = require("./router/chatbot");
var verifyToken = require("./middleware/auth");
var { isAdmin, isExhibitor, isAttendee, allowRoles } = require("./middleware/auth");

// React frontend ke liye routes
var portalPublic = require("./portal/public");
var portalAccount = require("./portal/account");
var portalAttendee = require("./portal/attendee");
var portalExhibitor = require("./portal/exhibitor");
var portalAdmin = require("./portal/admin");
var portalNotifications = require("./portal/notifications");
var { startSweeper, sweepCompleted } = require("./portal/helpers");
var { serveUpload } = require("./storage");
var { globalLimiter, uploadsLimiter, apiLimiter, writeLimiter, applyRouteLimits } = require("./middleware/rateLimit");

var server = express();
server.set("trust proxy", 1);

// cors sab se pehle, taake 429 wala jawab bhi frontend parh sake
server.use(cors({ "origin": process.env.FRONTEND_URL ? [process.env.FRONTEND_URL, "http://localhost:5173"] : true }));
// Vercel par timer ki jagah: request aane par minute mein ek baar sweep
if (process.env.VERCEL) {
  var lastSweep = 0;
  server.use(async (req, res, next) => {
    if (Date.now() - lastSweep > 60 * 1000) {
      lastSweep = Date.now();
      await sweepCompleted();
    }
    next();
  });
}

server.use(express.json({ "limit": "6mb" })); // posters aur profile photos data-URL hoti hain

// login, register, OTP, email, AI waghera ki alag sakht limits
applyRouteLimits(server);
// har user (ya IP) ki normal aur write (POST/PUT/DELETE) limit
server.use(["/portal", "/admin", "/user", "/exhibitor", "/chatbot"], apiLimiter, writeLimiter);

// makes uploaded logos and documents available in the browser
server.get("/uploads/:name", uploadsLimiter, serveUpload);
// test route to check the server is running
server.get("/", (req, res) => {
  res.json({ "message": "Server is running" });
});

// Routes

// ---- React frontend ----
server.use("/portal/me", verifyToken, portalAccount);
server.use("/portal/notifications", verifyToken, portalNotifications);
server.use("/portal/attendee", verifyToken, isAttendee, portalAttendee);
server.use("/portal/exhibitor", verifyToken, isExhibitor, portalExhibitor);
server.use("/portal", portalPublic);
server.use("/admin/portal", verifyToken, isAdmin, portalAdmin);

// user.js has public routes (register, login, confirm), so the role checks go inside that file
server.use("/user", userapi);

// only a logged in admin can use every route in admin.js
server.use("/admin", verifyToken, isAdmin, adminapi);

// only a logged in exhibitor can use every route in Exhibitor.js
server.use("/exhibitor", verifyToken, isExhibitor, exhibitorapi);

// any logged in user (admin, exhibitor or attendee) can use the chatbot
server.use("/chatbot", verifyToken, allowRoles("admin", "exhibitor", "attendee"), ChatbotRouter);

// unknown address
server.use((req, res) => {
  res.status(404).json({ "message": "Route not found: " + req.method + " " + req.originalUrl });
});

// any error thrown inside a route ends here, so the request never hangs
server.use((err, req, res, next) => {
  console.log("Server error:", err.stack);
  res.status(500).json({ "message": "Something went wrong", "reason": err.message });
});

if (!process.env.VERCEL) {
  var PORT = process.env.PORT || 5000;
  server.listen(PORT, () => {
    console.log("Server is running on port: " + PORT);
    startSweeper();
  });
}

module.exports = server;
