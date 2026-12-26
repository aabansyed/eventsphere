// Frontend (React) ke liye shared helpers: booth inventory, time slots, data mappers.
var { ObjectId } = require("mongodb");
var { ConnectToDb } = require("../mongo");

var DEFAULT_SEATS = 500;
var DEFAULT_IMAGE = "/images/expo-summit-hall.jpg";

// Har booth par ek din mein ye 4 slots hote hain (frontend ki list se bilkul same)
var TIME_SLOTS = [
  "09:00 – 10:30 AM",
  "11:00 AM – 12:30 PM",
  "02:00 – 03:30 PM",
  "04:00 – 05:30 PM"
];

// 2 floors x 8 booths. Floor 1 = A1..A8, Floor 2 = B1..B8
var BOOTH_DEFS = [
  ["A1", "Hall A", "Floor 1", "North Wing", "6x6m Island", "$6,800", "3-Phase 63A"],
  ["A2", "Hall A", "Floor 1", "North Wing", "6x3m Corner", "$4,200", "32A Single"],
  ["A3", "Hall A", "Floor 1", "North Wing", "3x3m Standard", "$2,600", "16A Standard"],
  ["A4", "Hall A", "Floor 1", "Center Atrium", "6x6m Island", "$7,200", "3-Phase 63A"],
  ["A5", "Hall A", "Floor 1", "Center Atrium", "6x3m Corner", "$4,500", "32A Single"],
  ["A6", "Hall A", "Floor 1", "Center Atrium", "6x3m Corner", "$4,500", "32A Single"],
  ["A7", "Hall A", "Floor 1", "South Concourse", "3x3m Standard", "$2,600", "16A Standard"],
  ["A8", "Hall A", "Floor 1", "South Concourse", "3x3m Standard", "$2,600", "16A Standard"],
  ["B1", "Hall B", "Floor 2", "Tech Boulevard", "6x6m Island", "$6,400", "3-Phase 63A"],
  ["B2", "Hall B", "Floor 2", "Tech Boulevard", "6x3m Corner", "$3,900", "32A Single"],
  ["B3", "Hall B", "Floor 2", "Tech Boulevard", "3x3m Standard", "$2,400", "16A Standard"],
  ["B4", "Hall B", "Floor 2", "Logistics Row", "6x3m Corner", "$3,900", "32A Single"],
  ["B5", "Hall B", "Floor 2", "Logistics Row", "3x3m Standard", "$2,400", "16A Standard"],
  ["B6", "Hall B", "Floor 2", "Mobility Bay", "6x6m Island", "$6,400", "3-Phase 63A"],
  ["B7", "Hall B", "Floor 2", "Mobility Bay", "3x3m Standard", "$2,400", "16A Standard"],
  ["B8", "Hall B", "Floor 2", "Mobility Bay", "6x3m Corner", "$3,900", "32A Single"]
];

// Booth table "boothInventory" pehli baar khali ho to 16 booths (sab Available) bana deta hai
async function ensureBooths(db) {
  var col = db.collection("boothInventory");
  await col.createIndex({ "boothId": 1 }, { "unique": true });
  if ((await col.countDocuments()) === 0) {
    await col.insertMany(BOOTH_DEFS.map(function (b) {
      return {
        "boothId": b[0], "hall": b[1], "floor": b[2], "zone": b[3], "size": b[4], "price": b[5], "power": b[6],
        "status": "Available", "exhibitorName": null, "expoId": null, "createdAt": new Date()
      };
    }));
  }
}

// "09:00 – 10:30 AM" + "2027-01-12" -> { start: Date, end: Date }
function parseClock(text, fallbackMeridiem) {
  var m = String(text).trim().match(/^(\d{1,2}):(\d{2})\s*(AM|PM)?$/i);
  if (!m) return null;
  var meridiem = (m[3] || fallbackMeridiem || "").toUpperCase();
  var hour = Number(m[1]) % 12;
  if (meridiem === "PM") hour += 12;
  return { "hour": hour, "minute": Number(m[2]), "meridiem": meridiem };
}

function slotRange(dateText, slot) {
  var parts = String(slot).split("–");
  var dm = String(dateText).match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (parts.length !== 2 || !dm) return null;
  var end = parseClock(parts[1]);
  var start = end && parseClock(parts[0], end.meridiem);
  if (!start || !end) return null;
  var y = Number(dm[1]), mo = Number(dm[2]) - 1, d = Number(dm[3]);
  return {
    "start": new Date(y, mo, d, start.hour, start.minute),
    "end": new Date(y, mo, d, end.hour, end.minute)
  };
}

function formatDate(d) {
  return new Date(d).toLocaleDateString("en-US", { "month": "short", "day": "2-digit", "year": "numeric" });
}

function dateLabel(expo) {
  var a = expo.startDate ? new Date(expo.startDate) : null;
  var b = expo.endDate ? new Date(expo.endDate) : null;
  if (!a) return "";
  if (!b || a.toDateString() === b.toDateString()) return formatDate(a);
  return formatDate(a) + " – " + formatDate(b);
}

// Request ke saare documents (purani requests mein sirf ek "document" hota hai)
function requestDocs(r) {
  var list = r.documents && r.documents.length ? r.documents : (r.document ? [{ "path": r.document, "name": r.documentName }] : []);
  return list.map(function (d) {
    return { "name": d.name || String(d.path).split("/").pop(), "url": fileUrl(d.path) };
  });
}

function fileUrl(p) {
  if (!p) return null;
  return "/uploads/" + String(p).replace(/\\/g, "/").split("/").pop();
}

var COVERS = [
  "/images/expo-summit-hall.jpg",
  "/images/expo-keynote-arena.jpg",
  "/images/expo-convention-ext.jpg",
  "/images/expo-global-skyline.jpg",
  "/images/hero-auditorium.jpg"
];

// apni image ho to wo, warna poster, warna exhibition ki id ke hisaab se alag cover
var COVERS = [
  "/images/expo-summit-hall.jpg",
  "/images/expo-convention-ext.jpg",
  "/images/expo-keynote-arena.jpg",
  "/images/expo-global-skyline.jpg"
];

// apni alag image ho to wo, warna in 4 mein se ek (har card ki id ke hisaab se)
function coverImage(e) {
  if (e.image && e.image !== DEFAULT_IMAGE) return e.image;
  return COVERS[parseInt(String(e._id).slice(-4), 16) % COVERS.length] || DEFAULT_IMAGE;
}
// Mongo expo document -> frontend ke "expo" ki shape
function mapExpo(e, exhibitorName, owner) {
  var total = Number(e.totalSeats) || DEFAULT_SEATS;
  var left = e.availableSeats === undefined || e.availableSeats === null ? total : Number(e.availableSeats);
  var paid = e.expoType === "paid" && Number(e.amount) > 0;
  var cur = e.currency || "USD";
  var typeLabel = e.type ? e.type.charAt(0).toUpperCase() + e.type.slice(1) : "";
  return {
    "id": String(e._id),
    "title": e.title,
    "subtitle": e.theme || (typeLabel && exhibitorName ? typeLabel + " by " + exhibitorName : e.category) || "",
    "category": e.category || "Exhibition",
    "date": dateLabel(e),
    "slotDate": e.slotDate || null,
    "isoDate": e.slotDate || (e.startDate ? new Date(e.startDate).toISOString().slice(0, 10) : ""),
    "timeSlot": e.timeSlot || "",
    "venue": e.venue || "",
    "city": e.city || "",
"image": coverImage(e),
    "poster": e.poster || "",
    "seatsTotal": total,
    "seatsBooked": Math.max(0, total - left),
    "exhibitorsCount": 1,
    "boothsTotal": e.boothId ? 1 : 0,
    "boothsBooked": e.boothId ? 1 : 0,
    "ticketPrice": paid ? (cur === "USD" ? "$" : cur + " ") + Number(e.amount) + " Delegate Pass" : "Complimentary Trade Pass",
    "price": paid ? Number(e.amount) : 0,
    "currency": cur,
    "description": e.description || "",
    "highlights": [typeLabel, e.boothId ? "Booth " + e.boothId : "", exhibitorName || ""].filter(Boolean),
    "type": typeLabel,
    "fee": paid ? "Paid" : "Free",
    "boothId": e.boothId || e.boothNumber || null,
    "floor": e.floor || e.hallNumber || "",
    "exhibitorName": exhibitorName || "",
    "exhibitorEmail": (owner && owner.email) || "",
    "exhibitorPhoto": (owner && owner.photo) || "",
    "applicationId": e.source === "portal" ? String(e._id) : "",
    "status": e.status
  };
}

// Frontend ke "application" (exhibition request) ki shape
function mapRequest(e, exhibitor) {
  var paid = e.expoType === "paid" && Number(e.amount) > 0;
  var st = String(e.status || "pending");
  return {
    "id": String(e._id),
    "kind": "exhibition",
    "status": st.charAt(0).toUpperCase() + st.slice(1),
    "submittedAt": e.createdAt ? new Date(e.createdAt).toISOString().slice(0, 10) : "",
    "companyName": (exhibitor && (exhibitor.companyName || exhibitor.name)) || "",
    "contactName": (exhibitor && exhibitor.name) || "",
    "email": (exhibitor && exhibitor.email) || "",
    "category": e.category || "",
    "city": (exhibitor && exhibitor.city) || "",
    "topic": e.title,
    "description": e.description || "",
    "seats": Number(e.totalSeats) || DEFAULT_SEATS,
    "poster": e.poster || "",
    "photo": (exhibitor && exhibitor.photo) || "",
    "type": e.type ? e.type.charAt(0).toUpperCase() + e.type.slice(1) : "Event",
    "fee": paid ? "Paid" : "Free",
    "feeAmount": paid ? Number(e.amount) : 0,
    "boothId": e.boothId || e.boothNumber || "",
    "floor": e.floor || "",
    "date": e.slotDate || (e.startDate ? new Date(e.startDate).toISOString().slice(0, 10) : ""),
    "timeSlot": e.timeSlot || "",
    "expoId": String(e._id),
    "expoName": e.title,
    "preferredBooth": e.boothId || e.boothNumber || "",
    "boothSize": e.boothSize || "",
    "notes": e.description || "",
    "documents": []
  };
}

function mapBooth(b) {
  return {
    "id": b.boothId, "hall": b.hall, "floor": b.floor, "zone": b.zone, "size": b.size, "price": b.price,
    "power": b.power, "status": b.status, "exhibitorName": b.exhibitorName || null,
    "exhibitorId": b.expoId ? String(b.expoId) : null
  };
}

// Jo exhibitions khatam ho chuki hain unhe "completed" karo aur booth/date/slot free kar do
async function sweepCompleted() {
  try {
    var db = await ConnectToDb();
    var done = await db.collection("expos").find({
      "source": "portal", "status": "approved", "endDate": { "$lt": new Date() }
    }).toArray();
    for (var expo of done) {
      await db.collection("expos").updateOne({ "_id": expo._id }, { "$set": { "status": "completed", "completedAt": new Date() } });
      await db.collection("boothInventory").updateOne(
        { "boothId": expo.boothId, "expoId": expo._id },
        { "$set": { "status": "Available", "exhibitorName": null, "expoId": null } }
      );
      console.log("Exhibition completed, booth freed:", expo.title, expo.boothId);
    }
  } catch (err) {
    console.log("Sweep failed:", err.message);
  }
}

function startSweeper() {
  sweepCompleted();
  setInterval(sweepCompleted, 60 * 1000);
}

// Registration id se chhota readable ticket number: ES-1A2B3C4D
function ticketNo(id) {
  return "ES-" + String(id).slice(-8).toUpperCase();
}

// Ticket PDF ka design service/ticketpdf.js mein hai (poori app ke liye ek hi)
var buildTicketPdf = require("../service/ticketpdf.js").buildTicketPdf;

function ticketPdf(data) {
  return buildTicketPdf({ "id": data.registration._id, "expo": data.expo, "user": data.user, "registration": data.registration });
}

function isId(v) {
  return ObjectId.isValid(v) && String(new ObjectId(v)) === String(v);
}

module.exports = {
  ticketNo, ticketPdf,
  DEFAULT_SEATS, DEFAULT_IMAGE, TIME_SLOTS, BOOTH_DEFS,
  ensureBooths, slotRange, formatDate, fileUrl, requestDocs, mapExpo, mapRequest, mapBooth,
  sweepCompleted, startSweeper, isId, ConnectToDb, ObjectId
};