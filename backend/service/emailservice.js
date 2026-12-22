const nodemailer = require("nodemailer");

function sendemail(useremail, subject, message, callback, attachments) {
  // Development mode: Gmail ke bina bhi project chale. .env mein SKIP_EMAIL=true rakho.
  if (String(process.env.SKIP_EMAIL).toLowerCase() === "true") {
    console.log("[SKIP_EMAIL] To: " + useremail + " | Subject: " + subject);
    // Email jati nahi, is liye OTP / links yahin dikha do taake forgot-password development mein test ho sake
    console.log("[SKIP_EMAIL] Body: " + String(message).replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim().slice(0, 400));
    if (callback) callback(null, { response: "skipped" });
    return;
  }

  // transporter is created and used inside this same function
  const transporter = nodemailer.createTransport({
    host: "smtp.gmail.com",
    port: 587,
    secure: false,
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_PASS
    }
    
  });



  const mail = {
    from: process.env.EMAIL_USER,
    to: useremail,
    subject: subject,
    html: message
  };

  // only add attachments when they are given
  if (attachments) {
    mail.attachments = attachments;
  }

  // callback receives the error if sending fails
  transporter.sendMail(mail, callback);
}

module.exports = sendemail;