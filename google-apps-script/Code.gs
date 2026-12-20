/**
 * RSVP dan ucapan tamu untuk website undangan. Data tersimpan di Google Sheet milikmu sendiri.
 * Langkah pemasangan ada di README.md, bagian "Connect RSVP to Google Sheets".
 *
 * Jalankan fungsi "siapkan" sekali sebelum Deploy.
 */
const SHEET_NAME = 'RSVP';
const SUMMARY_NAME = 'Rekap';
const HEADERS = ['Waktu', 'Nama', 'Kehadiran', 'Jumlah tamu', 'Ucapan'];
const YES = 'Hadir';
const NO = 'Tidak hadir';

/** Membuat sheet "RSVP" dan "Rekap". Aman dijalankan lebih dari sekali. */
function siapkan() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  ss.setSpreadsheetTimeZone('Asia/Jakarta');
  getSheet_();
  if (!ss.getSheetByName(SUMMARY_NAME)) {
    const s = ss.insertSheet(SUMMARY_NAME);
    s.getRange('A1:B1').setValues([['Rekap', 'Jumlah']]).setFontWeight('bold');
    // titik koma berlaku untuk spreadsheet berformat Indonesia maupun Inggris
    s.getRange('A2:B5').setFormulas([
      ['="Konfirmasi hadir"', '=COUNTIF(RSVP!C2:C; "' + YES + '")'],
      ['="Total orang yang datang"', '=SUMIF(RSVP!C2:C; "' + YES + '"; RSVP!D2:D)'],
      ['="Tidak hadir"', '=COUNTIF(RSVP!C2:C; "' + NO + '")'],
      ['="Ucapan masuk"', '=COUNTIF(RSVP!E2:E; "?*")'],
    ]);
    s.setColumnWidth(1, 220);
  }
}

function getSheet_() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sheet = ss.getSheetByName(SHEET_NAME);
  if (!sheet) {
    sheet = ss.insertSheet(SHEET_NAME);
    sheet.appendRow(HEADERS);
    sheet.setFrozenRows(1);
    sheet.getRange('A1:E1').setFontWeight('bold');
    sheet.getRange('A2:A').setNumberFormat('dd/MM/yyyy HH:mm');
    sheet.getRange('E2:E').setWrap(true);
    sheet.setColumnWidth(1, 140);
    sheet.setColumnWidth(2, 200);
    sheet.setColumnWidth(5, 420);
  }
  return sheet;
}

// Mencegah isian seperti "=HYPERLINK(...)" berjalan sebagai rumus
function clean_(value, max) {
  let s = String(value || '').trim().slice(0, max);
  if (/^[=+\-@]/.test(s)) s = "'" + s;
  return s;
}

function json_(data) {
  return ContentService.createTextOutput(JSON.stringify(data)).setMimeType(ContentService.MimeType.JSON);
}

// Dipanggil website saat tamu mengirim konfirmasi
function doPost(e) {
  const p = (e && e.parameter) || {};
  if (p.website) return json_({ ok: true }); // bot spam
  const name = clean_(p.name, 60);
  if (!name) return json_({ ok: false, error: 'Name is required' });
  const coming = p.attendance === 'Attending';
  const guests = coming ? Math.max(1, Math.min(10, parseInt(p.guests, 10) || 1)) : 0;
  const message = clean_(p.message, 500);

  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    getSheet_().appendRow([new Date(), name, coming ? YES : NO, guests, message]);
  } finally {
    lock.releaseLock();
  }
  return json_({ ok: true });
}

// Dipanggil website untuk menampilkan ucapan. Jumlah tamu tidak ikut dikirim.
// Untuk menyembunyikan satu ucapan dari website, hapus isi kolom "Ucapan" di barisnya.
function doGet() {
  const rows = getSheet_().getDataRange().getValues().slice(1);
  const wishes = rows
    .filter((r) => r[1] !== '' && r[4] !== '')
    .map((r) => ({
      time: r[0] instanceof Date ? r[0].toISOString() : String(r[0]),
      name: String(r[1]).replace(/^'/, ''),
      attendance: r[2] === YES ? 'Attending' : 'Not attending', // website memakai istilah ini
      message: String(r[4]).replace(/^'/, ''),
    }))
    .reverse()
    .slice(0, 300);
  return json_({ ok: true, wishes: wishes });
}
