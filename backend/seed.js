// Demo data bharta hai:  npm run seed
// Safe hai: dobara chalane par duplicate nahi banata. Password sab demo accounts ka: eventsphere-demo
require("dotenv").config();
var bcrypt = require("bcrypt");
var { ConnectToDb } = require("./mongo");
var h = require("./portal/helpers");

var PASSWORD = "eventsphere-demo";

async function upsertUser(db, name, email, role) {
  var existing = await db.collection("users").findOne({ "email": email });
  if (existing) return existing;
  var r = await db.collection("users").insertOne({
    "name": name, "email": email, "password": await bcrypt.hash(PASSWORD, 10), "role": role,
    "income": 1000, "currency": "USD", "status": "confirmed", "createdAt": new Date()
  });
  return db.collection("users").findOne({ "_id": r.insertedId });
}

async function main() {
  var db = await ConnectToDb();
  await h.ensureBooths(db);

  var admin = await upsertUser(db, "Marcus Sterling", "admin@eventsphere.io", "admin");
  var attendee = await upsertUser(db, "Elena Vance", "elena.vance@enterprise.com", "attendee");
  var maya = await upsertUser(db, "Maya Chen", "expo@vanguard-robotics.example.com", "exhibitor");
  var david = await upsertUser(db, "David Park", "dpark@quantumsensors.example.com", "attendee");

  if (!(await db.collection("exhibitors").findOne({ "userid": maya._id }))) {
    await db.collection("exhibitors").insertOne({
      "userid": maya._id, "companyname": "Vanguard Robotics Corp", "tagline": "Autonomous Warehouse & Assembly Cobots",
      "category": "Industrial & Robotics", "website": "https://vanguard-robotics.example.com", "country": "Germany", "city": "Munich",
      "companydescription": "Engineering precision 6-axis collaborative robots and vision-guided palletizing systems deployed across 400+ manufacturing plants worldwide.",
      "logo": null, "document": null, "documentName": "Trade_License_2026.pdf", "status": "approved", "createdAt": new Date()
    });
  }
  if (!(await db.collection("exhibitors").findOne({ "userid": david._id }))) {
    await db.collection("exhibitors").insertOne({
      "userid": david._id, "companyname": "Quantum Sensor Systems", "tagline": "Precision sensing for smart factories",
      "category": "Industrial & Robotics", "website": "https://quantumsensors.example.com", "country": "Switzerland", "city": "Zurich",
      "companydescription": "Industrial-grade quantum sensors for metrology and process control.", "expoInterest": "Global Industrial & Automation Expo 2026",
      "logo": null, "document": null, "documentName": "Company_Registration.pdf", "status": "pending", "createdAt": new Date()
    });
  }

  var demo = [
    ["Global Industrial & Automation Expo 2027", "Smart factories, robotics pavilions & enterprise supply-chain leadership.", "Industrial & Robotics", "McCormick Place, Hall A", "Chicago, USA", "/images/expo-summit-hall.jpg", 1000, "free", 0, "2027-03-18", "2027-03-21"],
    ["EuroMed HealthTech & Diagnostics Summit", "Clinical devices, hospital infrastructure & medical AI showcases.", "Healthcare & MedTech", "Messe Frankfurt, Pavilion 4", "Frankfurt, Germany", "/images/expo-convention-ext.jpg", 600, "paid", 149, "2027-04-06", "2027-04-08"],
    ["Asia-Pacific FinTech & Enterprise Cloud Week", "Digital banking infrastructure, cybersecurity & institutional payments.", "FinTech & Cloud", "Marina Bay Sands Expo Center", "Singapore", "/images/expo-keynote-arena.jpg", 800, "paid", 199, "2027-05-19", "2027-05-21"],
    ["MENA Clean Energy & Smart Cities Trade Show", "Grid storage, green hydrogen, mobility & sustainable urban architecture.", "Energy & Infrastructure", "DWTC Exhibition Halls 1-3", "Dubai, UAE", "/images/expo-global-skyline.jpg", 500, "free", 0, "2027-06-08", "2027-06-10"]
  ];
  for (var d of demo) {
    if (await db.collection("expos").findOne({ "title": d[0] })) continue;
    await db.collection("expos").insertOne({
      "title": d[0], "theme": d[1], "description": d[1], "category": d[2], "venue": d[3], "city": d[4], "image": d[5],
      "expoType": d[7], "amount": d[8], "currency": "USD", "totalSeats": d[6], "availableSeats": d[6], "seatStatus": "available",
      "startDate": new Date(d[9] + "T09:00:00"), "endDate": new Date(d[10] + "T18:00:00"), "status": "approved",
      "createdBy": { "userid": admin._id }, "createdAt": new Date()
    });
  }

  // Ek approved portal exhibition (booth A1) + ek pending (booth B2)
  var slot = h.TIME_SLOTS[1];
  var tomorrow = new Date(); tomorrow.setDate(tomorrow.getDate() + 20);
  var date = tomorrow.getFullYear() + "-" + String(tomorrow.getMonth() + 1).padStart(2, "0") + "-" + String(tomorrow.getDate()).padStart(2, "0");
  var range = h.slotRange(date, slot);
  async function portalExpo(title, boothId, status, type, fee, amount, owner) {
    if (await db.collection("expos").findOne({ "title": title })) return;
    var booth = await db.collection("boothInventory").findOne({ "boothId": boothId });
    var r = await db.collection("expos").insertOne({
      "title": title, "description": "Hands-on session by the Vanguard Robotics engineering team.", "theme": null, "category": "Industrial & Robotics",
      "venue": "Booth " + boothId + " · " + booth.floor, "city": "Munich", "hallNumber": booth.floor, "boothNumber": boothId, "boothId": boothId,
      "floor": booth.floor, "boothSize": booth.size, "type": type, "expoType": fee, "amount": amount, "currency": "USD",
      "totalSeats": h.DEFAULT_SEATS, "availableSeats": h.DEFAULT_SEATS, "seatStatus": "available",
      "startDate": range.start, "endDate": range.end, "slotDate": date, "timeSlot": slot, "status": status, "source": "portal",
      "createdBy": { "userid": owner }, "createdAt": new Date()
    });
    await db.collection("boothInventory").updateOne({ "boothId": boothId }, {
      "$set": { "status": status === "approved" ? "Booked" : "Reserved", "exhibitorName": "Vanguard Robotics Corp", "expoId": r.insertedId }
    });
  }
  await portalExpo("Cobot Safety Workshop", "A1", "approved", "workshop", "free", 0, maya._id);
  await portalExpo("Vision-Guided Palletizing Live Demo", "B2", "pending", "event", "paid", 49, maya._id);
  // pending wali exhibition ka slot alag rakho
  await db.collection("expos").updateOne({ "title": "Vision-Guided Palletizing Live Demo" }, { "$set": { "timeSlot": h.TIME_SLOTS[2], "startDate": h.slotRange(date, h.TIME_SLOTS[2]).start, "endDate": h.slotRange(date, h.TIME_SLOTS[2]).end } });

  if ((await db.collection("contact").countDocuments()) === 0) {
    await db.collection("contact").insertMany([
      { "name": "Sara Malik", "email": "sara.malik@example.com", "category": "Exhibitor Enquiry", "subject": "Booth pricing for 6x6m island", "message": "Hello, can you share the full price list and the setup timeline for a 6x6m island booth?", "isRead": false, "createdAt": new Date() },
      { "name": "Omar Siddiqui", "email": "omar.s@example.com", "category": "Attendee Feedback", "subject": "Great event experience", "message": "The workshop sessions were excellent. Please add more evening slots next time.", "isRead": true, "createdAt": new Date(Date.now() - 86400000) }
    ]);
  }
  console.log("Seed complete. Demo login password for all demo accounts: " + PASSWORD);
  console.log("  admin     admin@eventsphere.io");
  console.log("  exhibitor expo@vanguard-robotics.example.com");
  console.log("  attendee  elena.vance@enterprise.com");
  process.exit(0);
}

main().catch(function (e) { console.error(e); process.exit(1); });
