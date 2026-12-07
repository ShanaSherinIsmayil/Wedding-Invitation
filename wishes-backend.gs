/**
 * Wedding wishes backend (free) - Google Sheets + Apps Script
 *
 * 1) Create a new Google Sheet (any name).
 * 2) Extensions > Apps Script. Delete the sample code, paste ALL of this file, Save.
 * 3) Deploy > New deployment > type "Web app".
 *      Execute as: Me      Who has access: Anyone
 *    Click Deploy, allow permissions, then copy the "Web app" URL.
 * 4) In index.html find  var WISHES_URL='';  and paste the URL between the quotes.
 *
 * Wishes are stored in a tab called "Wishes". Delete a row there to remove a wish.
 * If you change this code later: Deploy > Manage deployments > edit > New version.
 */
var SHEET_NAME = 'Wishes';

function sheet_() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var s = ss.getSheetByName(SHEET_NAME) || ss.insertSheet(SHEET_NAME);
  if (s.getLastRow() === 0) s.appendRow(['Time', 'Name', 'Message']);
  return s;
}

function safe_(v, max) {
  v = String(v || '').trim().slice(0, max);
  return /^[=+\-@]/.test(v) ? "'" + v : v;   // stop spreadsheet formulas
}

function doPost(e) {
  try {
    var d = JSON.parse(e.postData.contents);
    var name = safe_(d.name, 40), msg = safe_(d.message, 300);
    if (name && msg) sheet_().appendRow([new Date(), name, msg]);
  } catch (err) {}
  return ContentService.createTextOutput('ok');
}

function doGet() {
  var s = sheet_(), n = s.getLastRow(), out = [];
  if (n > 1) {
    out = s.getRange(2, 1, n - 1, 3).getValues().reverse().slice(0, 200)
      .map(function (r) { return { name: String(r[1]), message: String(r[2]) }; });
  }
  return ContentService.createTextOutput(JSON.stringify(out))
    .setMimeType(ContentService.MimeType.JSON);
}
