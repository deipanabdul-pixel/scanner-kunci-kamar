const SHEET_NAME = 'Peserta';
const TZ = 'Asia/Jakarta';
// Kolom: A ID QR | B NIK | C Nama Karyawan | D Kode Area Marketing |
// E Nomor Kamar | F Ketersediaan Kunci | G Status Ambil Kunci |
// H Tanggal Ambil | I Jam Ambil | J Waktu Ambil | K QR Code

function doGet(e) {
  const action = (e && e.parameter && e.parameter.action) || 'list';
  if (action === 'list') return json_({ ok: true, participants: listParticipants_() });
  if (action === 'lookup') {
    const p = findParticipant_(String((e.parameter && e.parameter.id) || '').trim());
    return json_(p ? { ok: true, participant: p } : { ok: false, error: 'NOT_FOUND' });
  }
  return json_({ ok: false, error: 'UNKNOWN_ACTION' });
}

function doPost(e) {
  let body = {};
  try { body = JSON.parse((e && e.postData && e.postData.contents) || '{}'); } catch (err) {}
  if (body.action !== 'checkin') return json_({ ok: false, error: 'UNKNOWN_ACTION' });
  return json_(checkin_(String(body.id || '').trim()));
}

function onOpen() {
  SpreadsheetApp.getUi()
    .createMenu('Registrasi Kunci')
    .addItem('Buat ID QR yang belum ada', 'generateMissingIds')
    .addToUi();
}

// Bagian 1 selesai diisi admin (NIK, nama, kode area, nomor kamar)
// -> ID QR dibuat otomatis, status awal dilengkapi.
function onEdit(e) {
  if (!e || !e.range) return;
  const sheet = e.range.getSheet();
  if (sheet.getName() !== SHEET_NAME) return;
  const firstRow = Math.max(e.range.getRow(), 2);
  const lastRow = e.range.getLastRow();
  for (let row = firstRow; row <= lastRow; row++) {
    ensureRowDefaults_(sheet, row);
  }
}

function generateMissingIds() {
  const sheet = sheet_();
  const lastRow = sheet.getLastRow();
  for (let row = 2; row <= lastRow; row++) {
    ensureRowDefaults_(sheet, row);
  }
}

function ensureRowDefaults_(sheet, row) {
  const values = sheet.getRange(row, 1, 1, 7).getValues()[0];
  const nik = String(values[1] || '').trim();
  const name = String(values[2] || '').trim();
  const area = String(values[3] || '').trim();
  const room = String(values[4] || '').trim();
  if (!nik || !name || !area || !room) return; // bagian 1 belum lengkap
  if (!String(values[0] || '').trim()) {
    sheet.getRange(row, 1).setValue(generateUniqueId_(sheet));
  }
  if (!String(values[5] || '').trim()) {
    sheet.getRange(row, 6).setValue('Belum ada');
  }
  if (!String(values[6] || '').trim()) {
    sheet.getRange(row, 7).setValue('Belum ambil kunci');
  }
}

function generateUniqueId_(sheet) {
  const existing = {};
  sheet.getRange(2, 1, Math.max(sheet.getLastRow() - 1, 1), 1).getValues()
    .forEach(r => { if (r[0]) existing[String(r[0]).trim()] = true; });
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let id = '';
  do {
    let suffix = '';
    for (let i = 0; i < 6; i++) suffix += chars.charAt(Math.floor(Math.random() * chars.length));
    id = 'REG-' + suffix;
  } while (existing[id]);
  return id;
}

function sheet_() {
  return SpreadsheetApp.getActiveSpreadsheet().getSheetByName(SHEET_NAME);
}

function listParticipants_() {
  const values = sheet_().getDataRange().getValues();
  return values.slice(1)
    .filter(r => r[0] && r[1] && r[2]) // hanya yang bagian 1-nya lengkap
    .map(rowToParticipant_);
}

function rowToParticipant_(r) {
  return {
    id: String(r[0]),
    nik: String(r[1]),
    name: String(r[2]),
    area: String(r[3]),
    room: String(r[4]),
    keyAvailability: String(r[5] || 'Belum ada'),
    status: String(r[6] || 'Belum ambil kunci'),
    checkinDate: formatCell_(r[7]),
    checkinTime: formatCell_(r[8])
  };
}

function formatCell_(v) {
  if (!v) return '';
  if (Object.prototype.toString.call(v) === '[object Date]') {
    return Utilities.formatDate(v, TZ, 'd MMM yyyy HH.mm') + ' WIB';
  }
  return String(v);
}

function findParticipant_(id) {
  const values = sheet_().getDataRange().getValues();
  for (let i = 1; i < values.length; i++) {
    if (String(values[i][0]).trim() === id) {
      const p = rowToParticipant_(values[i]);
      p.row = i + 1;
      return p;
    }
  }
  return null;
}

function checkin_(id) {
  if (!id) return { ok: false, error: 'EMPTY_ID' };
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    const p = findParticipant_(id);
    if (!p) return { ok: false, error: 'NOT_FOUND' };
    if (p.status.toLowerCase().indexOf('sudah') === 0) {
      return { ok: false, error: 'ALREADY_CHECKED_IN', participant: p };
    }
    if (p.keyAvailability.trim().toLowerCase() !== 'ada') {
      return { ok: false, error: 'KEY_NOT_AVAILABLE', participant: p };
    }
    const now = new Date();
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
    const dateText = Utilities.formatDate(now, TZ, 'd') + ' ' +
      months[Number(Utilities.formatDate(now, TZ, 'M')) - 1] + ' ' +
      Utilities.formatDate(now, TZ, 'yyyy');
    const timeText = Utilities.formatDate(now, TZ, 'HH.mm') + ' WIB';
    const sh = sheet_();
    sh.getRange(p.row, 7).setValue('Sudah ambil kunci');
    sh.getRange(p.row, 8).setNumberFormat('@').setValue(dateText);
    sh.getRange(p.row, 9).setNumberFormat('@').setValue(timeText);
    sh.getRange(p.row, 10).setValue(now);
    SpreadsheetApp.flush();
    return { ok: true, participant: findParticipant_(id) };
  } finally {
    lock.releaseLock();
  }
}

function json_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}
