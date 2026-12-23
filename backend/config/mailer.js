// Poore backend ki email setting yahin se aati hai.
// .env mein SMTP_USER / SMTP_PASS ya EMAIL_USER / EMAIL_PASS, dono chalte hain.
const nodemailer = require("nodemailer");

const mailUser = () => process.env.SMTP_USER || process.env.EMAIL_USER;

let cached = null;
function getTransporter() {
  if (cached) return cached;
  const user = mailUser();
  let pass = process.env.SMTP_PASS || process.env.EMAIL_PASS;
  if (!user || !pass) {
    console.error("Email config missing: .env mein SMTP_USER aur SMTP_PASS set karo");
  }
  const host = process.env.SMTP_HOST || "smtp.gmail.com";
  // Gmail App Password spaces ke saath dikhta hai
  if (host === "smtp.gmail.com" && pass) pass = pass.replace(/\s+/g, "");
  const port = Number(process.env.SMTP_PORT) || 587;
  cached = nodemailer.createTransport({ host, port, secure: port === 465, auth: { user, pass },
    // SMTP block ho to request latki na rahe
    connectionTimeout: 10000, greetingTimeout: 10000, socketTimeout: 20000 });
  return cached;
}

module.exports = { getTransporter, mailUser };
