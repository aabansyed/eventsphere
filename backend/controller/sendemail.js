const { getTransporter, mailUser } = require("../config/mailer");

async function sendResetLink(toEmail, token) {
  try {
    const frontendUrl = process.env.FRONTEND_URL || "http://localhost:5173";
    const link = `${frontendUrl}/reset-password/${token}`;

    await getTransporter().sendMail({
      from: mailUser(),
      to: toEmail,
      subject: "Reset Your Password",
      html: `<p>Click the link below to reset your password:</p>
             <a href="${link}">${link}</a>
             <p>This link expires in 10 minutes.</p>`,
    });
  } catch (err) {
    console.error("Failed to send reset email:", err);
    throw new Error("Could not send reset email");
  }
}

module.exports = { sendResetLink };
