// Saari emails ka aik hi design (dark + gold, website jaisa).
// Email apps blur/animation support nahi karte, is liye tables aur inline styles.
const SERIF = "Georgia,'Times New Roman',serif";
const SANS = "'Segoe UI',Roboto,Helvetica,Arial,sans-serif";

const esc = (s) => String(s || "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

const BUTTON = "display:inline-block;padding:14px 34px;border-radius:50px;background-color:#C9A862;" +
  "background-image:linear-gradient(180deg,#E6CD8F,#B8934F);border-bottom:3px solid #8A6D36;" +
  "color:#17140F;font-family:" + SANS + ";font-size:15px;font-weight:700;letter-spacing:.5px;text-decoration:none;";

function style(message) {
  return String(message)
    // OTP ko bara code box banao
    .replace(/<p>\s*OTP:\s*<b>(\d{4,8})<\/b>\s*<\/p>/i, (_, code) =>
      '<div style="margin:22px 0;padding:18px 10px;text-align:center;border:1px solid #7A6438;border-radius:16px;background-color:#26211A;">' +
      '<div style="font-size:11px;letter-spacing:4px;color:#A89C86;">YOUR CODE</div>' +
      '<div style="margin-top:8px;font-family:' + SERIF + ';font-size:36px;letter-spacing:10px;color:#E6CD8F;">' + code + "</div></div>")
    // links ko button banao (poora URL ya email address wale link waise hi rahein)
    .replace(/<a\s+href=(["'])(https?:\/\/.*?)\1[^>]*>(?!\s*http)([\s\S]*?)<\/a>/gi,
      (_, q, href, text) => '<a href="' + href + '" style="' + BUTTON + '">' + text + "</a>")
    .replace(/<p>/gi, '<p style="margin:0 0 16px;">');
}

function emailTemplate(subject, message) {
  if (/<html[\s>]/i.test(message)) return message;
  return '<!doctype html><html><head><meta charset="utf-8">' +
    '<meta name="viewport" content="width=device-width,initial-scale=1">' +
    '<meta name="color-scheme" content="dark"></head>' +
    '<body style="margin:0;padding:0;background-color:#100E0C;">' +
    '<table role="presentation" width="100%" cellpadding="0" cellspacing="0" bgcolor="#100E0C"><tr><td align="center" style="padding:28px 12px;">' +
    '<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;">' +
    '<tr><td align="center" style="padding:0 0 20px;font-family:' + SERIF + ';font-size:26px;color:#F4EBDA;">' +
    '<span style="color:#C9A862;">&#11042;</span>&nbsp;Event<span style="color:#C9A862;">Sphere</span></td></tr>' +
    '<tr><td bgcolor="#1C1915" style="border:1px solid #4A4030;border-top:3px solid #C9A862;border-radius:22px;' +
    'background-image:linear-gradient(160deg,#2A251E 0%,#1C1915 45%,#171512 100%);box-shadow:0 18px 40px rgba(0,0,0,.45);padding:34px 28px;">' +
    '<div style="font-family:' + SERIF + ';font-size:25px;line-height:1.3;color:#F4EBDA;">' + esc(subject) + "</div>" +
    '<div style="width:48px;height:2px;background-color:#C9A862;margin:16px 0 22px;font-size:0;">&nbsp;</div>' +
    '<div style="font-family:' + SANS + ';font-size:15px;line-height:1.7;color:#D8D0C0;">' + style(message) + "</div>" +
    "</td></tr>" +
    '<tr><td align="center" style="padding:22px 10px 0;font-family:' + SANS + ';font-size:11px;letter-spacing:3px;color:#8D826E;">' +
    "PLAN &middot; CONNECT &middot; GROW</td></tr>" +
    "</table></td></tr></table></body></html>";
}

module.exports = emailTemplate;
