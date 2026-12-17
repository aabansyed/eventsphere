import nodemailer from 'nodemailer';
import QRCode from 'qrcode';

let transporter;

const getTransporter = () => {
  const { SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS } = process.env;
  if (!SMTP_HOST || !SMTP_USER || !SMTP_PASS) return null;
  if (!transporter) {
    const port = Number(SMTP_PORT) || 465;
    transporter = nodemailer.createTransport({
      host: SMTP_HOST,
      port,
      secure: port === 465,
      // Google app password spaces ke saath dikhata hai, unhein hata dete hain
      auth: { user: SMTP_USER, pass: SMTP_HOST.includes('gmail') ? SMTP_PASS.replace(/\s+/g, '') : SMTP_PASS },
    });
  }
  return transporter;
};

/**
 * Thank-you email. Template fixed hai: user ka likha message ya subject email mein nahi jata,
 * taake koi is form se dusron ko apna spam na bhej sake.
 */
export async function sendThankYou({ name, email, ticketId }) {
  const mail = getTransporter();
  if (!mail) return false;
  await mail.sendMail({
    from: process.env.MAIL_FROM || process.env.SMTP_USER,
    to: { name, address: email },
    subject: `Thank you for contacting EventSphere (${ticketId})`,
    text: [
      `Hi ${name},`,
      '',
      'Welcome to EventSphere, and thank you for contacting us.',
      'We have received your message and our team will respond within 24 hours.',
      '',
      `Your reference: ${ticketId}`,
      '',
      'Regards,',
      'EventSphere Team',
      '',
      'If you did not send us a message, you can ignore this email.',
    ].join('\n'),
  });
  return true;
}
/** Server start par batata hai ke email chalegi ya nahi, aur kyun nahi. */
export async function checkMailer() {
  const mail = getTransporter();
  if (!mail) {
    console.warn('EMAIL OFF: server/.env mein SMTP_HOST, SMTP_USER aur SMTP_PASS set karein.');
    return;
  }
  try {
    await mail.verify();
    console.log(`EMAIL READY: ${process.env.SMTP_USER}`);
  } catch (err) {
    console.warn(`EMAIL FAILED: ${err.message}`);
  }
}

const esc = (v) => String(v).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

/** Event registration ka thank-you + pass (QR code ke saath). */
export async function sendPass({ name, email, passId, title, date, time, venue, price }) {
  const mail = getTransporter();
  if (!mail) return false;
  const rows = [
    ['Event', title],
    ['Date', date],
    ['Time', time],
    ['Venue', venue],
    ['Pass', price > 0 ? `Paid $${price}` : 'Free'],
    ['Pass ID', passId],
  ].filter(([, v]) => v);
  const qr = await QRCode.toBuffer(`EventSphere|${passId}|${email}`, { width: 220, margin: 1 });

  await mail.sendMail({
    from: process.env.MAIL_FROM || process.env.SMTP_USER,
    to: { name, address: email },
    subject: `Your EventSphere pass (${passId})`,
    text: [`Hi ${name},`, '', 'Thank you for registering. Here is your pass:', '', ...rows.map(([k, v]) => `${k}: ${v}`), '', 'EventSphere Team'].join('\n'),
    html: `<div style="font-family:Arial,sans-serif;max-width:480px;margin:auto;border:1px solid #ddd;border-radius:16px;overflow:hidden">
<div style="background:#171717;color:#D4AF37;padding:20px 24px;font-size:20px;font-weight:bold">EventSphere Pass</div>
<div style="padding:24px;color:#222"><p>Hi ${esc(name)},</p><p>Thank you for registering. Show this pass at the entrance.</p>
<table style="width:100%;border-collapse:collapse">${rows
      .map(([k, v]) => `<tr><td style="padding:6px 0;color:#777">${k}</td><td style="padding:6px 0;text-align:right"><b>${esc(v)}</b></td></tr>`)
      .join('')}</table>
<p style="text-align:center"><img src="cid:passqr" width="180" height="180" alt="Pass QR code"></p></div></div>`,
    attachments: [{ filename: 'pass-qr.png', content: qr, cid: 'passqr' }],
  });
  return true;
}