var PDFDocument = require("pdfkit");
var QRCode = require("qrcode");
var sendemail = require("./emailservice.js");

// EventSphere brand colours
var C = {
  dark: "#161412", gold: "#C2A266", cream: "#EADFC8", text: "#111827",
  muted: "#6B7280", line: "#E5E7EB", soft: "#F3F6FB", white: "#FFFFFF"
};

var STATUS_COLORS = {
  approved: "#059669", confirmed: "#059669", registered: "#059669",
  pending: "#D97706", rejected: "#DC2626", cancelled: "#DC2626"
};

function ticketNo(id) {
  return "ES-" + String(id).slice(-8).toUpperCase();
}

function formatDate(value) {
  var d = new Date(value);
  if (!value || isNaN(d.getTime())) return "-";
  return d.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
}

// Hexagon logo, website wala hi shape
function drawLogo(doc, x, y, scale) {
  doc.save().translate(x, y).scale(scale);
  var grad = doc.linearGradient(4, 2, 32, 36).stop(0, C.gold).stop(1, C.cream);
  doc.path("M18 2L32.5 10.4V27.6L18 36L3.5 27.6V10.4Z").lineWidth(2.6).stroke(grad);
  doc.path("M18 8.5L27 13.7V24.3L18 29.5L9 24.3V13.7Z").lineWidth(1.5).stroke(grad);
  doc.circle(18, 19, 3.6).fill(grad);
  doc.restore();
}

function drawQr(doc, value, x, y, size) {
  var qr = QRCode.create(value, { errorCorrectionLevel: "M" });
  var count = qr.modules.size;
  var cell = size / count;
  for (var row = 0; row < count; row++) {
    for (var col = 0; col < count; col++) {
      if (qr.modules.get(row, col)) doc.rect(x + col * cell, y + row * cell, cell, cell);
    }
  }
  doc.fill(C.dark);
}

// label upar, value neeche; lambi value "..." se cut hoti hai
function field(doc, label, value, x, y, width, lines) {
  doc.font("Helvetica-Bold").fontSize(7).fillColor(C.muted)
    .text(label.toUpperCase(), x, y, { width: width, characterSpacing: 1, lineBreak: false });
  doc.font("Helvetica-Bold").fontSize(11).fillColor(C.text)
    .text(String(value || "-"), x, y + 12, { width: width, height: 13 * (lines || 1), ellipsis: true });
}

function buildTicketPdf(data) {
  return new Promise((resolve, reject) => {
    var expo = data.expo;
    var user = data.user;
    var registration = data.registration || {};
    var id = String(data.id || registration._id);

    var doc = new PDFDocument({
      size: "A5",
      margin: 0,
      info: { Title: "EventSphere Ticket - " + expo.title, Author: "EventSphere" }
    });
    var chunks = [];
    doc.on("data", (chunk) => chunks.push(chunk));
    doc.on("end", () => resolve(Buffer.concat(chunks)));
    doc.on("error", reject);

    var W = doc.page.width;   // 420
    var H = doc.page.height;  // 595
    var M = 32;

    // ---------- header ----------
    doc.rect(0, 0, W, 170).fill(C.dark);
    doc.rect(0, 170, W, 4).fill(doc.linearGradient(0, 0, W, 0).stop(0, C.gold).stop(1, C.cream));

    drawLogo(doc, M, 24, 0.85);
    doc.font("Helvetica-Bold").fontSize(15).fillColor(C.white)
      .text("Event", M + 38, 34, { continued: true, lineBreak: false })
      .fillColor(C.gold).text("Sphere");
    doc.font("Helvetica-Bold").fontSize(7.5).fillColor("#A39A8B")
      .text("ADMISSION TICKET", W - M - 150, 37, { width: 150, align: "right", characterSpacing: 2 });

    var title = String(expo.title || "Exhibition");
    doc.font("Helvetica-Bold").fontSize(22);
    if (doc.heightOfString(title, { width: W - M * 2 }) > 54) doc.fontSize(17);
    doc.fillColor(C.white).text(title, M, 78, { width: W - M * 2, height: 56, ellipsis: true });
    var kind = [expo.expoType === "paid" ? "Paid entry" : "Free entry", expo.category].filter(Boolean).join("  \u00B7  ");
    doc.font("Helvetica").fontSize(9).fillColor(C.gold)
      .text(kind, M, 142, { width: W - M * 2, height: 12, ellipsis: true });

    // ---------- attendee + status ----------
    field(doc, "Attendee", user.name || user.email, M, 196, 240);
    doc.font("Helvetica").fontSize(9).fillColor(C.muted)
      .text(user.email || "", M, 223, { width: 250, height: 11, ellipsis: true });

    var status = String(registration.status || "approved").toLowerCase();
    var color = STATUS_COLORS[status] || C.muted;
    doc.roundedRect(W - M - 90, 200, 90, 24, 12).fill(color);
    doc.font("Helvetica-Bold").fontSize(8).fillColor(C.white)
      .text(status.toUpperCase(), W - M - 90, 209, { width: 90, align: "center", characterSpacing: 1 });

    doc.moveTo(M, 248).lineTo(W - M, 248).lineWidth(1).stroke(C.line);

    // ---------- details grid ----------
    var paid = expo.expoType === "paid" && Number(expo.amount) > 0;
    var date = expo.slotDate
      ? formatDate(expo.slotDate + "T00:00:00")
      : formatDate(expo.startDate);
    if (!expo.slotDate && expo.endDate && formatDate(expo.endDate) !== date) {
      date += " - " + formatDate(expo.endDate);
    }
    var col2 = 232;

    field(doc, "Date", date, M, 264, 185, 2);
    field(doc, "Time", expo.timeSlot || "-", col2, 264, W - M - col2, 2);
    field(doc, "Venue", expo.venue, M, 316, 185, 2);
    field(doc, "Booth", expo.boothId || expo.boothNumber, col2, 316, W - M - col2);
    field(doc, "Price", paid ? (expo.currency || "USD") + " " + expo.amount : "Free", M, 368, 185);
    field(doc, "Ticket no", ticketNo(id), col2, 368, W - M - col2);

    // ---------- tear line ----------
    doc.moveTo(14, 418).lineTo(W - 14, 418).dash(4, { space: 4 }).lineWidth(1).stroke("#CBD5E1").undash();

    // ---------- stub with QR ----------
    doc.rect(0, 419, W, H - 419).fill(C.soft);
    doc.circle(0, 418, 10).fill(C.white);
    doc.circle(W, 418, 10).fill(C.white);

    doc.roundedRect(M, 440, 116, 116, 10).fill(C.white);
    drawQr(doc, "EventSphere|" + ticketNo(id) + "|" + id, M + 10, 450, 96);

    var tx = M + 136;
    var tw = W - M - tx;
    doc.font("Helvetica-Bold").fontSize(17).fillColor(C.dark).text(ticketNo(id), tx, 450, { width: tw, lineBreak: false });
    doc.font("Helvetica").fontSize(9).fillColor(C.muted)
      .text("Show this ticket at the entrance, printed or on your phone.", tx, 478, { width: tw, lineGap: 2 });
    doc.font("Helvetica").fontSize(7).fillColor(C.muted)
      .text("Reference: " + id, tx, 538, { width: tw, lineBreak: false });

    doc.rect(0, H - 22, W, 22).fill(C.dark);
    doc.font("Helvetica").fontSize(7.5).fillColor("#A39A8B")
      .text("Valid for the named attendee only", 0, H - 15, { width: W, align: "center", lineBreak: false });

    doc.end();
  });
}


function sendApprovedEmail(registration, expo, user, callback) {
  var price = expo.expoType === "paid" ? expo.currency + " " + expo.amount : "Free";

  var subject = "Registration APPROVED: " + expo.title;

  var message =
    "<p>Dear " + (user.name || user.email) + ",</p>" +
    "<p>Good news! Your registration for <b>" + expo.title + "</b> is " +
    "<b style='color:green;'>APPROVED</b>.</p>" +
    "<h3>Exhibition details</h3>" +
    "<table cellpadding='6' style='border-collapse:collapse;'>" +
      "<tr><td><b>Exhibition</b></td><td>" + expo.title + "</td></tr>" +
      "<tr><td><b>Description</b></td><td>" + (expo.description || "-") + "</td></tr>" +
      "<tr><td><b>Venue</b></td><td>" + (expo.venue || "-") + "</td></tr>" +
      "<tr><td><b>Booth No</b></td><td>" + (expo.boothNumber || "-") + "</td></tr>" +
      "<tr><td><b>Start date</b></td><td>" + new Date(expo.startDate).toDateString() + "</td></tr>" +
      "<tr><td><b>End date</b></td><td>" + new Date(expo.endDate).toDateString() + "</td></tr>" +
      "<tr><td><b>Type</b></td><td>" + (expo.expoType || "-") + "</td></tr>" +
      "<tr><td><b>Price</b></td><td>" + price + "</td></tr>" +
      "<tr><td><b>Registration ID</b></td><td>" + registration._id + "</td></tr>" +
      "<tr><td><b>Registration status</b></td><td>approved</td></tr>" +
    "</table>" +
    "<p>Your ticket is attached as a PDF. Please bring it (printed or on your phone) to the event.</p>";

  // the ticket PDF shows the new status
  var ticketData = {
    id: String(registration._id),
    expo: expo,
    user: user,
    registration: { status: "approved" }
  };

  buildTicketPdf(ticketData).then(
    (pdf) => {
      var attachments = [
        {
          filename: "ticket-" + registration._id + ".pdf",
          content: pdf,
          contentType: "application/pdf"
        }
      ];
      sendemail(user.email, subject, message, callback, attachments);
    },
    () => {
      // if the PDF fails, still send the email without the attachment
      sendemail(user.email, subject, message, callback);
    }
  );
}

module.exports = { buildTicketPdf, sendApprovedEmail, ticketNo };