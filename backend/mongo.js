const { MongoClient } = require("mongodb");
require("dotenv").config({ path: require("path").join(__dirname, ".env") });

let URL = process.env.MONGO_URL;
// Poora project ek hi database use karta hai. Pehle yahan "EVENTSPHERE_RAG" tha jabke baqi files "Eproject"
// use karti thin, is wajah se register aur login alag databases mein chalte the.
const DB_NAME = process.env.DB_NAME || "Eproject";
let cachedDb = null;

async function ConnectToDb() {
  if (cachedDb) return cachedDb;

  try {
    const mongoserver = new MongoClient(URL);
    await mongoserver.connect();
    console.log("Connected to MongoDB (" + DB_NAME + ")");
    cachedDb = mongoserver.db(DB_NAME);
    return cachedDb;
  } catch (error) {
    console.error("Failed to connect to MongoDB:", error);
    throw error;
  }
}

module.exports = { ConnectToDb, DB_NAME };
