import nodemailer from 'nodemailer';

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
      auth: { user: SMTP_USER, pass: SMTP_PASS },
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