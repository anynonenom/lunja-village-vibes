/** @OnlyCurrentDoc */
/**
 * Lunja Village · Réveillon bookings → this Google Sheet.
 *
 * Setup (once):
 *  1. Open the Google Sheet → Extensions → Apps Script, paste this file.
 *  2. Replace SECRET below with a long random string.
 *  3. Deploy → New deployment → type "Web app"
 *       Execute as: Me · Who has access: Anyone
 *     Copy the URL ending in /exec.
 *  4. On the website host (Vercel / Lovable) set:
 *       REVEILLON_SHEET_URL    = that /exec URL
 *       REVEILLON_SHEET_SECRET = the same SECRET as below
 *     then redeploy.
 */
const SECRET = "CHANGE-ME-to-a-long-random-string";
const SHEET_NAME = "Réservations";

const HEADERS = [
  "Date",
  "Ticket",
  "Nom",
  "Téléphone",
  "Email",
  "Formule",
  "Personnes",
  "Total estimé (MAD)",
  "Message",
  "Statut",
];

const FORMULA_LABELS = {
  diner: "La fête (dîner)",
  appartement: "Fête + appartement",
  bungalow: "Fête + bungalow",
};

function doPost(e) {
  try {
    const data = JSON.parse(e.postData.contents);
    if (data.secret !== SECRET) return json({ ok: false, error: "forbidden" });

    const ss = SpreadsheetApp.getActiveSpreadsheet();
    const sheet = ss.getSheetByName(SHEET_NAME) || ss.insertSheet(SHEET_NAME);
    if (sheet.getLastRow() === 0) {
      sheet.appendRow(HEADERS);
      sheet.getRange(1, 1, 1, HEADERS.length).setFontWeight("bold").setBackground("#FFE600");
      sheet.setFrozenRows(1);
    }

    sheet.appendRow([
      new Date(data.submittedAt),
      safe(data.ticket),
      safe(data.name),
      safe(data.phone),
      safe(data.email),
      FORMULA_LABELS[data.formula] || safe(data.formula),
      Number(data.guests) || "",
      Number(data.total) || "",
      safe(data.message),
      "À confirmer",
    ]);
    return json({ ok: true });
  } catch (err) {
    return json({ ok: false, error: String(err) });
  }
}

// Stop visitor text from being read as a spreadsheet formula.
function safe(v) {
  const s = v == null ? "" : String(v);
  return /^[=+\-@]/.test(s) ? "'" + s : s;
}

function json(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}
