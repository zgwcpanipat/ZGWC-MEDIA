/**
 * ============================================================================
 * ZION GLOBAL WORSHIP CENTRE (ZGWC) — KINGDOM PURPOSE
 * Google Apps Script Web App Webhook for Website Registration Form
 *
 * SETUP INSTRUCTIONS:
 * 1. Open https://sheets.google.com and create a new Google Sheet
 *    (e.g., "ZGWC Kingdom Purpose Registrations").
 * 2. In the Google Sheet menu, click: Extensions -> Apps Script.
 * 3. Delete any code in Code.gs and paste this entire script, then Save.
 * 4. Click Deploy -> New deployment.
 *    - Select type: Web app
 *    - Execute as: Me
 *    - Who has access: Anyone
 * 5. Click Deploy, authorize permissions, and copy the Web App URL
 *    (looks like: https://script.google.com/macros/s/.../exec).
 * 6. Paste that URL into `googleSheetWebhookUrl` inside `config.js`
 *    and push/upload the updated `config.js` to your GitHub Pages repo.
 * ============================================================================
 */

const SHEET_NAME = 'Registrations';
const TIMEZONE = 'Asia/Kolkata';
// Leave empty ('') if opened via Extensions -> Apps Script inside the Sheet.
// If creating a standalone project at https://script.google.com, paste the Sheet ID
// (the part between /d/ and /edit in your Google Sheet URL):
const SPREADSHEET_ID = '';

const HEADERS = [
  'Reg ID',
  'Submitted At (IST)',
  'Full Name',
  'Age',
  'Phone / WhatsApp',
  'Email',
  'Church Branch',
  'Other Church / City',
  'Media Coordinator',
  'Attendance Mode',
  'Media Tracks',
  'Experience Level',
  'Devices',
  'Motivation',
  'Commitment Accepted',
];

/**
 * Ensures the Registrations sheet and formatted header row exist.
 */
function getOrCreateRegistrationsSheet_() {
  const ss = SPREADSHEET_ID
    ? SpreadsheetApp.openById(SPREADSHEET_ID)
    : SpreadsheetApp.getActiveSpreadsheet();
  if (!ss) {
    throw new Error(
      'No spreadsheet found. Either open Apps Script from your Google Sheet or set SPREADSHEET_ID.'
    );
  }
  let sheet = ss.getSheetByName(SHEET_NAME);

  if (!sheet) {
    // Rename default Sheet1 if it is completely empty, otherwise insert new tab
    const firstSheet = ss.getSheets()[0];
    if (firstSheet && firstSheet.getLastRow() === 0 && firstSheet.getName() === 'Sheet1') {
      firstSheet.setName(SHEET_NAME);
      sheet = firstSheet;
    } else {
      sheet = ss.insertSheet(SHEET_NAME);
    }
  }

  if (sheet.getLastRow() === 0) {
    const headerRange = sheet.getRange(1, 1, 1, HEADERS.length);
    headerRange.setValues([HEADERS]);
    headerRange
      .setFontWeight('bold')
      .setBackground('#0b2922')
      .setFontColor('#ffffff')
      .setVerticalAlignment('middle');
    sheet.setRowHeight(1, 32);
    sheet.setFrozenRows(1);

    // Prevent Google Sheets from turning "+91..." phone numbers into formulas
    sheet.getRange('E:E').setNumberFormat('@');
    sheet.getRange('A:A').setNumberFormat('@');
    sheet.getRange('B:B').setNumberFormat('@');

    // Sensible initial column widths
    const widths = [140, 170, 190, 65, 165, 220, 125, 180, 165, 195, 280, 185, 220, 260, 145];
    widths.forEach(function (w, idx) {
      sheet.setColumnWidth(idx + 1, w);
    });
  }

  return sheet;
}

/**
 * Optional: Run this once from the Apps Script editor to initialize the sheet headers right away.
 */
function setupSheet() {
  getOrCreateRegistrationsSheet_();
}

/**
 * Health check endpoint when visiting the Web App URL in a browser.
 */
function doGet() {
  return jsonResponse_({
    status: 'ok',
    message: 'ZGWC Kingdom Purpose Registration Webhook is active.',
  });
}

/**
 * Receives JSON POST submissions from the GitHub Pages registration form (app.js).
 */
function doPost(e) {
  const lock = LockService.getScriptLock();
  try {
    lock.waitLock(15000);

    if (!e || !e.postData || !e.postData.contents) {
      return jsonResponse_({ status: 'error', message: 'Empty request body.' });
    }

    const data = JSON.parse(e.postData.contents);
    const sheet = getOrCreateRegistrationsSheet_();

    const nextRow = sheet.getLastRow() + 1;
    const seqNumber = nextRow - 1;
    const registrationId = 'KP-2026-' + String(seqNumber).padStart(4, '0');
    const timestamp = Utilities.formatDate(new Date(), TIMEZONE, 'yyyy-MM-dd HH:mm:ss');

    const tracks = Array.isArray(data.tracks)
      ? data.tracks.join(', ')
      : String(data.tracks || '');
    const devices = Array.isArray(data.devices)
      ? data.devices.join(', ')
      : String(data.devices || '');

    const row = [
      registrationId,
      timestamp,
      String(data.fullName || '').trim(),
      String(data.age || '').trim(),
      String(data.phone || '').trim(),
      String(data.email || '').trim(),
      String(data.branch || '').trim(),
      String(data.otherBranch || '').trim(),
      String(data.coordinator || '').trim(),
      String(data.attendanceMode || '').trim(),
      tracks,
      String(data.experienceLevel || '').trim(),
      devices,
      String(data.motivation || '').trim(),
      data.commitmentAccepted ? 'Yes' : 'No',
    ];

    const targetRange = sheet.getRange(nextRow, 1, 1, HEADERS.length);
    // Keep Reg ID, Timestamp, and Phone as plain text before writing
    sheet.getRange(nextRow, 1, 1, 2).setNumberFormat('@');
    sheet.getRange(nextRow, 5).setNumberFormat('@');
    targetRange.setValues([row]);
    targetRange.setVerticalAlignment('top').setWrap(true);

    return jsonResponse_({
      status: 'success',
      registrationId: registrationId,
      row: nextRow,
    });
  } catch (err) {
    return jsonResponse_({
      status: 'error',
      message: err && err.message ? err.message : String(err),
    });
  } finally {
    lock.releaseLock();
  }
}

function jsonResponse_(payload) {
  return ContentService.createTextOutput(JSON.stringify(payload)).setMimeType(
    ContentService.MimeType.JSON
  );
}
