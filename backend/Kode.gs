/*******************************************************************************
 * CBT ONLINE — Kode.gs (Backend)
 * Google Apps Script • Google Sheets sebagai database • Google Drive untuk gambar
 *
 * Prinsip performa (gas-instant-ux):
 *  1) SPA murni  : doGet() hanya dipanggil sekali, seluruh navigasi di sisi klien.
 *  2) Cache      : CacheService (dipecah per 30 KB) untuk tabel master & paket soal ujian.
 *  3) Batch      : getValues()/setValues() sekali per operasi, tanpa I/O Sheets di dalam loop.
 *  4) Lock       : LockService hanya membungkus operasi tulis yang singkat.
 *
 * Keamanan:
 *  - PIN disimpan sebagai SHA-256 + salt per pengguna (tidak pernah plaintext).
 *  - Sesi berupa token HMAC-SHA256 bertanda waktu; rahasia dibuat otomatis di Script Properties.
 *  - Kunci jawaban TIDAK PERNAH dikirim ke browser; penilaian 100% di server.
 *  - Percobaan login dibatasi (5x gagal = kunci 5 menit).
 ******************************************************************************/

const APP = {
  NAME: 'CBT Online',
  SESSION_HOURS: 10,
  LOGIN_MAX_FAIL: 5,
  LOGIN_LOCK_SEC: 300,
  GRACE_MS: 45000,      // toleransi kirim jawaban setelah waktu habis
  CHUNK: 30000,         // ukuran potongan cache (karakter) agar < 100 KB per kunci
  ESAI_MAX: 1500,       // batas karakter jawaban esai
  ANS_TTL: 21600,       // jawaban sementara di cache: 6 jam (maksimum CacheService)
  TTL: { Users: 1800, Kelas: 3600, MataPelajaran: 3600, Soal: 1800, Ujian: 900, Hasil: 900, AppConfig: 3600, RiwayatImpor: 1800 }
};

/** Skema tabel: kolom pertama SELALU id. */
const SCHEMA = {
  AppConfig:       ['id', 'key', 'value'],
  Users:           ['id', 'nama', 'nis', 'email', 'pinHash', 'pinSalt', 'role', 'kelas', 'status', 'createdAt', 'tahun'],
  Kelas:           ['id', 'nama', 'waliKelas'],
  MataPelajaran:   ['id', 'nama', 'guruIds', 'guruKelas'],
  Soal:            ['id', 'mapelId', 'jenis', 'kategori', 'teks', 'opsiA', 'opsiB', 'opsiC', 'opsiD', 'opsiE', 'kunci', 'bobot', 'gambar', 'createdBy', 'createdAt', 'updatedAt', 'kelas'],
  Ujian:           ['id', 'nama', 'mapelId', 'kelas', 'mulai', 'selesai', 'durasi', 'token', 'soalIds', 'acakSoal', 'acakOpsi', 'batasPelanggaran', 'tampilNilai', 'status', 'createdBy', 'createdAt', 'tahun'],
  Peserta_Ujian:   ['id', 'ujianId', 'siswaId', 'tokenTerpakai', 'waktuMulai', 'urutanSoal', 'urutanOpsi', 'pelanggaran', 'status', 'waktuSelesai', 'bonusMenit', 'jawabanJson', 'lastActive'],
  Jawaban:         ['id', 'ujianId', 'siswaId', 'soalId', 'jawaban', 'ragu', 'waktu'],
  Hasil:           ['id', 'ujianId', 'siswaId', 'skor', 'poinPG', 'poinEsai', 'poinMaks', 'benar', 'salah', 'kosong', 'esaiPending', 'esaiJson', 'nilaiEsaiJson', 'durasiDetik', 'pelanggaran', 'status', 'waktuSelesai'],
  Log_Pelanggaran: ['id', 'ujianId', 'siswaId', 'jenis', 'detail', 'waktu'],
  RiwayatImpor:    ['id', 'tipe', 'namaFile', 'oleh', 'jumlah', 'gagal', 'waktu']
};
const NUM_COLS = { bobot: 1, durasi: 1, batasPelanggaran: 1, pelanggaran: 1, bonusMenit: 1, skor: 1, poinPG: 1, poinEsai: 1, poinMaks: 1, benar: 1, salah: 1, kosong: 1, esaiPending: 1, durasiDetik: 1, jumlah: 1, gagal: 1 };
const BOOL_COLS = { acakSoal: 1, acakOpsi: 1, tampilNilai: 1 };
const ROLES = ['admin', 'guru', 'siswa', 'kepsek'];

/* ============================== ENTRY POINT =============================== */

/** Entry point TUNGGAL (gas-spa-iframe): tanpa ?page=, aman di dalam iframe Blogger. */
/* ============================ REST API (gas-pro-api) ============================
 * Frontend dihosting terpisah (GitHub Pages). Server ini hanya mengembalikan JSON.
 *   GET  ?action=ping|publicInfo     -> cek status / info publik (nama sekolah, logo)
 *   POST {"fn":"apiXxx","args":[…]}  -> memanggil endpoint di API_ROUTES_ (kirim sebagai text/plain)
 * Autentikasi tetap memakai token sesi aplikasi (argumen pertama tiap endpoint).
 * ============================================================================ */
const API_ROUTES_ = {
  apiBootstrap: apiBootstrap, apiWarm: apiWarm, apiCatatImpor: apiCatatImpor, apiCatatPelanggaran: apiCatatPelanggaran, apiCekLokasi: apiCekLokasi, apiClearRiwayat: apiClearRiwayat,
  apiDelete: apiDelete, apiDetailHasil: apiDetailHasil, apiExportSoalUjian: apiExportSoalUjian, apiGenerateToken: apiGenerateToken,
  apiHapusDataContoh: apiHapusDataContoh, apiHasil: apiHasil, apiImporSoal: apiImporSoal, apiImporUsers: apiImporUsers, apiLogin: apiLogin,
  apiMonitor: apiMonitor, apiSnap: apiSnap, apiLive: apiLive, apiMulaiUjian: apiMulaiUjian, apiNilaiEsai: apiNilaiEsai, apiJawabanPG: apiJawabanPG, apiPesertaAksi: apiPesertaAksi, apiPublicInfo: apiPublicInfo, apiPulse: apiPulse,
  apiResetPin: apiResetPin, apiSalinSiswa: apiSalinSiswa, apiSave: apiSave, apiSaveConfig: apiSaveConfig, apiSelesaiUjian: apiSelesaiUjian,
  apiSimpanJawaban: apiSimpanJawaban, apiStatusPeserta: apiStatusPeserta, apiTutupUjian: apiTutupUjian, apiUbahPin: apiUbahPin,
  apiUploadGambar: apiUploadGambar, apiUploadLogo: apiUploadLogo, apiWacanaSoal: apiWacanaSoal
};
function json_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}
function doGet(e) {
  const action = e && e.parameter && e.parameter.action ? String(e.parameter.action) : 'ping';
  if (action === 'publicInfo') return json_(apiPublicInfo());
  return json_(createResponse(true, { app: APP.NAME, api: 'ok', time: Date.now() }, 'API CBT Online aktif.'));
}
function doPost(e) {
  let req;
  try { req = JSON.parse(e && e.postData && e.postData.contents ? e.postData.contents : ''); }
  catch (err) { return json_(Object.assign(createResponse(false, null, 'Permintaan tidak valid.'), { code: 'ERR' })); }
  const fn = req && typeof req.fn === 'string' ? req.fn : '';
  if (!Object.prototype.hasOwnProperty.call(API_ROUTES_, fn)) return json_(Object.assign(createResponse(false, null, 'Endpoint tidak dikenal.'), { code: 'ERR' }));
  const args = Array.isArray(req.args) ? req.args : [];
  let out;
  try { out = API_ROUTES_[fn].apply(null, args); }
  catch (err) { out = Object.assign(createResponse(false, null, String(err && err.message ? err.message : err)), { code: 'ERR' }); }
  return json_(out);
}

/* ============================== UTILITAS UMUM ============================= */

function createResponse(success, data, message) {
  return { success: success, data: data === undefined ? null : data, message: message || '', timestamp: new Date().toISOString() };
}
/** Pembungkus semua endpoint publik: try/catch + format respons seragam. */
function run_(fn, okMessage) {
  try {
    return createResponse(true, fn(), okMessage || '');
  } catch (err) {
    const raw = String(err && err.message ? err.message : err);
    const isAuth = raw.indexOf('AUTH:') === 0, isGeo = raw.indexOf('GEO:') === 0;
    const res = createResponse(false, null, isAuth ? raw.slice(5) : isGeo ? raw.slice(4) : raw);
    res.code = isAuth ? 'AUTH' : isGeo ? 'GEO' : raw === 'GEO_REQUIRED' ? 'GEO_REQ' : 'ERR';
    Logger.log('ERR ' + raw + (err && err.stack ? '\n' + err.stack : ''));
    return res;
  }
}
function shortId_() { return Utilities.getUuid().replace(/-/g, '').slice(0, 12); }
function cleanId_(v) { const s = String(v || ''); return /^[a-z0-9]{4,32}$/i.test(s) ? s : ''; }
function str_(v, n) { return String(v === undefined || v === null ? '' : v).trim().slice(0, n || 200); }
function splitCsv_(s) { return String(s || '').split(',').map(function (x) { return x.trim(); }).filter(Boolean); }
function ms_(iso) { const t = new Date(iso).getTime(); return isNaN(t) ? 0 : t; }
function nowIso_() { return new Date().toISOString(); }
function round2_(n) { return Math.round(n * 100) / 100; }
/** Acak urutan soal, tetapi soal yang berbagi wacana yang sama tetap berkelompok dan berurutan. */
function shuffleGrup_(ids, pub) { return grupWacana_(ids, pub, true); }
/** Kelompokkan soal berwacana sama agar selalu berurutan (wacana tetap di layar saat siswa pindah ke soal berikutnya).
 *  acak=false: urutan kelompok mengikuti kemunculan pertama; acak=true: urutan kelompok diacak. Urutan di dalam kelompok tetap. */
function grupWacana_(ids, pub, acak) {
  const grup = [], idx = {};
  ids.forEach(function (id) {
    const t = String((pub[id] && pub[id].teks) || ''), p = t.indexOf('[[PERTANYAAN]]'), w = p < 0 ? '' : t.slice(0, p).trim();
    if (!w) { grup.push([id]); return; }
    if (idx[w] === undefined) { idx[w] = grup.length; grup.push([id]); } else grup[idx[w]].push(id);
  });
  const out = []; (acak ? shuffle_(grup) : grup).forEach(function (g) { g.forEach(function (x) { out.push(x); }); });
  return out;
}
function shuffle_(arr) {
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    const t = arr[i]; arr[i] = arr[j]; arr[j] = t;
  }
  return arr;
}
function randPin_() { return String(Math.floor(100000 + Math.random() * 900000)); }
function genToken_() {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let t = '';
  for (let i = 0; i < 6; i++) t += chars.charAt(Math.floor(Math.random() * chars.length));
  return t;
}
function withLock_(fn, waitMs) {
  const lock = LockService.getScriptLock();
  try { lock.waitLock(waitMs || 20000); } catch (e) { throw new Error('Server sedang sibuk. Silakan coba lagi sebentar lagi.'); }
  try { return fn(); } finally { lock.releaseLock(); }
}

/* ======================= CACHE BERPOTONG (CHUNKED) ======================== */

function cachePutBig_(key, obj, ttl) {
  try {
    const json = JSON.stringify(obj);
    const n = Math.max(1, Math.ceil(json.length / APP.CHUNK));
    const map = {};
    for (let i = 0; i < n; i++) map[key + '_' + i] = json.substr(i * APP.CHUNK, APP.CHUNK);
    map[key + '_n'] = String(n);
    CacheService.getScriptCache().putAll(map, ttl || 600);
  } catch (e) { /* cache hanya akselerator, abaikan */ }
}
function cacheGetBig_(key) {
  try {
    const cache = CacheService.getScriptCache();
    const n = Number(cache.get(key + '_n') || 0);
    if (!n) return null;
    const keys = [];
    for (let i = 0; i < n; i++) keys.push(key + '_' + i);
    const got = cache.getAll(keys);
    let json = '';
    for (let i = 0; i < n; i++) {
      const part = got[key + '_' + i];
      if (part === undefined || part === null) return null;
      json += part;
    }
    return JSON.parse(json);
  } catch (e) { return null; }
}
function cacheDelBig_(key) {
  try {
    const cache = CacheService.getScriptCache();
    const n = Number(cache.get(key + '_n') || 0);
    const keys = [key + '_n'];
    for (let i = 0; i < n; i++) keys.push(key + '_' + i);
    cache.removeAll(keys);
  } catch (e) { /* abaikan */ }
}
function invalidate_() {
  for (let i = 0; i < arguments.length; i++) {
    cacheDelBig_('t_' + arguments[i]);
    try { const now = String(Date.now()); const c = CacheService.getScriptCache(); c.put('inv_' + arguments[i], now, 300); c.put('ver_' + arguments[i], now, 21600); } catch (e) { /* abaikan */ }
  }
}
/** Denyut ringan untuk real-time: hanya membaca penanda versi dari cache (tanpa menyentuh database). */
function apiPulse(token) {
  return run_(function () {
    auth_(token);
    const names = ['Ujian', 'Users', 'Soal', 'Hasil', 'Kelas', 'MataPelajaran', 'AppConfig', 'Peserta_Ujian'];
    const got = CacheService.getScriptCache().getAll(names.map(function (n) { return 'ver_' + n; }));
    const v = {};
    names.forEach(function (n) { v[n] = got['ver_' + n] || '0'; });
    return { serverNow: Date.now(), v: v };
  });
}

/* ============================ AKSES DATABASE ============================== */

/* Lapisan data (readTable_, readWhere_, appendRows_, updateById_, updateWhere_, deleteByIds_, deleteWhere_,
 * countRows_) kini ada di berkas Supabase.gs — tanda tangan fungsi SAMA seperti saat memakai Google Sheets. */

/* ============================ KONFIGURASI ================================= */

function getConfigFresh_() { const d = getConfig_(true); return d; }
function getConfig_(fresh) {
  const d = { APP_NAME: 'CBT Online', SCHOOL_NAME: '[Nama Sekolah]', LOGO_URL: '', KKM: '75', DEFAULT_BATAS: '3', TAHUN_AJARAN: '', TAHUN_LIST: '', DEMO: 'false' };
  readTable_('AppConfig', !!fresh).forEach(function (r) { if (r.key) d[String(r.key).trim()] = r.value; });
  return d;
}
/** Daftar tahun pelajaran (format 2026/2027), terbaru di atas; tahun aktif selalu ikut. */
function tahunList_(c) {
  const seen = {}, out = [];
  (String(c.TAHUN_LIST || '') + ',' + String(c.TAHUN_AJARAN || '')).split(',').forEach(function (t) {
    t = t.trim();
    if (/^\d{4}\/\d{4}$/.test(t) && !seen[t]) { seen[t] = 1; out.push(t); }
  });
  return out.sort().reverse();
}
function cfgPub_(c) {
  return { appName: c.APP_NAME, school: c.SCHOOL_NAME, logo: c.LOGO_URL, kkm: Number(c.KKM) || 75, defaultBatas: Number(c.DEFAULT_BATAS) || 3, tahunAjaran: c.TAHUN_AJARAN, tahunList: tahunList_(c), demo: c.DEMO === 'true' };
}
function apiPublicInfo() {
  return run_(function () {
    const c = getConfig_();
    return { appName: c.APP_NAME, school: c.SCHOOL_NAME, logo: c.LOGO_URL, demo: c.DEMO === 'true' };
  });
}

/* ============================ AUTH & SESI ================================= */

let _secret = null;
function secret_() {
  if (_secret) return _secret;
  const p = PropertiesService.getScriptProperties();
  let s = p.getProperty('SESSION_SECRET');
  if (!s) {
    // Pembuatan kunci DISERIALKAN: bila beberapa permintaan pertama datang bersamaan, semuanya memakai kunci yang sama
    // (kunci berbeda antar-instance membuat token tampak "tidak valid" → pengguna terlogout acak).
    const lock = LockService.getScriptLock();
    lock.waitLock(20000);
    try {
      s = p.getProperty('SESSION_SECRET');
      if (!s) { s = Utilities.getUuid() + Utilities.getUuid(); p.setProperty('SESSION_SECRET', s); }
    } finally { lock.releaseLock(); }
  }
  _secret = s;
  return s;
}
function newSalt_() { return Utilities.getUuid().replace(/-/g, '').slice(0, 16); }
function hashPin_(pin, salt) {
  return Utilities.base64Encode(Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, salt + ':' + pin + ':cbt', Utilities.Charset.UTF_8));
}
function sign_(data) { return Utilities.base64EncodeWebSafe(Utilities.computeHmacSha256Signature(data, secret_())); }
function makeToken_(user) {
  const payload = Utilities.base64EncodeWebSafe(JSON.stringify({ uid: user.id, exp: Date.now() + APP.SESSION_HOURS * 3600000 }));
  return payload + '.' + sign_(payload);
}
function verifyToken_(token) {
  const parts = String(token || '').split('.');
  if (parts.length !== 2) throw new Error('AUTH:Sesi tidak valid. Silakan masuk kembali.');
  if (sign_(parts[0]) !== parts[1]) {
    _secret = null; // kunci di memori instance ini mungkin usang: baca ulang dari Script Properties lalu coba sekali lagi
    if (sign_(parts[0]) !== parts[1]) throw new Error('AUTH:Sesi tidak valid. Silakan masuk kembali.');
  }
  let p;
  try { p = JSON.parse(Utilities.newBlob(Utilities.base64DecodeWebSafe(parts[0])).getDataAsString()); } catch (e) { throw new Error('AUTH:Sesi tidak valid. Silakan masuk kembali.'); }
  if (!p || !p.uid || p.exp < Date.now()) throw new Error('AUTH:Sesi berakhir. Silakan masuk kembali.');
  return p;
}
function pubUser_(r, jm) { return { id: r.id, nama: r.nama, nis: r.nis, email: r.email, role: r.role, kelas: r.kelas, jurusan: r.role === 'siswa' ? String((jm || jurMap_())[r.id] || '') : '', status: r.status, tahun: r.tahun || '' }; }
/** Tahun pelajaran yang sedang aktif (mis. 2026/2027). */
function tahunAktif_() { return String(getConfig_().TAHUN_AJARAN || '').trim(); }
/** Validasi sesi + peran. Jalur cepat: satu cache.get() per panggilan. */
function auth_(token, roles) {
  const p = verifyToken_(token);
  const cache = CacheService.getScriptCache();
  let u = null;
  const raw = cache.get('usr_' + p.uid);
  if (raw) { u = JSON.parse(raw); }
  else {
    // Cari langsung satu baris di database (selalu terbaru, tidak bergantung pada cache daftar pengguna).
    const rec = readWhere_('Users', { id: p.uid })[0];
    if (rec) { u = pubUser_(rec); cache.put('usr_' + p.uid, JSON.stringify(u), 600); }
  }
  if (!u || u.status !== 'aktif') throw new Error('AUTH:Akun tidak aktif atau tidak ditemukan.');
  if (u.role === 'siswa') { const ta = tahunAktif_(); if (ta && u.tahun && u.tahun !== ta) throw new Error('AUTH:Tahun pelajaran telah berganti. Silakan masuk kembali.'); }
  if (roles && roles.indexOf(u.role) < 0) throw new Error('Anda tidak memiliki akses untuk tindakan ini.');
  return u;
}
function sessionFor_(rec) {
  const u = pubUser_(rec);
  CacheService.getScriptCache().put('usr_' + u.id, JSON.stringify(u), 600);
  return { token: makeToken_(u), user: u, expires: Date.now() + APP.SESSION_HOURS * 3600000 };
}

function apiLogin(ident, pin) {
  return run_(function () {
    ident = str_(ident, 100).toLowerCase();
    pin = String(pin || '');
    if (!ident || !pin) throw new Error('NIS / Username dan PIN wajib diisi.');
    const cache = CacheService.getScriptCache();
    const fk = 'lf_' + ident.replace(/[^a-z0-9@._-]/g, '');
    const fails = Number(cache.get(fk) || 0);
    if (fails >= APP.LOGIN_MAX_FAIL) throw new Error('Terlalu banyak percobaan gagal. Coba lagi dalam 5 menit.');
    ensureTahun_();
    const ta = tahunAktif_();
    const cands = readTable_('Users').filter(function (x) {
      return x.status === 'aktif' && (String(x.nis).toLowerCase() === ident || (x.email && String(x.email).toLowerCase() === ident));
    });
    const rec = cands.filter(function (x) { return x.role !== 'siswa' || !ta || x.tahun === ta; })[0];
    if (!rec && cands.length && ta && !fails) throw new Error('Akun siswa Anda belum terdaftar pada tahun pelajaran ' + ta + '. Hubungi administrator.');
    if (!rec || hashPin_(pin, rec.pinSalt) !== rec.pinHash) {
      cache.put(fk, String(fails + 1), APP.LOGIN_LOCK_SEC);
      throw new Error('NIS / Username atau PIN salah.');
    }
    cache.remove(fk);
    return withBoot_(sessionFor_(rec));
  });
}
function apiUbahPin(token, pinLama, pinBaru) {
  return run_(function () {
    const u = auth_(token);
    pinBaru = String(pinBaru || '');
    if (pinBaru.length < 4 || pinBaru.length > 20) throw new Error('PIN baru harus 4–20 karakter.');
    return withLock_(function () {
      const rec = readTable_('Users', true).filter(function (x) { return x.id === u.id; })[0];
      if (!rec || hashPin_(String(pinLama || ''), rec.pinSalt) !== rec.pinHash) throw new Error('PIN lama salah.');
      const salt = newSalt_();
      updateById_('Users', u.id, { pinSalt: salt, pinHash: hashPin_(pinBaru, salt) });
      return true;
    });
  }, 'PIN berhasil diubah.');
}
function apiResetPin(token, userId) {
  return run_(function () {
    auth_(token, ['admin']);
    const id = cleanId_(userId);
    const pin = randPin_();
    const salt = newSalt_();
    withLock_(function () { updateById_('Users', id, { pinSalt: salt, pinHash: hashPin_(pin, salt) }); });
    CacheService.getScriptCache().remove('usr_' + id);
    return { pin: pin };
  }, 'PIN direset.');
}

/* ====================== HAK AKSES BERBASIS PERAN (RBAC) =================== */

function guruMapelIds_(uid) {
  return readTable_('MataPelajaran').filter(function (m) { return splitCsv_(m.guruIds).indexOf(uid) >= 0; }).map(function (m) { return m.id; });
}
/** Kelas yang diajar guru pada suatu mapel. null = tidak dibatasi (data lama / admin). */
function guruKelasMap_(m) { try { const o = JSON.parse(m.guruKelas || '{}'); return o && typeof o === 'object' ? o : {}; } catch (e) { return {}; } }
/** Aturan mengajar per guru: array lama (hanya kelas) atau {k:[kelas], j:[jurusan]}. Kosong = semua. */
function gRule_(v) {
  if (Array.isArray(v)) return { k: v, j: [] };
  if (v && typeof v === 'object') return { k: Array.isArray(v.k) ? v.k : [], j: Array.isArray(v.j) ? v.j : [] };
  return { k: [], j: [] };
}
function ruleCovers_(r, kelas, jur) { return (!r.k.length || r.k.indexOf(kelas) >= 0) && (!r.j.length || (!!jur && r.j.indexOf(jur) >= 0)); }
function guruRules_(uid) {
  const out = [];
  readTable_('MataPelajaran').forEach(function (m) { if (splitCsv_(m.guruIds).indexOf(uid) >= 0) out.push(gRule_(guruKelasMap_(m)[uid])); });
  return out;
}
function guruKelas_(u, mapelId) {
  if (u.role === 'admin') return null;
  const m = readTable_('MataPelajaran').filter(function (x) { return x.id === mapelId; })[0];
  if (!m) return [];
  const r = gRule_(guruKelasMap_(m)[u.id]);
  return r.k.length ? r.k : null;
}
/** Jurusan yang diajar guru pada suatu mapel. null = semua jurusan. */
function guruJur_(u, mapelId) {
  if (u.role === 'admin') return null;
  const m = readTable_('MataPelajaran').filter(function (x) { return x.id === mapelId; })[0];
  if (!m) return [];
  const r = gRule_(guruKelasMap_(m)[u.id]);
  return r.j.length ? r.j : null;
}
function guruAkses_(uid) {
  const out = {};
  readTable_('MataPelajaran').forEach(function (m) {
    if (splitCsv_(m.guruIds).indexOf(uid) < 0) return;
    out[m.id] = gRule_(guruKelasMap_(m)[uid]).k;
  });
  return out;
}
function guruJurAkses_(uid) {
  const out = {};
  readTable_('MataPelajaran').forEach(function (m) {
    if (splitCsv_(m.guruIds).indexOf(uid) < 0) return;
    out[m.id] = gRule_(guruKelasMap_(m)[uid]).j;
  });
  return out;
}

/* ============================== JURUSAN ====================================
   Disimpan di AppConfig (JSON) sehingga TIDAK mengubah skema database:
   JURUSAN = [{id,nama}] master jurusan, UJUR = {siswaId: nama jurusan}, UJJUR = {ujianId: [jurusan tujuan]}. */
function cfgJson_(key, def, fresh) {
  const rows = readTable_('AppConfig', !!fresh).filter(function (r) { return String(r.key).trim() === key; });
  if (!rows.length) return def;
  try { const o = JSON.parse(rows[0].value); return o === null || o === undefined ? def : o; } catch (e) { return def; }
}
/** Tanpa kunci sendiri: pemanggil WAJIB sudah memegang withLock_. */
function cfgSetJson_(key, val) {
  const s = JSON.stringify(val);
  const rows = readTable_('AppConfig', true).filter(function (r) { return String(r.key).trim() === key; });
  if (rows.length) updateById_('AppConfig', rows[0].id, { value: s });
  else appendRows_('AppConfig', [{ id: shortId_(), key: key, value: s }]);
  invalidate_('AppConfig');
}
function jurusanList_(fresh) { const l = cfgJson_('JURUSAN', [], fresh); return Array.isArray(l) ? l.filter(function (x) { return x && x.nama; }) : []; }
function jurusanNames_() { return jurusanList_().map(function (x) { return x.nama; }); }
function jurMap_(fresh) { const m = cfgJson_('UJUR', {}, fresh); return m && typeof m === 'object' && !Array.isArray(m) ? m : {}; }
function ujjurMap_(fresh) { const m = cfgJson_('UJJUR', {}, fresh); return m && typeof m === 'object' && !Array.isArray(m) ? m : {}; }
function jurSiswa_(uid) { return String(jurMap_()[uid] || ''); }
/** Ujian terlihat bila daftar jurusan tujuan kosong (semua jurusan) atau jurusan siswa termasuk di dalamnya. */
function jurOk_(list, jur) { return !list || !list.length || (!!jur && list.indexOf(jur) >= 0); }
function saveJurusan_(admin, rec) {
  const id = cleanId_(rec.id) || shortId_();
  const nama = str_(rec.nama, 60);
  if (!nama) throw new Error('Nama jurusan wajib diisi.');
  if (nama.indexOf(',') >= 0) throw new Error('Nama jurusan tidak boleh mengandung koma.');
  return withLock_(function () {
    const list = jurusanList_(true);
    if (list.some(function (j) { return j.id !== id && j.nama.toLowerCase() === nama.toLowerCase(); })) throw new Error('Nama jurusan sudah ada.');
    const old = list.filter(function (j) { return j.id === id; })[0];
    const obj = { id: id, nama: nama };
    if (old) { list[list.indexOf(old)] = obj; } else list.push(obj);
    if (old && old.nama !== nama) renameJurusanRefs_(old.nama, nama);
    cfgSetJson_('JURUSAN', list);
    invalidate_('Users', 'Ujian', 'MataPelajaran');
    return obj;
  });
}
/** Ganti nama jurusan → perbarui siswa (UJUR), ujian (UJJUR) dan aturan guru. Dipanggil di dalam lock. */
function renameJurusanRefs_(oldName, newName) {
  const um = jurMap_(true); let ch = false;
  Object.keys(um).forEach(function (k) { if (um[k] === oldName) { um[k] = newName; ch = true; } });
  if (ch) cfgSetJson_('UJUR', um);
  const jm = ujjurMap_(true); ch = false;
  Object.keys(jm).forEach(function (k) { if (Array.isArray(jm[k]) && jm[k].indexOf(oldName) >= 0) { jm[k] = jm[k].map(function (x) { return x === oldName ? newName : x; }); ch = true; } });
  if (ch) cfgSetJson_('UJJUR', jm);
  readTable_('MataPelajaran', true).forEach(function (m) {
    const gk = guruKelasMap_(m); let c2 = false;
    Object.keys(gk).forEach(function (g) {
      const r = gRule_(gk[g]);
      if (r.j.indexOf(oldName) >= 0) { gk[g] = { k: r.k, j: r.j.map(function (x) { return x === oldName ? newName : x; }) }; c2 = true; }
    });
    if (c2) updateById_('MataPelajaran', m.id, { guruKelas: JSON.stringify(gk) });
  });
}
function delJurusan_(admin, ids) {
  const list = jurusanList_();
  const names = list.filter(function (j) { return ids.indexOf(j.id) >= 0; }).map(function (j) { return j.nama; });
  if (!names.length) return { removed: 0 };
  const um = jurMap_();
  const nUser = Object.keys(um).filter(function (k) { return names.indexOf(um[k]) >= 0; }).length;
  if (nUser) throw new Error('Jurusan masih dipakai oleh ' + nUser + ' siswa. Ubah jurusan siswa terlebih dahulu.');
  const jm = ujjurMap_();
  const idsUj = Object.keys(jm).filter(function (k) { return (jm[k] || []).some(function (x) { return names.indexOf(x) >= 0; }); });
  if (idsUj.length) { const e = readTable_('Ujian').filter(function (x) { return x.id === idsUj[0]; })[0]; throw new Error('Jurusan masih dipakai pada ujian' + (e ? ' "' + e.nama + '"' : '') + '.'); }
  const used = readTable_('MataPelajaran').filter(function (m) { const gk = guruKelasMap_(m); return Object.keys(gk).some(function (g) { return gRule_(gk[g]).j.some(function (x) { return names.indexOf(x) >= 0; }); }); });
  if (used.length) throw new Error('Jurusan masih diatur pada penugasan guru di mata pelajaran "' + used[0].nama + '".');
  return withLock_(function () {
    cfgSetJson_('JURUSAN', jurusanList_(true).filter(function (j) { return ids.indexOf(j.id) < 0; }));
    return { removed: names.length };
  });
}
function canAccessMapel_(u, mapelId) { return u.role === 'admin' || guruMapelIds_(u.id).indexOf(mapelId) >= 0; }
function scopedUjian_(u) {
  const all = readTable_('Ujian');
  if (u.role === 'admin' || u.role === 'kepsek') return all;
  return all.filter(function (x) { return x.createdBy === u.id; });
}
function scopedSoal_(u) {
  const all = readTable_('Soal');
  if (u.role === 'admin') return all;
  return all.filter(function (x) { return x.createdBy === u.id; });
}
function findUjian_(id) {
  const uj = readTable_('Ujian').filter(function (x) { return x.id === id; })[0];
  if (!uj) throw new Error('Ujian tidak ditemukan.');
  return uj;
}
function scopedUjianById_(u, id) {
  const uj = scopedUjian_(u).filter(function (x) { return x.id === id; })[0];
  if (!uj) throw new Error('Ujian tidak ditemukan atau di luar wewenang Anda.');
  return uj;
}

/* ============================ TURBO: HANGATKAN CACHE ====================== */
/** Isi cache tabel yang dipakai login/boot. Dipanggil dari halaman login (saat dibuka) dan pemicu berkala. */
function warmCache_(force) {
  const cache = CacheService.getScriptCache();
  if (!force && cache.get('warm_flag')) return 'lewati';
  cache.put('warm_flag', '1', 45);
  ['AppConfig', 'Users', 'Kelas', 'MataPelajaran', 'Ujian', 'Soal', 'Hasil', 'RiwayatImpor'].forEach(function (t) {
    try { if (force) readTable_(t, true); else readTable_(t); } catch (e) { Logger.log('warm ' + t + ': ' + e.message); }
  });
  return 'ok';
}
function apiWarm() { return run_(function () { return warmCache_(false); }); }
/** Pemicu berkala (jalankan setupWarmTrigger sekali dari editor Apps Script). */
function pemicuHangat() { warmCache_(true); }
function setupWarmTrigger() {
  ScriptApp.getProjectTriggers().forEach(function (t) { if (t.getHandlerFunction() === 'pemicuHangat') ScriptApp.deleteTrigger(t); });
  ScriptApp.newTrigger('pemicuHangat').timeBased().everyMinutes(5).create();
  return 'Pemicu hangat 5 menit aktif.';
}

/* ============================ BOOTSTRAP (1 PANGGILAN) ===================== */

/** Satu panggilan komposit: seluruh data awal sesuai peran → UI bisa dirender sekali & instan. */
function apiBootstrap(token, parts) {
  return run_(function () { return bootstrap_(token, parts); });
}
/** Isi bootstrap dipisah agar bisa dipakai juga oleh login (login + data awal dalam 1 panggilan). */
/** Sekali saja: tambah header kolom 'tahun' dan isi tahun aktif pada siswa & ujian lama. */
function ensureTahun_() {
  const props = PropertiesService.getScriptProperties();
  if (props.getProperty('SCHEMA_TAHUN') === '1') return;
  withLock_(function () {
    if (props.getProperty('SCHEMA_TAHUN') === '1') return;
    const ta = tahunAktif_();
    if (ta) {
      updateWhere_('Users', { role: 'siswa', tahun: '' }, { tahun: ta });
      updateWhere_('Ujian', { tahun: '' }, { tahun: ta });
      props.setProperty('SCHEMA_TAHUN', '1');
    }
  }, 30000);
}
/** Skema database dibuat oleh SETUP_SUPABASE.sql (bukan lagi oleh aplikasi) — fungsi ini dipertahankan agar alur lama tetap utuh. */
function ensureSchema_() { /* tidak ada yang perlu dilakukan */ }
function bootstrap_(token, parts) {
  return (function () {
    ensureSchema_();
    ensureTahun_();
    const u = auth_(token);
    const cfg = getConfig_();
    /* parts (opsional, hanya staf): muat sebagian data saja agar pembaruan real-time ringan. */
    const part = Array.isArray(parts) && u.role !== 'siswa' ? parts : null;
    const want = function (k) { return !part || part.indexOf(k) >= 0; };
    const out = { user: u, serverNow: Date.now(), partial: !!part };
    if (want('cfg')) out.cfg = cfgPub_(cfg);
    if (want('kelas')) out.kelas = readTable_('Kelas');
    if (want('mapel')) out.mapel = readTable_('MataPelajaran');
    if (u.role === 'siswa') {
      Object.assign(out, studentPack_(u));
      return out;
    }
    const users = want('users') ? readTable_('Users') : [];
    const gRules = u.role === 'guru' ? guruRules_(u.id) : null;
    const gFilter = gRules && gRules.length && !gRules.some(function (r) { return !r.k.length && !r.j.length; }) ? gRules : null;
    if (want('users')) { const jm = jurMap_(); out.users = users.filter(function (x) { return (u.role === 'admin' || x.role === 'siswa') && (!gFilter || x.role !== 'siswa' || gFilter.some(function (r) { return ruleCovers_(r, x.kelas, jm[x.id]); })); }).map(function (x) { return pubUser_(x, jm); }); }
    if (want('jurusan')) out.jurusan = jurusanList_();
    if (want('ujian')) { const gmap = geoMap_();
    const ujj = ujjurMap_();
    out.ujian = scopedUjian_(u).map(function (x) { const c = Object.assign({}, x); c.lokasi = gmap[x.id] || null; c.jurusan = ujj[x.id] || []; if (u.role === 'kepsek') c.token = ''; return c; }); }
    if (u.role === 'admin' || u.role === 'guru') {
      if (want('soal')) out.soal = scopedSoal_(u);
      if (want('riwayat')) out.riwayatImpor = readTable_('RiwayatImpor').slice(-50).reverse();
      if (want('guru')) { out.guruMapel = u.role === 'guru' ? guruMapelIds_(u.id) : []; out.guruAkses = u.role === 'guru' ? guruAkses_(u.id) : {}; out.guruJur = u.role === 'guru' ? guruJurAkses_(u.id) : {}; }
    } else if (!part) { out.soal = []; out.riwayatImpor = []; out.guruMapel = []; out.guruAkses = {}; out.guruJur = {}; }
    if (want('dashboard')) out.dashboard = dashboard_(u, cfg);
    return out;
  })();
}
function withBoot_(ses) { ses.boot = bootstrap_(ses.token); return ses; }

function studentPack_(u) {
  const cache = CacheService.getScriptCache();
  const hit = cache.get('sp_' + u.id);
  if (hit) return JSON.parse(hit);
  const sj = jurSiswa_(u.id), ujjm = ujjurMap_();
  const ujian = readTable_('Ujian').filter(function (x) { return (x.status === 'aktif' || x.status === 'ditutup') && splitCsv_(x.kelas).indexOf(u.kelas) >= 0 && jurOk_(ujjm[x.id], sj) && (!x.tahun || !u.tahun || x.tahun === u.tahun); });
  const gmap = geoMap_();
  const ujMap = {};
  ujian.forEach(function (x) { ujMap[x.id] = x; });
  /* Turbo: ambil hanya baris milik siswa ini (tanpa jawabanJson), bukan seluruh tabel peserta/hasil sekolah. */
  const peserta = readWhere_('Peserta_Ujian', { siswaId: u.id }, { cols: ['ujianId', 'siswaId', 'status', 'waktuMulai', 'pelanggaran'] }).filter(function (p) { return ujMap[p.ujianId]; })
    .map(function (p) { return { ujianId: p.ujianId, status: p.status, waktuMulai: p.waktuMulai, pelanggaran: Number(p.pelanggaran) || 0 }; });
  const hasil = readWhere_('Hasil', { siswaId: u.id }).filter(function (h) { return ujMap[h.ujianId]; })
    .map(function (h) { return hasilView_(ujMap[h.ujianId], h); });
  const pack = {
    ujian: ujian.map(function (x) {
      return { id: x.id, nama: x.nama, mapelId: x.mapelId, mulai: x.mulai, selesai: x.selesai, durasi: x.durasi, jumlahSoal: splitCsv_(x.soalIds).length, status: x.status, tampilNilai: x.tampilNilai, batasPelanggaran: x.batasPelanggaran, lokasiAktif: !!gmap[x.id], lokasiNama: gmap[x.id] ? gmap[x.id].nama : '', lokasiRadius: gmap[x.id] ? gmap[x.id].r : 0 };
    }),
    peserta: peserta, hasil: hasil
  };
  cache.put('sp_' + u.id, JSON.stringify(pack), 20);
  return pack;
}
function dropStudentCache_(siswaId) { CacheService.getScriptCache().remove('sp_' + siswaId); }
/** Cache paket siswa berumur 20 dtk; setelah jurusan/ujian berubah, bersihkan siswa yang terdampak. */
function dropAllStudentCaches_() {
  try { const ids = readTable_('Users').filter(function (x) { return x.role === 'siswa'; }).map(function (x) { return 'sp_' + x.id; }); if (ids.length) CacheService.getScriptCache().removeAll(ids.slice(0, 1000)); } catch (e) { /* abaikan */ }
}

function dashboard_(u, cfg) {
  const kkm = Number(cfg.KKM) || 75;
  const tz = Session.getScriptTimeZone();
  const now = Date.now();
  const users = readTable_('Users');
  const uj = scopedUjian_(u);
  const ujMap = {};
  uj.forEach(function (x) { ujMap[x.id] = x; });
  const hasil = readTable_('Hasil').filter(function (h) { return ujMap[h.ujianId]; });
  const userMap = {};
  users.forEach(function (x) { userMap[x.id] = x; });
  const aktifNow = uj.filter(function (x) { return x.status === 'aktif' && ms_(x.mulai) <= now && now < ms_(x.selesai); });
  let sum = 0;
  hasil.forEach(function (h) { sum += h.skor; });
  const lulus = hasil.filter(function (h) { return h.skor >= kkm; }).length;
  const labels = [], keys = [], cUjian = [], cPeserta = [];
  for (let i = 5; i >= 0; i--) {
    const d = new Date(now);
    d.setDate(1); d.setMonth(d.getMonth() - i);
    keys.push(Utilities.formatDate(d, tz, 'yyyy-MM'));
    labels.push(Utilities.formatDate(d, tz, 'MMM yy'));
    cUjian.push(0); cPeserta.push(0);
  }
  uj.forEach(function (x) {
    const k = keys.indexOf(Utilities.formatDate(new Date(ms_(x.mulai)), tz, 'yyyy-MM'));
    if (k >= 0) cUjian[k]++;
  });
  hasil.forEach(function (h) {
    const x = ujMap[h.ujianId];
    const k = keys.indexOf(Utilities.formatDate(new Date(ms_(x.mulai)), tz, 'yyyy-MM'));
    if (k >= 0) cPeserta[k]++;
  });
  const hariIni = uj.filter(function (x) {
    return x.status === 'aktif' && ms_(x.selesai) > now && ms_(x.mulai) < now + 86400000;
  }).sort(function (a, b) { return ms_(a.mulai) - ms_(b.mulai); }).slice(0, 6)
    .map(function (x) { return { id: x.id, nama: x.nama, kelas: x.kelas, mulai: x.mulai, selesai: x.selesai }; });
  const terbaru = hasil.slice().sort(function (a, b) { return ms_(b.waktuSelesai) - ms_(a.waktuSelesai); }).slice(0, 6)
    .map(function (h) {
      const s = userMap[h.siswaId];
      return { siswa: s ? s.nama : '(dihapus)', kelas: s ? s.kelas : '', ujian: ujMap[h.ujianId].nama, skor: h.skor, waktu: h.waktuSelesai, status: h.status };
    });
  return {
    siswa: users.filter(function (x) { return x.role === 'siswa' && x.status === 'aktif'; }).length,
    guru: users.filter(function (x) { return x.role === 'guru' && x.status === 'aktif'; }).length,
    soal: u.role === 'kepsek' ? readTable_('Soal').length : scopedSoal_(u).length,
    ujian: uj.length, ujianAktif: aktifNow.length, peserta: hasil.length,
    avg: hasil.length ? round2_(sum / hasil.length) : 0,
    lulusPct: hasil.length ? round2_(lulus / hasil.length * 100) : 0,
    chart: { labels: labels, ujian: cUjian, peserta: cPeserta }, hariIni: hariIni, terbaru: terbaru
  };
}

/* ======================== CRUD GENERIK + VALIDASI ========================= */

function apiSave(token, entity, rec) {
  return run_(function () {
    rec = rec || {};
    switch (entity) {
      case 'users':   return saveUser_(auth_(token, ['admin']), rec);
      case 'kelas':   return saveKelas_(auth_(token, ['admin']), rec);
      case 'jurusan': return saveJurusan_(auth_(token, ['admin']), rec);
      case 'mapel':   return saveMapel_(auth_(token, ['admin']), rec);
      case 'soal':    return saveSoal_(auth_(token, ['admin', 'guru']), rec);
      case 'ujian':   return saveUjian_(auth_(token, ['admin', 'guru']), rec);
      default: throw new Error('Entitas tidak dikenal.');
    }
  }, 'Data berhasil disimpan.');
}
function apiDelete(token, entity, ids) {
  return run_(function () {
    ids = (ids || []).map(cleanId_).filter(Boolean);
    if (!ids.length) throw new Error('Tidak ada data yang dipilih.');
    switch (entity) {
      case 'users':  return delUsers_(auth_(token, ['admin']), ids);
      case 'kelas':  return delKelas_(auth_(token, ['admin']), ids);
      case 'jurusan': return delJurusan_(auth_(token, ['admin']), ids);
      case 'mapel':  return delMapel_(auth_(token, ['admin']), ids);
      case 'soal':   return delSoal_(auth_(token, ['admin', 'guru']), ids);
      case 'ujian':  return delUjian_(auth_(token, ['admin', 'guru']), ids);
      default: throw new Error('Entitas tidak dikenal.');
    }
  }, 'Data berhasil dihapus.');
}

/* ---- Pengguna ---- */
function saveUser_(admin, rec) {
  const id = cleanId_(rec.id) || shortId_();
  const nama = str_(rec.nama, 80), nis = str_(rec.nis, 40), email = str_(rec.email, 100).toLowerCase();
  const role = String(rec.role || 'siswa');
  const status = rec.status === 'nonaktif' ? 'nonaktif' : 'aktif';
  const kelas = str_(rec.kelas, 40);
  const tahunRec = str_(rec.tahun, 9);
  const jurRec = role === 'siswa' ? str_(rec.jurusan, 60) : '';
  if (jurRec && jurusanNames_().indexOf(jurRec) < 0) throw new Error('Jurusan "' + jurRec + '" tidak ditemukan. Tambahkan dulu di menu Kelas, Mapel & Jurusan.');
  if (tahunRec && !/^\d{4}\/\d{4}$/.test(tahunRec)) throw new Error('Format tahun pelajaran tidak valid.');
  if (!nama) throw new Error('Nama wajib diisi.');
  if (!nis) throw new Error('NIS / Username wajib diisi.');
  if (ROLES.indexOf(role) < 0) throw new Error('Peran tidak valid.');
  if (email && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) throw new Error('Format email tidak valid.');
  if (role === 'siswa') {
    if (!kelas) throw new Error('Kelas wajib diisi untuk siswa.');
    if (!readTable_('Kelas').some(function (k) { return k.nama === kelas; })) throw new Error('Kelas "' + kelas + '" tidak ditemukan.');
  }
  return withLock_(function () {
    const users = readTable_('Users', true);
    const thn = role === 'siswa' ? (tahunRec || (users.filter(function (x) { return x.id === id; })[0] || {}).tahun || tahunAktif_()) : '';
    const sameYear = function (x) { return role !== 'siswa' || x.role !== 'siswa' || x.tahun === thn; };
    const dup = users.filter(function (x) { return x.id !== id && String(x.nis).toLowerCase() === nis.toLowerCase() && sameYear(x); })[0];
    if (dup) throw new Error('NIS / Username sudah dipakai oleh ' + dup.nama + (role === 'siswa' ? ' pada tahun pelajaran ini' : '') + '.');
    if (email) {
      const de = users.filter(function (x) { return x.id !== id && x.email && String(x.email).toLowerCase() === email && sameYear(x); })[0];
      if (de) throw new Error('Email sudah dipakai oleh ' + de.nama + '.');
    }
    const existing = users.filter(function (x) { return x.id === id; })[0];
    if (existing && existing.id === admin.id && (role !== 'admin' || status !== 'aktif')) throw new Error('Anda tidak dapat menurunkan peran atau menonaktifkan akun Anda sendiri.');
    const obj = existing ? Object.assign({}, existing) : { id: id, createdAt: nowIso_() };
    obj.nama = nama; obj.nis = nis; obj.email = email; obj.role = role; obj.status = status;
    obj.kelas = role === 'siswa' ? kelas : '';
    obj.tahun = thn;
    let generatedPin = null;
    const pin = String(rec.pin || '').trim();
    if (pin) {
      if (pin.length < 4) throw new Error('PIN minimal 4 karakter.');
      obj.pinSalt = newSalt_(); obj.pinHash = hashPin_(pin, obj.pinSalt);
    } else if (!existing) {
      generatedPin = randPin_();
      obj.pinSalt = newSalt_(); obj.pinHash = hashPin_(generatedPin, obj.pinSalt);
    }
    if (existing) updateById_('Users', id, obj); else appendRows_('Users', [obj]);
    invalidate_('Users');
    if (rec.jurusan !== undefined || role !== 'siswa') {
      const um = jurMap_(true);
      if ((um[id] || '') !== jurRec) { if (jurRec) um[id] = jurRec; else delete um[id]; cfgSetJson_('UJUR', um); }
    }
    dropStudentCache_(id);
    CacheService.getScriptCache().remove('usr_' + id);
    const out = pubUser_(obj, jurMap_(true));
    out.generatedPin = generatedPin;
    return out;
  });
}
function delUsers_(admin, ids) {
  if (ids.indexOf(admin.id) >= 0) throw new Error('Anda tidak dapat menghapus akun Anda sendiri.');
  const n = withLock_(function () {
    const r = deleteByIds_('Users', ids);
    const um = jurMap_(true); let ch = false;
    ids.forEach(function (i) { if (um[i] !== undefined) { delete um[i]; ch = true; } });
    if (ch) cfgSetJson_('UJUR', um);
    return r;
  });
  invalidate_('Users');
  ids.forEach(function (i) { CacheService.getScriptCache().remove('usr_' + i); });
  return { removed: n };
}

/* ---- Kelas ---- */
function saveKelas_(admin, rec) {
  const id = cleanId_(rec.id) || shortId_();
  const nama = str_(rec.nama, 40), wali = str_(rec.waliKelas, 80);
  if (!nama) throw new Error('Nama kelas wajib diisi.');
  if (nama.indexOf(',') >= 0) throw new Error('Nama kelas tidak boleh mengandung koma.');
  return withLock_(function () {
    const list = readTable_('Kelas', true);
    if (list.some(function (k) { return k.id !== id && k.nama.toLowerCase() === nama.toLowerCase(); })) throw new Error('Nama kelas sudah ada.');
    const old = list.filter(function (k) { return k.id === id; })[0];
    const obj = { id: id, nama: nama, waliKelas: wali };
    if (old) {
      updateById_('Kelas', id, obj);
      if (old.nama !== nama) renameKelasRefs_(old.nama, nama);
    } else appendRows_('Kelas', [obj]);
    invalidate_('Kelas');
    return obj;
  });
}
/** Ganti nama kelas → perbarui referensi di Users & Ujian (batch per kolom). */
function renameKelasRefs_(oldName, newName) {
  updateWhere_('Users', { kelas: oldName }, { kelas: newName });
  readTable_('Ujian', true).forEach(function (x) {
    const list = splitCsv_(x.kelas);
    if (list.indexOf(oldName) < 0) return;
    updateById_('Ujian', x.id, { kelas: list.map(function (k) { return k === oldName ? newName : k; }).join(',') });
  });
  invalidate_('Users', 'Ujian');
}
function delKelas_(admin, ids) {
  const list = readTable_('Kelas').filter(function (k) { return ids.indexOf(k.id) >= 0; });
  const names = list.map(function (k) { return k.nama; });
  const usedU = readTable_('Users').filter(function (x) { return names.indexOf(x.kelas) >= 0; });
  if (usedU.length) throw new Error('Kelas masih dipakai oleh ' + usedU.length + ' siswa. Pindahkan siswa terlebih dahulu.');
  const usedJ = readTable_('Ujian').filter(function (x) { return splitCsv_(x.kelas).some(function (k) { return names.indexOf(k) >= 0; }); });
  if (usedJ.length) throw new Error('Kelas masih dipakai pada ujian "' + usedJ[0].nama + '".');
  return { removed: withLock_(function () { return deleteByIds_('Kelas', ids); }) };
}

/* ---- Mata pelajaran ---- */
function saveMapel_(admin, rec) {
  const id = cleanId_(rec.id) || shortId_();
  const nama = str_(rec.nama, 80);
  if (!nama) throw new Error('Nama mata pelajaran wajib diisi.');
  const guruSet = {};
  readTable_('Users').forEach(function (x) { if (x.role === 'guru') guruSet[x.id] = 1; });
  const guruIds = (Array.isArray(rec.guruIds) ? rec.guruIds : splitCsv_(rec.guruIds)).filter(function (g) { return guruSet[g]; });
  return withLock_(function () {
    const list = readTable_('MataPelajaran', true);
    if (list.some(function (m) { return m.id !== id && m.nama.toLowerCase() === nama.toLowerCase(); })) throw new Error('Mata pelajaran sudah ada.');
    const kelasAll = readTable_('Kelas').map(function (k) { return k.nama; });
    let gkIn = rec.guruKelas; if (typeof gkIn === 'string') { try { gkIn = JSON.parse(gkIn); } catch (e) { gkIn = {}; } }
    const gk = {};
    const jurAll = jurusanNames_();
    const uniq = function (arr, ok) { return (Array.isArray(arr) ? arr : []).filter(function (k, i, a) { return ok.indexOf(k) >= 0 && a.indexOf(k) === i; }); };
    guruIds.forEach(function (g) {
      const raw = gkIn ? gkIn[g] : null; const r = gRule_(raw);
      const f = uniq(r.k, kelasAll), j = uniq(r.j, jurAll);
      if (j.length) gk[g] = { k: f, j: j }; else if (f.length) gk[g] = f;
    });
    const obj = { id: id, nama: nama, guruIds: guruIds.join(','), guruKelas: JSON.stringify(gk) };
    if (list.some(function (m) { return m.id === id; })) updateById_('MataPelajaran', id, obj); else appendRows_('MataPelajaran', [obj]);
    invalidate_('MataPelajaran');
    return obj;
  });
}
function delMapel_(admin, ids) {
  if (readTable_('Soal').some(function (s) { return ids.indexOf(s.mapelId) >= 0; })) throw new Error('Mata pelajaran masih memiliki soal di bank soal.');
  if (readTable_('Ujian').some(function (x) { return ids.indexOf(x.mapelId) >= 0; })) throw new Error('Mata pelajaran masih dipakai pada ujian.');
  return { removed: withLock_(function () { return deleteByIds_('MataPelajaran', ids); }) };
}

/* ---- Bank soal ---- */
function normSoal_(u, rec, id) {
  const mapelId = cleanId_(rec.mapelId);
  if (!mapelId || !readTable_('MataPelajaran').some(function (m) { return m.id === mapelId; })) throw new Error('Pilih mata pelajaran yang valid.');
  if (!canAccessMapel_(u, mapelId)) throw new Error('Anda belum ditugaskan pada mata pelajaran ini. Hubungi administrator.');
  const jenis = rec.jenis === 'ESAI' ? 'ESAI' : 'PG';
  const teks = str_(rec.teks, 20000);
  const gambar = str_(rec.gambar, 500);
  if (!teks && !gambar) throw new Error('Isi soal wajib diisi (teks atau gambar).');
  if (gambar && !/^https:\/\//i.test(gambar)) throw new Error('URL gambar harus diawali https://');
  const allow = guruKelas_(u, mapelId);
  const kn = {}; readTable_('Kelas').forEach(function (k) { kn[k.nama] = 1; });
  let kelasSoal = (Array.isArray(rec.kelas) ? rec.kelas : splitCsv_(rec.kelas)).map(function (x) { return str_(x, 40); }).filter(function (x, i, a) { return x && kn[x] && a.indexOf(x) === i; });
  if (allow) kelasSoal = kelasSoal.filter(function (k) { return allow.indexOf(k) >= 0; });
  if (allow && !kelasSoal.length) throw new Error('Pilih kelas yang Anda ajar pada mata pelajaran ini: ' + allow.join(', ') + '.');
  const bobot = Number(rec.bobot);
  const obj = { id: id, kelas: kelasSoal.join(','), mapelId: mapelId, jenis: jenis, kategori: str_(rec.kategori, 60), teks: teks, gambar: gambar, bobot: bobot > 0 && bobot <= 100 ? bobot : 1 };
  ['A', 'B', 'C', 'D', 'E'].forEach(function (L) { obj['opsi' + L] = jenis === 'PG' ? str_(rec['opsi' + L], 3000) : ''; });
  if (jenis === 'PG') {
    const filled = ['A', 'B', 'C', 'D', 'E'].filter(function (L) { return obj['opsi' + L]; });
    if (filled.length < 2) throw new Error('Soal pilihan ganda minimal memiliki 2 opsi jawaban.');
    const kunci = String(rec.kunci || '').toUpperCase();
    if (filled.indexOf(kunci) < 0) throw new Error('Kunci jawaban harus salah satu opsi yang terisi.');
    obj.kunci = kunci;
  } else obj.kunci = str_(rec.kunci, 4000); // esai: pedoman penilaian
  return obj;
}
function saveSoal_(u, rec) {
  const id = cleanId_(rec.id) || shortId_();
  const obj = normSoal_(u, rec, id);
  let oldImgs = null;
  return withLock_(function () {
    const existing = readTable_('Soal', true).filter(function (s) { return s.id === id; })[0];
    if (existing) {
      if (u.role === 'guru' && existing.createdBy !== u.id) throw new Error('Soal ini milik guru lain. Setiap guru hanya dapat mengelola bank soalnya sendiri.');
      obj.createdBy = existing.createdBy; obj.createdAt = existing.createdAt; obj.updatedAt = nowIso_();
      updateById_('Soal', id, obj);
      oldImgs = imgIds_(existing);
    } else {
      obj.createdBy = u.id; obj.createdAt = nowIso_(); obj.updatedAt = obj.createdAt;
      appendRows_('Soal', [obj]);
    }
    invalidate_('Soal');
    dropPkgForSoal_([id]);
    if (oldImgs) { const nw = imgIds_(obj), gone = {}; Object.keys(oldImgs).forEach(function (k) { if (!nw[k]) gone[k] = 1; }); trashImages_(gone, []); }
    return obj;
  });
}
/**
 * Pasang / lepas wacana pada beberapa soal sekaligus (satu panggilan).
 * wac: teks wacana; setIds: soal yang memakai wacana ini; unsetIds: soal yang dilepas dari wacana (jadi soal biasa).
 * Teks pertanyaan masing-masing soal tidak berubah.
 */
function apiWacanaSoal(token, wac, setIds, unsetIds) {
  return run_(function () {
    const u = auth_(token, ['admin', 'guru']);
    const MARK = '[[PERTANYAAN]]';
    wac = String(wac || '').replace(/\r\n/g, '\n').trim();
    if (wac.length > 12000) throw new Error('Teks wacana terlalu panjang (maks. 12.000 karakter).');
    if (wac.indexOf(MARK) >= 0) throw new Error('Teks wacana tidak boleh memuat ' + MARK + '.');
    const set = (Array.isArray(setIds) ? setIds : []).map(cleanId_).filter(Boolean).slice(0, 300);
    const unset = (Array.isArray(unsetIds) ? unsetIds : []).map(cleanId_).filter(function (x) { return x && set.indexOf(x) < 0; }).slice(0, 300);
    if (set.length && !wac) throw new Error('Teks wacana wajib diisi.');
    const q = function (t) { t = String(t || ''); const i = t.indexOf(MARK); return i < 0 ? t.trim() : t.slice(i + MARK.length).trim(); };
    return withLock_(function () {
      const bank = {}; readTable_('Soal', true).forEach(function (s) { bank[s.id] = s; });
      const all = set.concat(unset).filter(function (id) { return bank[id]; });
      all.forEach(function (id) {   // periksa hak akses dulu, sebelum ada yang diubah
        const s = bank[id];
        if (u.role === 'guru' && s.createdBy !== u.id) throw new Error('Sebagian soal milik guru lain dan tidak dapat diubah.');
        if (!canAccessMapel_(u, s.mapelId)) throw new Error('Anda belum ditugaskan pada mata pelajaran soal ini.');
      });
      const changed = [], now = nowIso_();
      all.forEach(function (id) {
        const s = bank[id], qq = q(s.teks), teks = set.indexOf(id) >= 0 ? wac + '\n\n' + MARK + '\n\n' + qq : qq;
        if (teks === String(s.teks || '')) return;
        if (teks.length > 20000) throw new Error('Soal ' + id + ': gabungan wacana dan pertanyaan terlalu panjang.');
        updateById_('Soal', id, { teks: teks, updatedAt: now });
        changed.push({ id: id, teks: teks, updatedAt: now });
      });
      if (changed.length) { invalidate_('Soal'); dropPkgForSoal_(changed.map(function (c) { return c.id; })); }
      return { changed: changed };
    });
  }, 'Wacana diperbarui.');
}
function delSoal_(u, ids) {
  const soal = readTable_('Soal').filter(function (s) { return ids.indexOf(s.id) >= 0; });
  if (u.role === 'guru') soal.forEach(function (s) { if (s.createdBy !== u.id) throw new Error('Sebagian soal di luar wewenang Anda.'); });
  const idSet = {};
  ids.forEach(function (i) { idSet[i] = 1; });
  const ujian = readTable_('Ujian');
  ujian.forEach(function (x) {
    if (x.status !== 'draft' && splitCsv_(x.soalIds).some(function (i) { return idSet[i]; })) throw new Error('Sebagian soal dipakai pada ujian "' + x.nama + '". Lepaskan dari ujian terlebih dahulu.');
  });
  return withLock_(function () {
    ujian.forEach(function (x) { // lepaskan dari ujian draft
      const cur = splitCsv_(x.soalIds);
      const next = cur.filter(function (i) { return !idSet[i]; });
      if (next.length !== cur.length) updateById_('Ujian', x.id, { soalIds: next.join(',') });
    });
    const n = deleteByIds_('Soal', ids);
    invalidate_('Soal', 'Ujian');
    dropPkgForSoal_(ids);
    const imgs = {}; soal.forEach(function (x) { Object.assign(imgs, imgIds_(x)); });
    const dihapus = trashImages_(imgs, ids);
    return { removed: n, gambarDihapus: dihapus };
  });
}
function dropPkgForSoal_(soalIds) {
  const set = {};
  soalIds.forEach(function (i) { set[i] = 1; });
  readTable_('Ujian').forEach(function (x) { if (splitCsv_(x.soalIds).some(function (i) { return set[i]; })) cacheDelBig_('pkg_' + x.id); });
}

/* ---- Ujian ---- */
function hasPeserta_(ujianId) {
  return countRows_('Peserta_Ujian', { ujianId: ujianId }) > 0;
}
/* ====================== LOKASI UJIAN (geofence per ujian) ======================
   Disimpan di DUA tempat agar pemeriksaan selalu andal:
   1) Script Properties  (kunci GEO_<ujianId>) → sumber utama, dibaca langsung tanpa cache/database;
   2) AppConfig (kunci GEO_<ujianId>)          → cadangan & data lama (ujian yang dibuat sebelum pembaruan ini).
   Nilai: JSON {on,lat,lng,r,nama}. Skema database Supabase TIDAK berubah. */
/** Terima nilai JSON berupa teks ATAU objek (kolom jsonb Supabase bisa mengembalikan objek). */
function jparse_(v) {
  if (v === null || v === undefined || v === '') return null;
  if (typeof v === 'object') return v;
  try { return JSON.parse(String(v)); } catch (e) { return undefined; } // undefined = rusak
}
function geoNorm_(o) {
  if (!o || !o.on) return null;
  const lat = Number(o.lat), lng = Number(o.lng);
  if (!isFinite(lat) || !isFinite(lng)) return { on: true, rusak: true, lat: 0, lng: 0, r: 0, nama: String(o.nama || '') };
  return { on: true, lat: lat, lng: lng, r: Number(o.r) || 100, nama: String(o.nama || '') };
}
function geoMap_() {
  const m = {}, seen = {};
  let props = {};
  try { props = PropertiesService.getScriptProperties().getProperties(); } catch (e) { props = {}; }
  Object.keys(props).forEach(function (k) {
    if (k.indexOf('GEO_') !== 0) return;
    seen[k.slice(4)] = 1;
    const g = geoNorm_(jparse_(props[k]));
    if (g && !g.rusak) m[k.slice(4)] = g;
  });
  readTable_('AppConfig').forEach(function (r) {
    const k = String(r.key || '').trim();
    if (k.indexOf('GEO_') !== 0 || seen[k.slice(4)]) return;
    const g = geoNorm_(jparse_(r.value));
    if (g && !g.rusak) m[k.slice(4)] = g;
  });
  return m;
}
function geoGet_(ujianId) { return geoMap_()[ujianId] || null; }
/** Konfigurasi lokasi TERBARU satu ujian (tanpa cache). Gagal-tertutup: data rusak = ujian tetap dibatasi. */
function geoConf_(ujianId) {
  const key = 'GEO_' + ujianId;
  let raw = null;
  try { raw = PropertiesService.getScriptProperties().getProperty(key); } catch (e) { raw = null; }
  if (raw === null) {
    const rows = readTable_('AppConfig', true).filter(function (r) { return String(r.key).trim() === key; });
    if (!rows.length) return null;
    raw = rows[0].value;
  }
  const o = jparse_(raw);
  if (o === undefined) return { on: true, rusak: true, lat: 0, lng: 0, r: 0, nama: '' };
  return geoNorm_(o);
}
function geoSave_(ujianId, g) {
  if (g === undefined) return;
  let val;
  if (g && g.on) {
    const lat = Number(g.lat), lng = Number(g.lng), r = Math.round(Number(g.r));
    if (g.lat === '' || g.lng === '' || g.lat === null || g.lng === null || !isFinite(lat) || lat < -90 || lat > 90 || !isFinite(lng) || lng < -180 || lng > 180) throw new Error('Koordinat lokasi ujian tidak valid. Gunakan tombol "Gunakan lokasi saya sekarang" atau isi lintang/bujur dengan benar.');
    if (!(r >= 20 && r <= 5000)) throw new Error('Radius lokasi harus 20–5000 meter.');
    val = JSON.stringify({ on: true, lat: lat, lng: lng, r: r, nama: str_(g.nama, 80) });
  } else val = JSON.stringify({ on: false });
  const key = 'GEO_' + ujianId;
  PropertiesService.getScriptProperties().setProperty(key, val);
  const rows = readTable_('AppConfig', true).filter(function (x) { return String(x.key).trim() === key; });
  if (rows.length) rows.forEach(function (x) { updateById_('AppConfig', x.id, { value: val }); });
  else if (g && g.on) appendRows_('AppConfig', [{ id: shortId_(), key: key, value: val }]);
  invalidate_('AppConfig');
}
function geoDel_(ujianId) { try { PropertiesService.getScriptProperties().deleteProperty('GEO_' + ujianId); } catch (e) { /* abaikan */ } }
function distM_(a1, o1, a2, o2) {
  const R = 6371000, rad = Math.PI / 180, dA = (a2 - a1) * rad, dO = (o2 - o1) * rad;
  const h = Math.sin(dA / 2) * Math.sin(dA / 2) + Math.cos(a1 * rad) * Math.cos(a2 * rad) * Math.sin(dO / 2) * Math.sin(dO / 2);
  return 2 * R * Math.asin(Math.min(1, Math.sqrt(h)));
}
const GEO_MAX_ACC_ = 200; // akurasi GPS terburuk yang masih diterima (meter)
const fmtJarak_ = function (d) { return d >= 1000 ? (Math.round(d / 100) / 10) + ' km' : Math.round(d) + ' m'; };
/** Nilai posisi siswa terhadap lokasi ujian, TANPA melempar galat. */
function geoEval_(g, lokasi) {
  if (!g) return { aktif: false, ok: true };
  const out = { aktif: true, ok: false, nama: g.nama || '', radius: g.r, jarak: null, akurasi: null, alasan: '', pesan: '' };
  if (g.rusak) { out.alasan = 'rusak'; out.pesan = 'Pengaturan lokasi ujian ini tidak valid. Hubungi guru/pengawas untuk memperbaikinya.'; return out; }
  const lat = lokasi ? Number(lokasi.lat) : NaN, lng = lokasi ? Number(lokasi.lng) : NaN, acc = lokasi ? Math.max(0, Number(lokasi.acc) || 0) : 0;
  if (!lokasi || lokasi.lat === null || lokasi.lat === '' || lokasi.lng === null || lokasi.lng === '' || !isFinite(lat) || !isFinite(lng) || Math.abs(lat) > 90 || Math.abs(lng) > 180) {
    out.alasan = 'perlu'; out.pesan = 'Ujian ini dibatasi lokasi. Izinkan akses lokasi (GPS) pada browser agar posisi Anda dapat diperiksa.'; return out;
  }
  out.akurasi = Math.round(acc);
  const d = distM_(lat, lng, g.lat, g.lng);
  out.jarak = Math.round(d);
  if (acc > GEO_MAX_ACC_) { out.alasan = 'akurasi'; out.pesan = 'Akurasi lokasi perangkat terlalu rendah (±' + Math.round(acc) + ' m, maks. ' + GEO_MAX_ACC_ + ' m). Aktifkan GPS / mode lokasi akurasi tinggi, berdirilah dekat jendela atau di ruang terbuka, lalu periksa lagi.'; return out; }
  if (d - Math.min(acc, 25) > g.r) {
    out.alasan = 'jauh';
    out.pesan = 'Anda berada di luar lokasi ujian' + (g.nama ? ' (' + g.nama + ')' : '') + ': jarak Anda sekitar ' + fmtJarak_(d) + ', sedangkan batasnya ' + g.r + ' m. Ujian tidak dapat dikerjakan dari lokasi ini. Datanglah ke lokasi ujian yang ditentukan guru.';
    return out;
  }
  out.ok = true; out.pesan = 'Lokasi terverifikasi: Anda berada ' + fmtJarak_(d) + ' dari titik ujian (batas ' + g.r + ' m).';
  return out;
}
/** Lempar galat bila siswa tidak boleh mengerjakan dari posisinya. Galat diawali "GEO:" → kode GEO di klien. */
function geoCheck_(uj, lokasi) {
  const r = geoEval_(geoConf_(uj.id), lokasi);
  if (r.ok) return r;
  if (r.alasan === 'perlu') throw new Error('GEO_REQUIRED');
  throw new Error('GEO:' + r.pesan);
}
/** EDITOR: tampilkan pengaturan lokasi tiap ujian aktif di Execution log (untuk memastikan pembatasan benar-benar tersimpan).
 *  Opsional: isi lat/lng sebuah titik uji untuk melihat apakah posisi itu akan diterima atau ditolak. */
function cekLokasiUjian(latUji, lngUji) {
  let props = {}; try { props = PropertiesService.getScriptProperties().getProperties(); } catch (e) { props = {}; }
  const cfgRows = readTable_('AppConfig', true);
  const lines = [];
  readTable_('Ujian', true).filter(function (u) { return u.status !== 'draft'; }).forEach(function (u) {
    const key = 'GEO_' + u.id, row = cfgRows.filter(function (r) { return String(r.key).trim() === key; })[0];
    const g = geoConf_(u.id);
    let s = '• ' + u.nama + ' [' + u.id + ', ' + u.status + ']\n   Script Properties: ' + (props[key] || '(kosong)') + '\n   AppConfig: ' + (row ? row.value : '(kosong)') +
      '\n   → ' + (!g ? 'TIDAK dibatasi lokasi' : g.rusak ? 'DATA RUSAK (ujian ditolak untuk semua siswa)' : 'DIBATASI: ' + g.lat + ', ' + g.lng + ' radius ' + g.r + ' m' + (g.nama ? ' (' + g.nama + ')' : ''));
    if (g && latUji !== undefined) { const r = geoEval_(g, { lat: latUji, lng: lngUji, acc: 10 }); s += '\n   Titik uji ' + latUji + ', ' + lngUji + ': ' + (r.ok ? 'DITERIMA' : 'DITOLAK') + ' — ' + r.pesan; }
    lines.push(s);
  });
  Logger.log(lines.length ? lines.join('\n\n') : 'Tidak ada ujian aktif/ditutup.');
}
/** Siswa: periksa posisi sebelum memulai/melanjutkan ujian (dipakai untuk pemberitahuan di layar). */
function apiCekLokasi(token, ujianId, lokasi) {
  return run_(function () {
    const u = auth_(token, ['siswa']);
    const uj = findUjian_(cleanId_(ujianId));
    if (splitCsv_(uj.kelas).indexOf(u.kelas) < 0) throw new Error('Ujian ini tidak ditujukan untuk kelas Anda.');
    return geoEval_(geoConf_(uj.id), lokasi);
  });
}

function saveUjian_(u, rec) {
  const id = cleanId_(rec.id) || shortId_();
  const nama = str_(rec.nama, 120);
  const mapelId = cleanId_(rec.mapelId);
  if (!nama) throw new Error('Nama ujian wajib diisi.');
  if (!mapelId || !readTable_('MataPelajaran').some(function (m) { return m.id === mapelId; })) throw new Error('Pilih mata pelajaran yang valid.');
  if (!canAccessMapel_(u, mapelId)) throw new Error('Anda belum ditugaskan pada mata pelajaran ini.');
  const kelasAll = readTable_('Kelas').map(function (k) { return k.nama; });
  let kelas = (Array.isArray(rec.kelas) ? rec.kelas : splitCsv_(rec.kelas)).filter(function (k) { return kelasAll.indexOf(k) >= 0; });
  const allowK = guruKelas_(u, mapelId);
  if (allowK) { const bad = kelas.filter(function (k) { return allowK.indexOf(k) < 0; }); if (bad.length) throw new Error('Anda tidak mengajar kelas ' + bad.join(', ') + ' pada mata pelajaran ini.'); }
  const jurAll = jurusanNames_();
  let jurusan = (Array.isArray(rec.jurusan) ? rec.jurusan : splitCsv_(rec.jurusan)).filter(function (j, i, a) { return jurAll.indexOf(j) >= 0 && a.indexOf(j) === i; });
  const allowJ = guruJur_(u, mapelId);
  if (allowJ) { const badJ = jurusan.filter(function (j) { return allowJ.indexOf(j) < 0; }); if (badJ.length) throw new Error('Anda tidak mengajar jurusan ' + badJ.join(', ') + ' pada mata pelajaran ini.'); if (!jurusan.length) jurusan = allowJ.slice(); }
  const mulai = ms_(rec.mulai), selesai = ms_(rec.selesai);
  const durasi = Math.round(Number(rec.durasi));
  const batas = Math.round(Number(rec.batasPelanggaran));
  const status = ['draft', 'aktif', 'ditutup'].indexOf(rec.status) >= 0 ? rec.status : 'draft';
  const soalIds = (Array.isArray(rec.soalIds) ? rec.soalIds : splitCsv_(rec.soalIds)).map(cleanId_).filter(Boolean);
  if (!kelas.length) throw new Error('Pilih minimal satu kelas tujuan.');
  if (!mulai || !selesai) throw new Error('Waktu mulai dan selesai wajib diisi.');
  if (selesai <= mulai) throw new Error('Waktu selesai harus setelah waktu mulai.');
  if (!(durasi >= 1 && durasi <= 600)) throw new Error('Durasi harus 1–600 menit.');
  if (status === 'aktif' && !soalIds.length) throw new Error('Pilih minimal satu soal sebelum menerbitkan ujian.');
  const bank = {};
  readTable_('Soal').forEach(function (s) { bank[s.id] = s; });
  soalIds.forEach(function (sid) {
    const s = bank[sid];
    if (!s) throw new Error('Ada soal yang sudah tidak tersedia. Muat ulang halaman.');
    if (u.role === 'guru' && s.createdBy !== u.id) throw new Error('Ada soal di luar wewenang Anda (bukan bank soal Anda).');
  });
  return withLock_(function () {
    const existing = readTable_('Ujian', true).filter(function (x) { return x.id === id; })[0];
    const obj = {
      id: id, nama: nama, mapelId: mapelId, kelas: kelas.join(','), mulai: new Date(mulai).toISOString(), selesai: new Date(selesai).toISOString(),
      durasi: durasi, token: existing ? existing.token : genToken_(), soalIds: soalIds.join(','),
      acakSoal: !!rec.acakSoal, acakOpsi: !!rec.acakOpsi, batasPelanggaran: batas >= 0 && batas <= 20 ? batas : 3,
      tampilNilai: !!rec.tampilNilai, status: status, createdBy: existing ? existing.createdBy : u.id, createdAt: existing ? existing.createdAt : nowIso_(),
      tahun: existing && existing.tahun ? existing.tahun : (/^\d{4}\/\d{4}$/.test(String(rec.tahun || '')) ? String(rec.tahun) : tahunAktif_())
    };
    if (existing) {
      if (u.role === 'guru' && existing.createdBy !== u.id) throw new Error('Hanya pembuat ujian atau admin yang dapat mengubah ujian ini.');
      if (hasPeserta_(id)) { // ujian sudah dikerjakan: soal lama tidak boleh dilepas; penambahan soal diperbolehkan
        const had = splitCsv_(existing.soalIds), nxt = soalIds;
        const hilang = had.filter(function (i) { return nxt.indexOf(i) < 0; });
        if (hilang.length) throw new Error('Ujian ini sudah dikerjakan siswa, sehingga ' + hilang.length + ' soal yang sudah ada tidak dapat dilepas. Anda hanya dapat menambah soal (berlaku untuk siswa yang mulai setelah ini).');
        obj.acakSoal = existing.acakSoal; obj.acakOpsi = existing.acakOpsi; obj.kelas = existing.kelas;
        jurusan = ujjurMap_(true)[id] || [];
      }
      updateById_('Ujian', id, obj);
    } else appendRows_('Ujian', [obj]);
    invalidate_('Ujian');
    cacheDelBig_('pkg_' + id);
    geoSave_(id, rec.lokasi);
    { const jm = ujjurMap_(true), cur = jm[id] || []; if (cur.join('|') !== jurusan.join('|')) { if (jurusan.length) jm[id] = jurusan; else delete jm[id]; cfgSetJson_('UJJUR', jm); } }
    obj.jurusan = jurusan;
    dropAllStudentCaches_();
    const gm = geoGet_(id);
    obj.lokasi = gm ? { on: true, lat: gm.lat, lng: gm.lng, r: gm.r, nama: gm.nama } : null;
    return obj;
  });
}
function delUjian_(u, ids) {
  const list = readTable_('Ujian').filter(function (x) { return ids.indexOf(x.id) >= 0; });
  list.forEach(function (x) { if (u.role === 'guru' && x.createdBy !== u.id) throw new Error('Hanya pembuat ujian atau admin yang dapat menghapus ujian ini.'); });
  const idSet = {};
  ids.forEach(function (i) { idSet[i] = 1; });
  return withLock_(function () {
    ['Peserta_Ujian', 'Jawaban', 'Hasil', 'Log_Pelanggaran'].forEach(function (t) { deleteWhere_(t, { ujianId: idSet }); });
    const geoRows = readTable_('AppConfig', true).filter(function (x) { return ids.some(function (i) { return String(x.key).trim() === 'GEO_' + i; }); });
    if (geoRows.length) { deleteByIds_('AppConfig', geoRows.map(function (x) { return x.id; })); invalidate_('AppConfig'); }
    ids.forEach(geoDel_);
    const n = deleteByIds_('Ujian', ids);
    { const jm = ujjurMap_(true); let ch = false; ids.forEach(function (i) { if (jm[i] !== undefined) { delete jm[i]; ch = true; } }); if (ch) cfgSetJson_('UJJUR', jm); }
    ids.forEach(function (i) { cacheDelBig_('pkg_' + i); });
    invalidate_('Ujian', 'Hasil');
    return { removed: n };
  }, 40000);
}
function apiGenerateToken(token, ujianId) {
  return run_(function () {
    const u = auth_(token, ['admin', 'guru']);
    const uj = scopedUjianById_(u, cleanId_(ujianId));
    const t = genToken_();
    withLock_(function () { updateById_('Ujian', uj.id, { token: t }); });
    return { token: t };
  }, 'Token baru dibuat.');
}

/* ============================ UPLOAD & IMPOR ============================== */

function apiUploadGambar(token, base64, fileName, mime) {
  return run_(function () {
    auth_(token, ['admin', 'guru']);
    mime = String(mime || '');
    if (!/^image\/(png|jpe?g|gif|webp)$/.test(mime)) throw new Error('Hanya gambar PNG, JPG, GIF, atau WEBP yang diizinkan.');
    const data = String(base64 || '').split(',').pop();
    if (data.length > 4200000) throw new Error('Ukuran gambar terlalu besar (maks. ±3 MB).');
    const bytes = Utilities.base64Decode(data);
    const safe = str_(fileName, 60).replace(/[^\w.\-]+/g, '_') || 'gambar';
    const props = PropertiesService.getScriptProperties();
    const fid = props.getProperty('IMG_FOLDER_ID') || IMG_FOLDER_DEFAULT;
    let folder; try { folder = DriveApp.getFolderById(fid); } catch (e) { folder = null; }
    if (!folder) folder = DriveApp.getRootFolder();
    const file = folder.createFile(Utilities.newBlob(bytes, mime, Date.now() + '_' + safe));
    file.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW);
    return { fileId: file.getId(), url: 'https://drive.google.com/thumbnail?id=' + file.getId() + '&sz=w1200' };
  }, 'Gambar berhasil diunggah.');
}

/** Folder Drive gambar soal/opsi. Dapat diganti lewat Script Property IMG_FOLDER_ID. */
const IMG_FOLDER_DEFAULT = '1x_FVm0_zGw72quzWLpqv4yj17PeeX3Qe';

/** Kumpulkan ID file Drive dari seluruh kolom gambar/teks/opsi sebuah soal. */
function imgIds_(s) {
  const out = {};
  if (!s) return out;
  [s.gambar, s.teks, s.kunci, s.opsiA, s.opsiB, s.opsiC, s.opsiD, s.opsiE].forEach(function (t) {
    const re = /drive\.google\.com\/(?:thumbnail\?id=|uc\?(?:export=view&(?:amp;)?)?id=|file\/d\/)([\w-]{8,})/g;
    let m; const str = String(t || '');
    while ((m = re.exec(str))) out[m[1]] = 1;
  });
  return out;
}
/** Buang file gambar (ke Tempat Sampah Drive) yang tidak lagi dipakai soal mana pun. Hanya file unggahan aplikasi ini. */
function trashImages_(ids, deletedSoalIds) {
  const list = Object.keys(ids || {});
  if (!list.length) return 0;
  const used = {};
  readTable_('Soal', true).forEach(function (x) { if (deletedSoalIds && deletedSoalIds.indexOf(x.id) >= 0) return; Object.assign(used, imgIds_(x)); });
  let n = 0;
  list.forEach(function (fid) {
    if (used[fid]) return;
    try {
      const f = DriveApp.getFileById(fid);
      if (!f) return;
      if (!/^\d{13}_/.test(String(f.getName()))) return; // hanya berkas unggahan aplikasi (awalan stempel waktu)
      f.setTrashed(true); n++;
    } catch (e) { /* berkas sudah hilang / tanpa akses: abaikan */ }
  });
  return n;
}

/** ID folder Drive tujuan logo. Dapat diganti lewat Script Property LOGO_FOLDER_ID. */
const LOGO_FOLDER_DEFAULT = '1G0m5nvJBc9OSIkuiVIy-F7bpiBtmj3sN';

/** Unggah logo (admin) ke folder Drive logo, bagikan via tautan, lalu simpan ke LOGO_URL. */
function apiUploadLogo(token, base64, fileName, mime) {
  return run_(function () {
    auth_(token, ['admin']);
    mime = String(mime || '');
    if (!/^image\/(png|jpe?g|gif|webp)$/.test(mime)) throw new Error('Logo harus berupa gambar PNG, JPG, GIF, atau WEBP.');
    const data = String(base64 || '').split(',').pop();
    if (data.length > 2800000) throw new Error('Ukuran logo terlalu besar (maks. ±2 MB).');
    const bytes = Utilities.base64Decode(data);
    const safe = str_(fileName, 60).replace(/[^\w.\-]+/g, '_') || 'logo';
    const fid = PropertiesService.getScriptProperties().getProperty('LOGO_FOLDER_ID') || LOGO_FOLDER_DEFAULT;
    let folder;
    try { folder = DriveApp.getFolderById(fid); folder.getName(); }
    catch (e) {
      // folder tidak bisa diakses: pakai/buat folder "CBT Online - Logo" di Drive pemilik script
      try { const it = DriveApp.getFoldersByName('CBT Online - Logo'); folder = it.hasNext() ? it.next() : DriveApp.createFolder('CBT Online - Logo'); }
      catch (e2) { throw new Error('Folder logo di Drive tidak dapat diakses (' + String(e2 && e2.message || e2).slice(0, 120) + '). Jalankan fungsi cekFolderLogo() di editor Apps Script untuk memberi izin Drive.'); }
    }
    const file = folder.createFile(Utilities.newBlob(bytes, mime, 'logo_' + Date.now() + '_' + safe));
    file.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW);
    const url = 'https://drive.google.com/thumbnail?id=' + file.getId() + '&sz=w512';
    withLock_(function () {
      const rows = readTable_('AppConfig', true), ex = rows.filter(function (r) { return r.key === 'LOGO_URL'; })[0];
      if (ex) updateById_('AppConfig', ex.id, { value: url }); else appendRows_('AppConfig', [{ id: shortId_(), key: 'LOGO_URL', value: url }]);
      invalidate_('AppConfig');
    });
    return { fileId: file.getId(), url: url };
  }, 'Logo berhasil diunggah.');
}

/** Jalankan dari editor Apps Script (sekali) untuk memberi izin Drive dan memeriksa folder logo. */
function cekFolderLogo() {
  const fid = PropertiesService.getScriptProperties().getProperty('LOGO_FOLDER_ID') || LOGO_FOLDER_DEFAULT;
  try { const f = DriveApp.getFolderById(fid); Logger.log('OK: folder "' + f.getName() + '" dapat diakses (' + fid + ').'); }
  catch (e) { Logger.log('GAGAL membuka folder ' + fid + ': ' + e.message + '. Pastikan folder dimiliki/dibagikan (Editor) ke akun yang men-deploy script ini. Sementara, logo akan disimpan di folder "CBT Online - Logo".'); }
}

function apiImporSoal(token, rows) {
  return run_(function () {
    const u = auth_(token, ['admin', 'guru']);
    rows = Array.isArray(rows) ? rows.slice(0, 500) : [];
    const mapelByName = {};
    readTable_('MataPelajaran').forEach(function (m) { mapelByName[m.nama.toLowerCase()] = m; });
    const ok = [], errors = [];
    rows.forEach(function (r, i) {
      const no = Number(r._no) || i + 1;
      try {
        const m = mapelByName[String(r.mapel || '').trim().toLowerCase()];
        if (!m) throw new Error('mata pelajaran "' + str_(r.mapel, 40) + '" tidak ditemukan');
        const jenis = String(r.jenis || 'PG').toUpperCase().indexOf('ES') === 0 ? 'ESAI' : 'PG';
        const obj = normSoal_(u, { mapelId: m.id, jenis: jenis, kategori: r.kategori, teks: r.teks, gambar: r.gambar, bobot: r.bobot,
          opsiA: r.A, opsiB: r.B, opsiC: r.C, opsiD: r.D, opsiE: r.E, kunci: r.kunci, kelas: String(r.kelas || '').trim() ? r.kelas : (guruKelas_(u, m.id) || []).join(',') }, shortId_());
        obj.createdBy = u.id; obj.createdAt = nowIso_(); obj.updatedAt = obj.createdAt;
        ok.push(obj);
      } catch (e) { errors.push({ no: no, msg: e.message }); }
    });
    if (ok.length) withLock_(function () { appendRows_('Soal', ok); invalidate_('Soal'); }, 30000);
    return { ok: ok.length, gagal: errors.length, errors: errors.slice(0, 50) };
  });
}
function apiImporUsers(token, rows, tahunImpor) {
  return run_(function () {
    const admin = auth_(token, ['admin']);
    rows = Array.isArray(rows) ? rows.slice(0, 400) : [];
    const kelasSet = {};
    readTable_('Kelas').forEach(function (k) { kelasSet[k.nama] = 1; });
    const jurNames = jurusanNames_();
    return withLock_(function () {
      const users = readTable_('Users', true);
      const jurNew = {};
      const thn = /^\d{4}\/\d{4}$/.test(String(tahunImpor || '')) ? String(tahunImpor) : tahunAktif_();
      const nisSet = {}, emailSet = {};
      users.forEach(function (x) { if (x.role === 'siswa' && x.tahun !== thn) return; nisSet[String(x.nis).toLowerCase()] = 1; if (x.email) emailSet[String(x.email).toLowerCase()] = 1; });
      const ok = [], errors = [], akun = [];
      rows.forEach(function (r, i) {
        const no = Number(r._no) || i + 1;
        try {
          const nama = str_(r.nama, 80), nis = str_(r.nis, 40), email = str_(r.email, 100).toLowerCase();
          const role = ROLES.indexOf(String(r.role || 'siswa').toLowerCase()) >= 0 ? String(r.role || 'siswa').toLowerCase() : 'siswa';
          const kelas = str_(r.kelas, 40);
          const jur = role === 'siswa' ? str_(r.jurusan, 60) : '';
          if (jur && jurNames.indexOf(jur) < 0) throw new Error('jurusan "' + jur + '" tidak ditemukan');
          if (!nama) throw new Error('nama kosong');
          if (!nis) throw new Error('NIS/Username kosong');
          if (nisSet[nis.toLowerCase()]) throw new Error('NIS/Username "' + nis + '" sudah ada');
          if (email && (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email) || emailSet[email])) throw new Error('email tidak valid / sudah dipakai');
          if (role === 'siswa' && !kelasSet[kelas]) throw new Error('kelas "' + kelas + '" tidak ditemukan');
          const pin = String(r.pin || '').trim() || randPin_();
          const salt = newSalt_();
          const nid = shortId_(); if (jur) jurNew[nid] = jur;
          ok.push({ id: nid, nama: nama, nis: nis, email: email, pinHash: hashPin_(pin, salt), pinSalt: salt, role: role, kelas: role === 'siswa' ? kelas : '', status: 'aktif', createdAt: nowIso_(), tahun: role === 'siswa' ? thn : '' });
          nisSet[nis.toLowerCase()] = 1; if (email) emailSet[email] = 1;
          akun.push({ nama: nama, nis: nis, kelas: role === 'siswa' ? kelas : '', role: role, pin: pin });
        } catch (e) { errors.push({ no: no, msg: e.message }); }
      });
      if (ok.length) appendRows_('Users', ok);
      if (Object.keys(jurNew).length) { const um = jurMap_(true); Object.keys(jurNew).forEach(function (k) { um[k] = jurNew[k]; }); cfgSetJson_('UJUR', um); }
      invalidate_('Users');
      return { ok: ok.length, gagal: errors.length, errors: errors.slice(0, 50), akun: akun };
    }, 40000);
  });
}
/** Salin siswa ke tahun pelajaran baru (naik kelas). mapKelas: {"X-1":"XI-1"}; nilai kosong = tidak dibawa (lulus/keluar). */
function apiSalinSiswa(token, dariTahun, keTahun, mapKelas) {
  return run_(function () {
    auth_(token, ['admin']);
    const re = /^\d{4}\/\d{4}$/;
    dariTahun = String(dariTahun || ''); keTahun = String(keTahun || '');
    if (!re.test(dariTahun) || !re.test(keTahun)) throw new Error('Tahun pelajaran tidak valid.');
    if (dariTahun === keTahun) throw new Error('Tahun asal dan tujuan tidak boleh sama.');
    mapKelas = mapKelas || {};
    const kelasSet = {};
    readTable_('Kelas').forEach(function (k) { kelasSet[k.nama] = 1; });
    return withLock_(function () {
      const users = readTable_('Users', true), ada = {};
      users.forEach(function (x) { if (x.role === 'siswa' && x.tahun === keTahun) ada[String(x.nis).toLowerCase()] = 1; });
      const baru = []; let lewat = 0, tanpaKelas = 0;
      const umOld = jurMap_(true), umNew = {};
      users.forEach(function (x) {
        if (x.role !== 'siswa' || x.tahun !== dariTahun || x.status !== 'aktif') return;
        const kb = mapKelas[x.kelas];
        if (!kb) { tanpaKelas++; return; }
        if (!kelasSet[kb]) throw new Error('Kelas tujuan "' + kb + '" tidak ditemukan.');
        if (ada[String(x.nis).toLowerCase()]) { lewat++; return; }
        const nid = shortId_(); if (umOld[x.id]) umNew[nid] = umOld[x.id];
        baru.push({ id: nid, nama: x.nama, nis: x.nis, email: x.email, pinHash: x.pinHash, pinSalt: x.pinSalt, role: 'siswa', kelas: kb, status: 'aktif', createdAt: nowIso_(), tahun: keTahun });
      });
      if (baru.length) appendRows_('Users', baru);
      if (Object.keys(umNew).length) { Object.keys(umNew).forEach(function (k) { umOld[k] = umNew[k]; }); cfgSetJson_('UJUR', umOld); }
      invalidate_('Users');
      return { dibuat: baru.length, dilewati: lewat, tanpaKelas: tanpaKelas };
    }, 40000);
  }, 'Siswa berhasil disalin.');
}
function apiCatatImpor(token, tipe, namaFile, jumlah, gagal) {
  return run_(function () {
    const u = auth_(token, ['admin', 'guru']);
    const rec = { id: shortId_(), tipe: str_(tipe, 20), namaFile: str_(namaFile, 120), oleh: u.nama, jumlah: Number(jumlah) || 0, gagal: Number(gagal) || 0, waktu: nowIso_() };
    withLock_(function () { appendRows_('RiwayatImpor', [rec]); });
    return rec;
  });
}
function apiSaveConfig(token, kv) {
  return run_(function () {
    auth_(token, ['admin']);
    const allowed = { APP_NAME: 120, SCHOOL_NAME: 120, LOGO_URL: 500, KKM: 5, DEFAULT_BATAS: 3, TAHUN_AJARAN: 20, TAHUN_LIST: 400 };
    kv = kv || {};
    if (kv.TAHUN_AJARAN !== undefined && kv.TAHUN_AJARAN !== '' && !/^\d{4}\/\d{4}$/.test(String(kv.TAHUN_AJARAN).trim())) throw new Error('Format tahun pelajaran harus 2026/2027.');
    if (kv.TAHUN_AJARAN && kv.TAHUN_LIST !== undefined) { const l = String(kv.TAHUN_LIST).split(',').map(function (x) { return x.trim(); }); if (l.indexOf(String(kv.TAHUN_AJARAN).trim()) < 0) kv.TAHUN_LIST = l.concat([String(kv.TAHUN_AJARAN).trim()]).filter(String).join(','); }
    if (kv.LOGO_URL && !/^https:\/\//i.test(kv.LOGO_URL)) throw new Error('URL logo harus diawali https://');
    return withLock_(function () {
      const rows = readTable_('AppConfig', true);
      Object.keys(allowed).forEach(function (k) {
        if (kv[k] === undefined) return;
        const val = str_(kv[k], allowed[k]);
        const ex = rows.filter(function (r) { return String(r.key).trim() === k; });
        // Perbarui SEMUA baris berkunci sama (jika ada duplikat) agar pembacaan selalu konsisten.
        if (ex.length) ex.forEach(function (r) { updateById_('AppConfig', r.id, { value: val }); }); else appendRows_('AppConfig', [{ id: shortId_(), key: k, value: val }]);
      });
      invalidate_('AppConfig');
      const d = getConfigFresh_();
      return cfgPub_(d);
    });
  }, 'Pengaturan disimpan.');
}

/* ====================== PELAKSANAAN UJIAN (SISWA) ========================= */

/** Paket soal ujian di-cache (publik tanpa kunci + kunci terpisah, hanya di server). */
function pkgSoal_(uj) {
  const c = cacheGetBig_('pkg_' + uj.id);
  if (c) return c;
  const bank = {};
  readTable_('Soal').forEach(function (s) { bank[s.id] = s; });
  const pub = {}, key = {};
  splitCsv_(uj.soalIds).forEach(function (id) {
    const s = bank[id];
    if (!s) return;
    const opsi = {};
    ['A', 'B', 'C', 'D', 'E'].forEach(function (L) { if (s['opsi' + L]) opsi[L] = s['opsi' + L]; });
    pub[id] = { id: id, jenis: s.jenis, teks: s.teks, gambar: s.gambar, bobot: s.bobot || 1, opsi: opsi };
    key[id] = [s.jenis, s.kunci, s.bobot || 1];
  });
  const out = { pub: pub, key: key };
  cachePutBig_('pkg_' + uj.id, out, 21600);
  return out;
}

function normPeserta_(rec) {
  let opsiMap = {};
  try { opsiMap = JSON.parse(rec.urutanOpsi || '{}'); } catch (e) { opsiMap = {}; }
  return { id: rec.id, ujianId: rec.ujianId, siswaId: rec.siswaId, status: rec.status, mulai: ms_(rec.waktuMulai), bonus: Number(rec.bonusMenit) || 0,
    pelanggaran: Number(rec.pelanggaran) || 0, order: splitCsv_(rec.urutanSoal), opsiMap: opsiMap };
}
function deadline_(uj, ps) {
  return Math.min(ps.mulai + (Number(uj.durasi) + ps.bonus) * 60000, ms_(uj.selesai) + ps.bonus * 60000);
}
function pmKey_(ujianId, siswaId) { return 'pm_' + ujianId + '_' + siswaId; }
function putPeserta_(ps) { CacheService.getScriptCache().put(pmKey_(ps.ujianId, ps.siswaId), JSON.stringify(ps), APP.ANS_TTL); }
function readPeserta_(ujianId) {
  return readWhere_('Peserta_Ujian', ujianId ? { ujianId: ujianId } : null);
}
function getPeserta_(ujianId, siswaId) {
  const raw = CacheService.getScriptCache().get(pmKey_(ujianId, siswaId));
  if (raw) return JSON.parse(raw);
  const rec = readWhere_('Peserta_Ujian', { ujianId: ujianId, siswaId: siswaId })[0];
  if (!rec) return null;
  const ps = normPeserta_(rec);
  putPeserta_(ps);
  return ps;
}
/** Ubah sebagian kolom baris peserta (satu permintaan ke database). */
function patchPeserta_(ps, patch) {
  try { updateById_('Peserta_Ujian', ps.id, patch); } catch (e) { if (String(e.message).indexOf('tidak ditemukan') >= 0) return; throw e; }
  putPeserta_(ps);
}
function ansKey_(ujianId, siswaId) { return 'ans_' + ujianId + '_' + siswaId; }
function loadAnswers_(ps) {
  const raw = CacheService.getScriptCache().get(ansKey_(ps.ujianId, ps.siswaId));
  if (raw) { try { return JSON.parse(raw).a || {}; } catch (e) { /* lanjut ke database */ } }
  const r = readWhere_('Peserta_Ujian', { id: ps.id }, { cols: ['jawabanJson'] })[0];
  if (!r) return {};
  try { return JSON.parse(r.jawabanJson || '{}'); } catch (e) { return {}; }
}
function sanitizeAnswers_(answers, ps) {
  const out = {};
  if (!answers || typeof answers !== 'object') return out;
  ps.order.forEach(function (sid) {
    const a = answers[sid];
    if (!a || typeof a !== 'object') return;
    let val = String(a.a === undefined || a.a === null ? '' : a.a);
    const opsi = ps.opsiMap[sid];
    if (opsi !== undefined) { val = val.toUpperCase().slice(0, 1); if (val && opsi.indexOf(val) < 0) val = ''; }
    else val = val.slice(0, APP.ESAI_MAX);
    if (val === '' && !a.r) return;
    out[sid] = { a: val, r: a.r ? 1 : 0, t: Number(a.t) || Date.now() };
  });
  return out;
}
function mergeAnswers_(base, incoming) {
  const out = Object.assign({}, base);
  Object.keys(incoming).forEach(function (k) { if (!out[k] || (incoming[k].t || 0) >= (out[k].t || 0)) out[k] = incoming[k]; });
  return out;
}
function putAnswers_(ps, ans) {
  CacheService.getScriptCache().put(ansKey_(ps.ujianId, ps.siswaId), JSON.stringify({ a: ans, la: Date.now() }), APP.ANS_TTL);
}

function createPeserta_(uj, u) {
  const pub = pkgSoal_(uj).pub;
  let ids = splitCsv_(uj.soalIds).filter(function (id) { return pub[id]; });
  if (!ids.length) throw new Error('Ujian ini belum memiliki soal.');
  ids = grupWacana_(ids, pub, !!uj.acakSoal);
  const opsiMap = {};
  ids.forEach(function (id) {
    if (pub[id].jenis !== 'PG') return;
    let ks = Object.keys(pub[id].opsi);
    if (uj.acakOpsi) ks = shuffle_(ks);
    opsiMap[id] = ks.join('');
  });
  return withLock_(function () {
    const raw = CacheService.getScriptCache().get(pmKey_(uj.id, u.id));
    if (raw) return JSON.parse(raw); // klik ganda: sudah dibuat oleh permintaan pertama
    const rec = { id: shortId_(), ujianId: uj.id, siswaId: u.id, tokenTerpakai: 'ya', waktuMulai: nowIso_(), urutanSoal: ids.join(','), urutanOpsi: JSON.stringify(opsiMap),
      pelanggaran: 0, status: 'berlangsung', waktuSelesai: '', bonusMenit: 0, jawabanJson: '', lastActive: nowIso_() };
    appendRows_('Peserta_Ujian', [rec]);
    const ps = normPeserta_(rec);
    putPeserta_(ps);
    return ps;
  }, 30000);
}
function paketUjian_(uj, ps, answers) {
  const pub = pkgSoal_(uj).pub;
  const soal = [];
  ps.order.forEach(function (sid, i) {
    const p = pub[sid];
    if (!p) return;
    const keys = ps.opsiMap[sid] !== undefined ? ps.opsiMap[sid].split('') : Object.keys(p.opsi);
    soal.push({ id: sid, no: soal.length + 1, jenis: p.jenis, teks: p.teks, gambar: p.gambar, bobot: p.bobot,
      opsi: keys.filter(function (k) { return p.opsi[k]; }).map(function (k) { return { k: k, t: p.opsi[k] }; }) });
  });
  const mapel = readTable_('MataPelajaran').filter(function (m) { return m.id === uj.mapelId; })[0];
  return {
    pesertaId: ps.id, status: ps.status, serverNow: Date.now(), deadline: deadline_(uj, ps), pelanggaran: ps.pelanggaran, answers: answers || {},
    ujian: { id: uj.id, nama: uj.nama, mapel: mapel ? mapel.nama : '', durasi: uj.durasi, batas: uj.batasPelanggaran, tampilNilai: uj.tampilNilai },
    soal: soal
  };
}
function apiMulaiUjian(token, ujianId, kode, lokasi) {
  return run_(function () {
    const u = auth_(token, ['siswa']);
    const uj = findUjian_(cleanId_(ujianId));
    if (uj.status !== 'aktif') throw new Error('Ujian belum dibuka atau sudah ditutup oleh guru.');
    if (splitCsv_(uj.kelas).indexOf(u.kelas) < 0) throw new Error('Ujian ini tidak ditujukan untuk kelas Anda.');
    if (!jurOk_(ujjurMap_()[uj.id], jurSiswa_(u.id))) throw new Error('Ujian ini tidak ditujukan untuk jurusan Anda.');
    const now = Date.now();
    let ps = getPeserta_(uj.id, u.id);
    if (ps && ps.status === 'selesai') throw new Error('Anda sudah menyelesaikan ujian ini.');
    if (!ps) {
      if (now < ms_(uj.mulai)) throw new Error('Ujian belum dimulai. Silakan tunggu waktu mulai.');
      if (now >= ms_(uj.selesai)) throw new Error('Waktu ujian sudah berakhir.');
      if (String(kode || '').trim().toUpperCase() !== String(uj.token).toUpperCase()) throw new Error('Token ujian salah. Periksa kembali token dari pengawas.');
      geoCheck_(uj, lokasi);
      ps = createPeserta_(uj, u);
      dropStudentCache_(u.id);
    }
    if (ps.status === 'berlangsung' && now > deadline_(uj, ps) + APP.GRACE_MS) {
      const h = finalize_(uj, ps, loadAnswers_(ps), 'selesai');
      return { selesai: true, hasil: hasilView_(uj, h) };
    }
    geoCheck_(uj, lokasi); // lanjut/muat ulang ujian pun wajib berada di lokasi
    return paketUjian_(uj, ps, ps.status === 'terkunci' ? {} : loadAnswers_(ps));
  });
}
function apiStatusPeserta(token, ujianId) {
  return run_(function () {
    const u = auth_(token, ['siswa']);
    const ps = getPeserta_(cleanId_(ujianId), u.id);
    return { status: ps ? ps.status : 'belum', pelanggaran: ps ? ps.pelanggaran : 0, serverNow: Date.now() };
  });
}
/** Simpan jawaban (cepat: hanya cache). checkpoint=true → salin juga ke Sheets sebagai cadangan. */
function apiSimpanJawaban(token, ujianId, answers, checkpoint) {
  return run_(function () {
    const u = auth_(token, ['siswa']);
    const uid = cleanId_(ujianId);
    const ps = getPeserta_(uid, u.id);
    if (!ps) throw new Error('Sesi ujian tidak ditemukan.');
    if (ps.status === 'terkunci') return { locked: true };
    if (ps.status === 'selesai') return { done: true };
    const uj = findUjian_(uid);
    const dl = deadline_(uj, ps);
    const now = Date.now();
    if (now > dl + APP.GRACE_MS) return { expired: true, serverNow: now, deadline: dl };
    const clean = sanitizeAnswers_(answers, ps);
    putAnswers_(ps, clean);
    if (checkpoint) patchPeserta_(ps, { jawabanJson: JSON.stringify(clean), lastActive: nowIso_() });
    return { ok: true, serverNow: now, deadline: dl };
  });
}
function apiCatatPelanggaran(token, ujianId, jenis, detail) {
  return run_(function () {
    const u = auth_(token, ['siswa']);
    const uid = cleanId_(ujianId);
    const ps = getPeserta_(uid, u.id);
    if (!ps) throw new Error('Sesi ujian tidak ditemukan.');
    if (ps.status !== 'berlangsung') return { count: ps.pelanggaran, batas: 0, locked: ps.status === 'terkunci' };
    const uj = findUjian_(uid);
    ps.pelanggaran += 1;
    const locked = uj.batasPelanggaran > 0 && ps.pelanggaran >= uj.batasPelanggaran;
    if (locked) ps.status = 'terkunci';
    putPeserta_(ps);
    withLock_(function () {
      appendRows_('Log_Pelanggaran', [{ id: shortId_(), ujianId: uid, siswaId: u.id, jenis: str_(jenis, 60), detail: str_(detail, 200), waktu: nowIso_() }]);
    }, 15000);
    const patch = { pelanggaran: ps.pelanggaran, status: ps.status };
    if (locked) patch.jawabanJson = JSON.stringify(loadAnswers_(ps));
    patchPeserta_(ps, patch);
    if (locked) dropStudentCache_(u.id);
    return { count: ps.pelanggaran, batas: uj.batasPelanggaran, locked: locked };
  });
}
function apiSelesaiUjian(token, ujianId, answers) {
  return run_(function () {
    const u = auth_(token, ['siswa']);
    const uid = cleanId_(ujianId);
    const uj = findUjian_(uid);
    const ps = getPeserta_(uid, u.id);
    if (!ps) throw new Error('Sesi ujian tidak ditemukan.');
    if (ps.status === 'terkunci') return { locked: true };
    let h;
    if (ps.status === 'selesai') {
      h = readWhere_('Hasil', { ujianId: uid, siswaId: u.id })[0];
    } else {
      h = finalize_(uj, ps, mergeAnswers_(loadAnswers_(ps), sanitizeAnswers_(answers, ps)), 'selesai');
    }
    dropStudentCache_(u.id);
    return { hasil: hasilView_(uj, h) };
  });
}

/** Menilai & menyimpan hasil. Idempoten: panggilan ganda tidak menulis dua kali. */
function finalize_(uj, ps, answers, statusHasil) {
  const key = pkgSoal_(uj).key;
  let poinPG = 0, poinMaks = 0, benar = 0, salah = 0, kosong = 0, esaiPending = 0;
  const esai = {}, jawab = [];
  const t = nowIso_();
  ps.order.forEach(function (sid) {
    const k = key[sid];
    if (!k) return;
    const bobot = Number(k[2]) || 1;
    poinMaks += bobot;
    const a = answers && answers[sid];
    const val = a && a.a !== undefined && a.a !== null ? String(a.a) : '';
    if (val === '') { kosong++; return; }
    jawab.push({ id: shortId_(), ujianId: uj.id, siswaId: ps.siswaId, soalId: sid, jawaban: val, ragu: a.r ? true : false, waktu: t });
    if (k[0] === 'ESAI') { esai[sid] = val.slice(0, APP.ESAI_MAX); esaiPending++; }
    else if (val === k[1]) { benar++; poinPG += bobot; } else salah++;
  });
  const dl = deadline_(uj, ps);
  const hasil = {
    id: shortId_(), ujianId: uj.id, siswaId: ps.siswaId, skor: poinMaks ? round2_(poinPG / poinMaks * 100) : 0, poinPG: poinPG, poinEsai: 0, poinMaks: poinMaks,
    benar: benar, salah: salah, kosong: kosong, esaiPending: esaiPending, esaiJson: JSON.stringify(esai), nilaiEsaiJson: '{}',
    durasiDetik: Math.max(0, Math.round((Math.min(Date.now(), dl) - ps.mulai) / 1000)), pelanggaran: ps.pelanggaran, status: statusHasil, waktuSelesai: t
  };
  const cache = CacheService.getScriptCache();
  /* Idempoten & aman diulang: bila hasil sudah ada (mis. klik ganda/ulang setelah timeout) tidak ditulis dua kali,
     dan status peserta SELALU dipastikan 'selesai'. Penanda dicatat setelah berhasil, bukan sebelumnya. */
  const existing = withLock_(function () {
    const ex = readWhere_('Hasil', { ujianId: uj.id, siswaId: ps.siswaId })[0];
    if (ex) return ex;
    appendRows_('Jawaban', jawab);
    appendRows_('Hasil', [hasil]);
    return null;
  }, 45000);
  const final = existing || hasil;
  ps.status = 'selesai';
  patchPeserta_(ps, { status: 'selesai', waktuSelesai: t, jawabanJson: '', lastActive: t });
  cache.remove(ansKey_(uj.id, ps.siswaId));
  dropStudentCache_(ps.siswaId);
  return final;
}
function hasilView_(uj, h) {
  let nEsai = 0;
  try { nEsai = Object.keys(JSON.parse(h.esaiJson || '{}')).length; } catch (e) { nEsai = 0; }
  const o = { ujianId: uj.id, nama: uj.nama, status: h.status, waktuSelesai: h.waktuSelesai, durasiDetik: h.durasiDetik, pelanggaran: h.pelanggaran,
    esaiPending: h.esaiPending, hidden: !uj.tampilNilai, jumlahSoal: h.benar + h.salah + h.kosong + nEsai };
  if (uj.tampilNilai) { o.skor = h.skor; o.benar = h.benar; o.salah = h.salah; o.kosong = h.kosong; }
  return o;
}

/** Kumpulkan otomatis peserta yang waktunya habis (dipanggil trigger 5 menit & saat monitoring). */
function sweepExpired_(ujianId) {
  const now = Date.now();
  const ujMap = {};
  (ujianId ? readTable_('Ujian').filter(function (x) { return x.id === ujianId; }) : readTable_('Ujian')).forEach(function (x) { ujMap[x.id] = x; });
  let n = 0;
  readPeserta_(ujianId).filter(function (p) { return p.status === 'berlangsung' || p.status === 'terkunci'; }).forEach(function (p) {
    const uj = ujMap[p.ujianId];
    if (!uj) return;
    const ps = normPeserta_(p);
    if (uj.status === 'ditutup' || now > deadline_(uj, ps) + APP.GRACE_MS) {
      try { finalize_(uj, ps, loadAnswers_(ps), p.status === 'terkunci' ? 'terkunci' : 'selesai'); n++; } catch (e) { Logger.log('sweep gagal: ' + e); }
    }
  });
  return n;
}
function sweepAllExpired() { return sweepExpired_(null); }

/* ======================= PEMANTAUAN & KONTROL (GURU) ====================== */

/* ====================== MONITORING LIVE (cuplikan layar ujian) ======================
   Cuplikan halaman ujian dikirim siswa berkala, HANYA disimpan di cache sementara (kedaluwarsa otomatis),
   tidak pernah ditulis ke Supabase/Sheets/Drive. */
const SNAP_MAX_ = 95000, SNAP_TTL_ = 90;
function snapKey_(ujianId, siswaId) { return 'snap_' + ujianId + '_' + siswaId; }
function apiSnap(token, ujianId, img) {
  return run_(function () {
    const u = auth_(token, ['siswa']);
    const uid = cleanId_(ujianId);
    const ps = getPeserta_(uid, u.id);
    if (!ps || ps.status !== 'berlangsung') return { ok: false };
    img = String(img || '');
    if (img.indexOf('data:image/jpeg;base64,') !== 0 || img.length > SNAP_MAX_) return { ok: false };
    CacheService.getScriptCache().put(snapKey_(uid, u.id), JSON.stringify({ i: img, t: Date.now() }), SNAP_TTL_);
    return { ok: true };
  });
}
/** known: {siswaId: waktuCuplikanYangSudahDimiliki}; gambar hanya dikirim bila lebih baru (hemat data). */
function apiLive(token, ujianId, known) {
  return run_(function () {
    const u = auth_(token, ['admin', 'guru', 'kepsek']);
    const uj = scopedUjianById_(u, cleanId_(ujianId));
    const kelasList = splitCsv_(uj.kelas);
    const jT = ujjurMap_()[uj.id] || [], jmS = jurMap_();
    const siswa = (kelasList.length ? readWhere_('Users', { role: 'siswa', status: 'aktif', kelas: kelasList }) : []).filter(function (x) { return jurOk_(jT, jmS[x.id]); });
    const pMap = {};
    readPeserta_(uj.id).forEach(function (p) { pMap[p.siswaId] = p; });
    const cache = CacheService.getScriptCache();
    const live = siswa.filter(function (s) { const p = pMap[s.id]; return p && p.status !== 'selesai'; });
    const got = {};
    for (let i = 0; i < live.length; i += 90) {
      const part = cache.getAll(live.slice(i, i + 90).map(function (s) { return snapKey_(uj.id, s.id); }));
      Object.keys(part).forEach(function (k) { got[k] = part[k]; });
    }
    known = known && typeof known === 'object' ? known : {};
    const rows = live.map(function (s) {
      const p = pMap[s.id];
      const r = { siswaId: s.id, nama: s.nama, nis: s.nis, kelas: s.kelas, status: p.status, pelanggaran: p.pelanggaran, t: 0 };
      const raw = got[snapKey_(uj.id, s.id)];
      if (raw) { try { const o = JSON.parse(raw); r.t = o.t; if (Number(known[s.id]) !== o.t) r.img = o.i; } catch (e) { /* abaikan */ } }
      return r;
    });
    return { ujian: { id: uj.id, nama: uj.nama, status: uj.status }, rows: rows, serverNow: Date.now() };
  });
}

function apiMonitor(token, ujianId) {
  return run_(function () {
    const u = auth_(token, ['admin', 'guru', 'kepsek']);
    const uj = scopedUjianById_(u, cleanId_(ujianId));
    sweepExpired_(uj.id);
    const kelasList = splitCsv_(uj.kelas);
    const sw = { role: 'siswa', status: 'aktif' };
    if (kelasList.length) sw.kelas = kelasList;
    const jT = ujjurMap_()[uj.id] || [], jmS = jurMap_();
    const siswa = (kelasList.length ? readWhere_('Users', sw) : []).filter(function (x) { return jurOk_(jT, jmS[x.id]); });
    const pRows = readPeserta_(uj.id);
    const pMap = {};
    pRows.forEach(function (p) { pMap[p.siswaId] = p; });
    const cache = CacheService.getScriptCache();
    const keys = pRows.filter(function (p) { return p.status !== 'selesai'; }).map(function (p) { return ansKey_(uj.id, p.siswaId); });
    const got = keys.length ? cache.getAll(keys) : {};
    const hMap = {};
    readWhere_('Hasil', { ujianId: uj.id }).forEach(function (h) { hMap[h.siswaId] = h; });
    const total = splitCsv_(uj.soalIds).length;
    const rows = siswa.map(function (s) {
      const p = pMap[s.id];
      const r = { siswaId: s.id, nama: s.nama, nis: s.nis, kelas: s.kelas, status: 'belum', answered: 0, total: total, pelanggaran: 0, mulai: '', lastActive: '', skor: null };
      if (!p) return r;
      r.status = p.status; r.pelanggaran = p.pelanggaran; r.mulai = p.waktuMulai; r.lastActive = p.lastActive;
      const h = hMap[s.id];
      if (p.status === 'selesai') {
        r.total = h ? h.benar + h.salah + h.kosong + Object.keys(safeJson_(h.esaiJson)).length : total;
        r.answered = h ? r.total - h.kosong : 0;
        if (h) { r.skor = h.skor; r.hasilStatus = h.status; r.esaiPending = h.esaiPending; }
        return r;
      }
      let a = got[ansKey_(uj.id, s.id)];
      if (a) { try { a = JSON.parse(a); r.answered = Object.keys(a.a || {}).filter(function (k) { return a.a[k].a !== ''; }).length; r.lastActive = new Date(a.la).toISOString(); } catch (e) { /* abaikan */ } }
      else r.answered = Object.keys(safeJson_(p.jawabanJson)).length;
      return r;
    });
    const nameMap = {};
    siswa.forEach(function (s) { nameMap[s.id] = s; });
    const logs = readWhere_('Log_Pelanggaran', { ujianId: uj.id }, { order: 'desc', limit: 40 })
      .map(function (l) { const s = nameMap[l.siswaId]; return { siswa: s ? s.nama : '(siswa)', kelas: s ? s.kelas : '', jenis: l.jenis, detail: l.detail, waktu: l.waktu }; });
    return {
      serverNow: Date.now(), ujian: { id: uj.id, nama: uj.nama, mulai: uj.mulai, selesai: uj.selesai, durasi: uj.durasi, status: uj.status, batas: uj.batasPelanggaran, token: u.role === 'kepsek' ? '' : uj.token, kelas: uj.kelas },
      rows: rows, logs: logs
    };
  });
}
function safeJson_(s) { try { return JSON.parse(s || '{}') || {}; } catch (e) { return {}; } }

function apiPesertaAksi(token, ujianId, siswaId, aksi) {
  return run_(function () {
    const u = auth_(token, ['admin', 'guru']);
    const uj = scopedUjianById_(u, cleanId_(ujianId));
    const sid = cleanId_(siswaId);
    const p = readPeserta_(uj.id).filter(function (x) { return x.siswaId === sid; })[0];
    if (!p) throw new Error('Siswa belum memulai ujian.');
    const ps = normPeserta_(p);
    const cache = CacheService.getScriptCache();
    if (aksi === 'buka') {
      if (p.status !== 'terkunci') throw new Error('Ujian siswa ini tidak sedang terkunci.');
      ps.status = 'berlangsung'; ps.pelanggaran = 0;
      patchPeserta_(ps, { status: 'berlangsung', pelanggaran: 0 });
      let ans = {};
      try { ans = JSON.parse(p.jawabanJson || '{}'); } catch (e) { ans = {}; }
      putAnswers_(ps, ans);
      dropStudentCache_(sid);
      return { status: 'berlangsung' };
    }
    if (aksi === 'tambahWaktu') {
      if (p.status === 'selesai') throw new Error('Siswa sudah selesai.');
      ps.bonus += 10;
      patchPeserta_(ps, { bonusMenit: ps.bonus });
      return { bonus: ps.bonus };
    }
    if (aksi === 'akhiri') {
      if (p.status === 'selesai') return { status: 'selesai' }; // sudah selesai: anggap berhasil (aman diulang)
      const h = finalize_(uj, ps, loadAnswers_(ps), p.status === 'terkunci' ? 'terkunci' : 'selesai');
      invalidate_('Hasil');
      return { status: 'selesai', skor: h && h.skor !== undefined ? h.skor : null };
    }
    if (aksi === 'reset') {
      withLock_(function () {
        deleteWhere_('Peserta_Ujian', { ujianId: uj.id, siswaId: sid });
        deleteWhere_('Jawaban', { ujianId: uj.id, siswaId: sid });
        deleteWhere_('Hasil', { ujianId: uj.id, siswaId: sid });
      }, 40000);
      cache.removeAll([pmKey_(uj.id, sid), ansKey_(uj.id, sid), 'fin_' + uj.id + '_' + sid]);
      invalidate_('Hasil');
      dropStudentCache_(sid);
      return { status: 'belum' };
    }
    throw new Error('Aksi tidak dikenal.');
  });
}
function apiTutupUjian(token, ujianId) {
  return run_(function () {
    const u = auth_(token, ['admin', 'guru']);
    const uj = scopedUjianById_(u, cleanId_(ujianId));
    if (u.role === 'guru' && uj.createdBy !== u.id) throw new Error('Hanya pembuat ujian atau admin yang dapat menutup ujian ini.');
    withLock_(function () { updateById_('Ujian', uj.id, { status: 'ditutup' }); invalidate_('Ujian'); });
    const n = sweepExpired_(uj.id);
    return { dikumpulkan: n };
  }, 'Ujian ditutup.');
}

/* ============================ HASIL & LAPORAN ============================= */

function hasilRows_(u, f) {
  f = f || {};
  const ujMap = {};
  scopedUjian_(u).forEach(function (x) { ujMap[x.id] = x; });
  if (f.ujianId && ujMap[f.ujianId]) sweepExpired_(f.ujianId);
  const userMap = {}, mapelMap = {};
  readTable_('Users').forEach(function (x) { userMap[x.id] = x; });
  readTable_('MataPelajaran').forEach(function (x) { mapelMap[x.id] = x; });
  const from = f.from ? ms_(f.from) : 0;
  const to = f.to ? ms_(f.to) + 86400000 : 0;
  const out = [];
  readTable_('Hasil').forEach(function (h) {
    const uj = ujMap[h.ujianId];
    if (!uj) return;
    const s = userMap[h.siswaId];
    const kelas = s ? s.kelas : '';
    if (f.kelas && kelas !== f.kelas) return;
    if (f.mapelId && uj.mapelId !== f.mapelId) return;
    if (f.ujianId && uj.id !== f.ujianId) return;
    if (f.tahun && uj.tahun !== f.tahun) return;
    const t = ms_(h.waktuSelesai);
    if (from && t < from) return;
    if (to && t >= to) return;
    out.push({ id: h.id, ujianId: uj.id, ujian: uj.nama, mapelId: uj.mapelId, mapel: mapelMap[uj.mapelId] ? mapelMap[uj.mapelId].nama : '', siswaId: h.siswaId, tahun: uj.tahun || '',
      siswa: s ? s.nama : '(dihapus)', nis: s ? s.nis : '', kelas: kelas, skor: h.skor, benar: h.benar, salah: h.salah, kosong: h.kosong, esaiPending: h.esaiPending,
      durasiDetik: h.durasiDetik, pelanggaran: h.pelanggaran, status: h.status, waktuSelesai: h.waktuSelesai });
  });
  return out;
}
/** Peserta yang TERKUNCI (belum ada hasil) pada ujian dalam cakupan pengguna — agar bisa dibuka kembali dari Database Hasil. */
function lockedRows_(u) {
  const ujMap = {};
  scopedUjian_(u).forEach(function (x) { ujMap[x.id] = x; });
  const locked = readWhere_('Peserta_Ujian', { status: 'terkunci' }).filter(function (p) { return ujMap[p.ujianId]; });
  if (!locked.length) return [];
  const userMap = {}, mapelMap = {}, done = {};
  readTable_('Users').forEach(function (x) { userMap[x.id] = x; });
  readTable_('MataPelajaran').forEach(function (x) { mapelMap[x.id] = x; });
  readTable_('Hasil').forEach(function (h) { done[h.ujianId + '|' + h.siswaId] = 1; });
  const out = [];
  locked.forEach(function (p) {
    if (done[p.ujianId + '|' + p.siswaId]) return;
    const uj = ujMap[p.ujianId], s = userMap[p.siswaId];
    out.push({ id: 'p_' + p.id, locked: true, ujianId: uj.id, ujian: uj.nama, mapelId: uj.mapelId, mapel: mapelMap[uj.mapelId] ? mapelMap[uj.mapelId].nama : '', tahun: uj.tahun || '',
      siswaId: p.siswaId, siswa: s ? s.nama : '(dihapus)', nis: s ? s.nis : '', kelas: s ? s.kelas : '', pelanggaran: Number(p.pelanggaran) || 0, status: 'terkunci',
      waktuMulai: p.waktuMulai, lastActive: p.lastActive, ujianStatus: uj.status });
  });
  return out;
}
function apiHasil(token, filter) {
  return run_(function () {
    const u = auth_(token, ['admin', 'guru', 'kepsek']);
    return { rows: hasilRows_(u, filter), locked: lockedRows_(u), serverNow: Date.now() };
  });
}
function apiDetailHasil(token, hasilId) {
  return run_(function () {
    const u = auth_(token, ['admin', 'guru']);
    const h = readWhere_('Hasil', { id: cleanId_(hasilId) })[0];
    if (!h) throw new Error('Hasil tidak ditemukan.');
    scopedUjianById_(u, h.ujianId);
    const esai = safeJson_(h.esaiJson), nilai = safeJson_(h.nilaiEsaiJson);
    const bank = {};
    readTable_('Soal').forEach(function (s) { bank[s.id] = s; });
    const items = Object.keys(esai).map(function (sid) {
      const s = bank[sid] || {};
      return { soalId: sid, teks: s.teks || '(soal dihapus)', pedoman: s.kunci || '', gambar: s.gambar || '', bobot: s.bobot || 1, jawaban: esai[sid], nilai: nilai[sid] === undefined ? null : nilai[sid] };
    });
    return { id: h.id, skor: h.skor, poinPG: h.poinPG, poinEsai: h.poinEsai, poinMaks: h.poinMaks, items: items };
  });
}
/** Rincian jawaban pilihan ganda seorang siswa: benar / salah / kosong per nomor soal (urutan soal pada ujian). */
function apiJawabanPG(token, hasilId) {
  return run_(function () {
    const u = auth_(token, ['admin', 'guru']);
    const h = readWhere_('Hasil', { id: cleanId_(hasilId) })[0];
    if (!h) throw new Error('Hasil tidak ditemukan.');
    const uj = scopedUjianById_(u, h.ujianId);
    const jw = {}, ragu = {};
    readWhere_('Jawaban', { ujianId: uj.id, siswaId: h.siswaId }).forEach(function (a) { jw[a.soalId] = String(a.jawaban === null || a.jawaban === undefined ? '' : a.jawaban); ragu[a.soalId] = a.ragu === true || a.ragu === 'true'; });
    const bank = {}; readTable_('Soal').forEach(function (s) { bank[s.id] = s; });
    const sis = readTable_('Users').filter(function (x) { return x.id === h.siswaId; })[0] || {};
    const items = []; let no = 0, benar = 0, salah = 0, kosong = 0;
    splitCsv_(uj.soalIds).forEach(function (sid) {
      const s = bank[sid]; if (!s || s.jenis === 'ESAI') return;
      no++;
      const opsi = {}; ['A', 'B', 'C', 'D', 'E'].forEach(function (L) { if (s['opsi' + L]) opsi[L] = s['opsi' + L]; });
      const j = jw[sid] || '', st = j === '' ? 'kosong' : (j === String(s.kunci) ? 'benar' : 'salah');
      if (st === 'benar') benar++; else if (st === 'salah') salah++; else kosong++;
      items.push({ no: no, soalId: sid, teks: s.teks || '', gambar: s.gambar || '', opsi: opsi, kunci: s.kunci || '', jawaban: j, status: st, ragu: !!ragu[sid], bobot: s.bobot || 1 });
    });
    return { siswa: sis.nama || '', ujian: uj.nama, benar: benar, salah: salah, kosong: kosong, items: items };
  });
}
function apiNilaiEsai(token, hasilId, nilaiMap) {
  return run_(function () {
    const u = auth_(token, ['admin', 'guru']);
    return withLock_(function () {
      const h = readWhere_('Hasil', { id: cleanId_(hasilId) })[0];
      if (!h) throw new Error('Hasil tidak ditemukan.');
      scopedUjianById_(u, h.ujianId);
      const esai = safeJson_(h.esaiJson);
      const bank = {};
      readTable_('Soal').forEach(function (s) { bank[s.id] = s; });
      const nilai = safeJson_(h.nilaiEsaiJson);
      Object.keys(nilaiMap || {}).forEach(function (sid) {
        if (esai[sid] === undefined) return;
        const maks = bank[sid] ? Number(bank[sid].bobot) || 1 : 1;
        const v = Number(nilaiMap[sid]);
        if (isNaN(v)) return;
        nilai[sid] = Math.max(0, Math.min(maks, v));
      });
      let poinEsai = 0, pending = 0;
      Object.keys(esai).forEach(function (sid) { if (nilai[sid] === undefined) pending++; else poinEsai += nilai[sid]; });
      const skor = h.poinMaks ? round2_((h.poinPG + poinEsai) / h.poinMaks * 100) : 0;
      updateById_('Hasil', h.id, { poinEsai: poinEsai, esaiPending: pending, nilaiEsaiJson: JSON.stringify(nilai), skor: skor });
      invalidate_('Hasil');
      return { skor: skor, esaiPending: pending };
    });
  }, 'Nilai esai disimpan.');
}

/* ====================== SETUP OTOMATIS & DATA CONTOH ====================== */

/**
 * JALANKAN SEKALI dari editor Apps Script (hanya untuk pemasangan BARU): menguji koneksi Supabase, membuat folder Drive,
 * akun admin pertama (atau data contoh), dan trigger pembersih otomatis (5 menit). Untuk data lama gunakan migrasiSheetsKeSupabase().
 */
/** Pasang awal untuk dipakai sungguhan: struktur, folder, 1 akun admin (PIN acak di Execution log). Tanpa data contoh. */
function setupAppEnvironment() { return setup_(false); }
/** Opsional: pasang awal DENGAN data contoh (akun, soal, ujian) untuk uji coba. */
function setupContohData() { return setup_(true); }
function setup_(withDemo) {
  const props = PropertiesService.getScriptProperties();
  const lock = LockService.getScriptLock();
  lock.waitLock(30000);
  try {
    cekKoneksiSupabase(); // database = Supabase (jalankan SETUP_SUPABASE.sql lebih dulu)
    let rootId = props.getProperty('ROOT_FOLDER_ID');
    let root;
    if (rootId) root = DriveApp.getFolderById(rootId);
    else { root = DriveApp.createFolder('CBT_Online_Storage'); rootId = root.getId(); props.setProperty('ROOT_FOLDER_ID', rootId); }
    if (!props.getProperty('IMG_FOLDER_ID')) props.setProperty('IMG_FOLDER_ID', root.createFolder('Gambar_Soal').getId());
    if (!props.getProperty('REPORT_FOLDER_ID')) props.setProperty('REPORT_FOLDER_ID', root.createFolder('Laporan_PDF').getId());
    secret_();
    Object.keys(SCHEMA).forEach(function (n) { invalidate_(n); });
    let newPin = '';
    if (!countRows_('Users')) { if (withDemo) seedDemo_(); else newPin = seedAdmin_(); }
    installTriggers_();
    Logger.log('✅ Setup selesai.\nFolder: ' + root.getUrl());
    if (newPin) Logger.log('🔑 AKUN ADMIN PERTAMA → username: admin | PIN: ' + newPin + '  (segera ganti di menu Pengaturan; lupa PIN? jalankan resetPinAdmin()).');
    else if (withDemo) Logger.log('Akun contoh (PIN semua: 123456) → admin | guru1 | kepsek | siswa1 … siswa6. Hapus dari menu Pengaturan.');
    return { folderUrl: root.getUrl() };
  } finally { lock.releaseLock(); }
}
function installTriggers_() {
  const has = ScriptApp.getProjectTriggers().some(function (t) { return t.getHandlerFunction() === 'sweepAllExpired'; });
  if (!has) ScriptApp.newTrigger('sweepAllExpired').timeBased().everyMinutes(5).create();
}
function randomPin_() { return Utilities.getUuid().replace(/\D/g, '').slice(0, 8).padEnd(8, '7'); }
/** Data minimum: konfigurasi + satu admin dengan PIN acak. Mengembalikan PIN. */
function seedAdmin_() {
  const me = String(Session.getActiveUser().getEmail() || '').toLowerCase(), pin = randomPin_(), salt = newSalt_(), y = new Date().getFullYear(), m = new Date().getMonth();
  const ta = (m >= 6 ? y : y - 1) + '/' + (m >= 6 ? y + 1 : y);
  appendRows_('AppConfig', [
    { id: shortId_(), key: 'APP_NAME', value: 'CBT Online' }, { id: shortId_(), key: 'SCHOOL_NAME', value: '[Nama Sekolah]' },
    { id: shortId_(), key: 'KKM', value: '75' }, { id: shortId_(), key: 'DEFAULT_BATAS', value: '3' },
    { id: shortId_(), key: 'TAHUN_AJARAN', value: ta }, { id: shortId_(), key: 'DEMO', value: 'false' }
  ]);
  appendRows_('Users', [{ id: shortId_(), nama: 'Administrator', nis: 'admin', email: me, pinHash: hashPin_(pin, salt), pinSalt: salt, role: 'admin', kelas: '', status: 'aktif', createdAt: nowIso_() }]);
  return pin;
}
/** Editor: setel ulang PIN akun admin (jika lupa). PIN baru tampil di Execution log. */
function resetPinAdmin() {
  const rec = readTable_('Users', true).filter(function (x) { return x.role === 'admin' && x.status === 'aktif'; })[0];
  if (!rec) throw new Error('Tidak ada akun admin aktif.');
  const pin = randomPin_(), salt = newSalt_();
  updateById_('Users', rec.id, { pinSalt: salt, pinHash: hashPin_(pin, salt) });
  invalidate_('Users');
  Logger.log('PIN baru untuk "' + rec.nis + '": ' + pin);
}
function seedDemo_() {
  const me = String(Session.getActiveUser().getEmail() || '').toLowerCase();
  const mk = function (id, nama, nis, role, kelas, email) {
    const salt = newSalt_();
    return { id: id, nama: nama, nis: nis, email: email || '', pinHash: hashPin_('123456', salt), pinSalt: salt, role: role, kelas: kelas || '', status: 'aktif', createdAt: nowIso_(), tahun: role === 'siswa' ? '2026/2027' : '' };
  };
  appendRows_('AppConfig', [
    { id: shortId_(), key: 'APP_NAME', value: 'CBT Online' }, { id: shortId_(), key: 'SCHOOL_NAME', value: '[Nama Sekolah]' },
    { id: shortId_(), key: 'KKM', value: '75' }, { id: shortId_(), key: 'DEFAULT_BATAS', value: '3' },
    { id: shortId_(), key: 'TAHUN_AJARAN', value: '2026/2027' }, { id: shortId_(), key: 'DEMO', value: 'true' }
  ]);
  appendRows_('Kelas', [{ id: 'demokelas1', nama: 'X-1', waliKelas: 'Tahsan S.Pd' }, { id: 'demokelas2', nama: 'X-2', waliKelas: '' }]);
  appendRows_('Users', [
    mk('demoadmin', 'Administrator', 'admin', 'admin', '', me), mk('demoguru1', 'Tahsan S.Pd', 'guru1', 'guru'), mk('demokepsek', 'Kepala Sekolah', 'kepsek', 'kepsek'),
    mk('demosiswa1', 'Rizky Pratama', 'siswa1', 'siswa', 'X-1'), mk('demosiswa2', 'Adinda Safitri', 'siswa2', 'siswa', 'X-1'), mk('demosiswa3', 'Budi Santoso', 'siswa3', 'siswa', 'X-1'),
    mk('demosiswa4', 'Dina Ayu Lestari', 'siswa4', 'siswa', 'X-2'), mk('demosiswa5', 'Ahmad Fadhil', 'siswa5', 'siswa', 'X-2'), mk('demosiswa6', 'Fajar Anugrah', 'siswa6', 'siswa', 'X-2')
  ]);
  appendRows_('MataPelajaran', [
    { id: 'demomtk', nama: 'Matematika', guruIds: 'demoguru1' }, { id: 'demoipas', nama: 'IPAS', guruIds: 'demoguru1' }, { id: 'demobind', nama: 'Bahasa Indonesia', guruIds: '' }
  ]);
  const S = function (id, mapel, jenis, kat, teks, opsi, kunci, bobot) {
    const o = { id: id, mapelId: mapel, jenis: jenis, kategori: kat, teks: teks, kunci: kunci, bobot: bobot || 1, gambar: '', createdBy: 'demoguru1', createdAt: nowIso_(), updatedAt: nowIso_() };
    ['A', 'B', 'C', 'D', 'E'].forEach(function (L, i) { o['opsi' + L] = opsi && opsi[i] ? opsi[i] : ''; });
    return o;
  };
  appendRows_('Soal', [
    S('demosoal01', 'demomtk', 'PG', 'Logaritma', 'Tentukan himpunan penyelesaian pertidaksamaan $^{2}\\log(x^{2}-3x) \\le {}^{2}\\log(x+5)$ untuk $x>0$.', ['$0 < x \\le 5$', '$3 < x \\le 5$', '$-1 \\le x < 0$', '$x \\le -1$ atau $x \\ge 5$', '$1 < x < 3$'], 'B', 2),
    S('demosoal02', 'demomtk', 'PG', 'Matriks', 'Diketahui matriks $A=\\begin{pmatrix}2&1\\\\3&4\\end{pmatrix}$. Nilai determinan matriks $A$ adalah ...', ['$3$', '$4$', '$5$', '$8$', '$11$'], 'C', 2),
    S('demosoal03', 'demomtk', 'PG', 'Bentuk akar', 'Hasil dari $\\sqrt{50}+\\sqrt{18}-\\sqrt{8}$ adalah ...', ['$4\\sqrt{2}$', '$5\\sqrt{2}$', '$6\\sqrt{2}$', '$7\\sqrt{2}$', '$8\\sqrt{2}$'], 'C', 1),
    S('demosoal04', 'demomtk', 'PG', 'Pangkat', 'Bentuk sederhana dari $\\dfrac{2^{5}\\times 2^{-2}}{2^{1}}$ adalah ...', ['$2$', '$4$', '$8$', '$16$'], 'B', 1),
    S('demosoal05', 'demomtk', 'ESAI', 'Matriks', 'Jelaskan langkah menentukan invers matriks ordo $2\\times2$ beserta syarat agar invers tersebut ada.', null, 'Rumus $A^{-1}=\\frac{1}{ad-bc}\\begin{pmatrix}d&-b\\\\-c&a\\end{pmatrix}$; syarat determinan tidak nol.', 5),
    S('demosoal06', 'demoipas', 'PG', 'Fisika', 'Perubahan wujud zat dari gas menjadi cair disebut ...', ['Menguap', 'Mengembun', 'Membeku', 'Mencair', 'Menyublim'], 'B', 1),
    S('demosoal07', 'demoipas', 'PG', 'Biologi', 'Organel sel yang berfungsi sebagai tempat respirasi seluler adalah ...', ['Ribosom', 'Mitokondria', 'Lisosom', 'Badan Golgi'], 'B', 1),
    S('demosoal08', 'demoipas', 'PG', 'Fisika', 'Sebuah mobil menempuh 120 km dalam 2 jam. Kecepatan rata-rata $v=\\dfrac{s}{t}$ mobil tersebut adalah ... km/jam.', ['$40$', '$50$', '$60$', '$80$'], 'C', 1),
    S('demosoal09', 'demoipas', 'PG', 'Lingkungan', 'Berikut ini yang termasuk sumber energi terbarukan adalah ...', ['Batu bara', 'Minyak bumi', 'Gas alam', 'Tenaga angin'], 'D', 1),
    S('demosoal10', 'demobind', 'PG', 'Teks', 'Kalimat yang berisi pendapat penulis disebut kalimat ...', ['Fakta', 'Opini', 'Deskripsi', 'Perintah'], 'B', 1)
  ]);
  const now = Date.now();
  appendRows_('Ujian', [{
    id: 'demoujian1', nama: 'PAS Matematika (Contoh)', mapelId: 'demomtk', kelas: 'X-1,X-2', mulai: new Date(now - 3600000).toISOString(), selesai: new Date(now + 30 * 86400000).toISOString(),
    durasi: 60, token: 'MTK924', soalIds: 'demosoal01,demosoal02,demosoal03,demosoal04,demosoal05', acakSoal: true, acakOpsi: true, batasPelanggaran: 3, tampilNilai: true,
    status: 'aktif', createdBy: 'demoguru1', createdAt: nowIso_(), tahun: '2026/2027'
  }]);
}
/** Hapus data contoh (id berawalan "demo"). Akun admin selalu dipertahankan agar tidak terkunci. */
function hapusDemo_() {
  const ids = {}, n = {};
  ['Users', 'Kelas', 'MataPelajaran', 'Soal', 'Ujian'].forEach(function (t) {
    const demo = readTable_(t, true).filter(function (r) { return String(r.id).indexOf('demo') === 0 && !(t === 'Users' && r.role === 'admin'); }).map(function (r) { return r.id; });
    ids[t] = demo; n[t] = demo.length;
    if (demo.length) deleteByIds_(t, demo);
  });
  const uj = {};
  (ids.Ujian || []).forEach(function (i) { uj[i] = 1; });
  ['Peserta_Ujian', 'Jawaban', 'Hasil', 'Log_Pelanggaran'].forEach(function (t) { if (Object.keys(uj).length) deleteWhere_(t, { ujianId: uj }); });
  const cfg = readTable_('AppConfig', true).filter(function (r) { return r.key === 'DEMO'; })[0];
  if (cfg) updateById_('AppConfig', cfg.id, { value: 'false' });
  Object.keys(SCHEMA).forEach(function (k) { invalidate_(k); });
  return n;
}
/** Editor: hapus data contoh. Setelah itu ganti PIN admin (atau jalankan resetPinAdmin()). */
function hapusDataContoh() { const n = hapusDemo_(); Logger.log('Data contoh dihapus: ' + JSON.stringify(n) + '. Akun admin dipertahankan; ganti PINnya di menu Pengaturan atau jalankan resetPinAdmin().'); }
/** Dari menu Pengaturan (admin): hapus data contoh sekaligus menetapkan PIN admin baru. */
function apiHapusDataContoh(token, pinBaru) {
  return run_(function () {
    const u = auth_(token, ['admin']);
    pinBaru = String(pinBaru || '');
    if (pinBaru.length < 6 || pinBaru.length > 20) throw new Error('PIN admin baru harus 6–20 karakter.');
    if (pinBaru === '123456') throw new Error('PIN baru tidak boleh sama dengan PIN contoh.');
    return withLock_(function () {
      const salt = newSalt_();
      updateById_('Users', u.id, { pinSalt: salt, pinHash: hashPin_(pinBaru, salt) });
      invalidate_('Users');
      return hapusDemo_();
    });
  }, 'Data contoh dihapus.');
}


/* ================= Riwayat impor & ekspor soal ujian ================= */
/** Hapus seluruh riwayat impor (log saja; data hasil impor tidak terpengaruh). */
function apiClearRiwayat(token) {
  return run_(function () {
    auth_(token, ['admin', 'guru']);
    const n = withLock_(function () {
      const ids = readTable_('RiwayatImpor', true).map(function (r) { return r.id; });
      const c = ids.length ? deleteByIds_('RiwayatImpor', ids) : 0;
      invalidate_('RiwayatImpor');
      return c;
    });
    return { removed: n };
  }, 'Riwayat impor dibersihkan.');
}

/** Data soal sebuah ujian + gambar (data URI) untuk disusun menjadi berkas Word di sisi klien. */
function apiExportSoalUjian(token, ujianId) {
  return run_(function () {
    const u = auth_(token, ['admin', 'guru']);
    const uj = scopedUjianById_(u, cleanId_(ujianId));
    const bank = {}; readTable_('Soal').forEach(function (x) { bank[x.id] = x; });
    const soal = splitCsv_(uj.soalIds).map(function (i) { return bank[i]; }).filter(Boolean);
    const mp = readTable_('MataPelajaran').filter(function (m) { return m.id === uj.mapelId; })[0];
    const cfg = getConfig_();
    const ids = {}; soal.forEach(function (x) { Object.assign(ids, imgIds_(x)); });
    const images = {}; let total = 0; const MAXONE = 4 * 1024 * 1024, MAXALL = 18 * 1024 * 1024;
    Object.keys(ids).forEach(function (fid) {
      try {
        const blob = DriveApp.getFileById(fid).getBlob(), mt = String(blob.getContentType() || '');
        if (mt.indexOf('image/') !== 0) return;
        const bytes = blob.getBytes();
        if (bytes.length > MAXONE || total + bytes.length > MAXALL) return;
        total += bytes.length;
        images[fid] = 'data:' + mt + ';base64,' + Utilities.base64Encode(bytes);
      } catch (e) { /* gambar tidak dapat dibaca: dilewati */ }
    });
    // logo sekolah untuk kop dokumen Word
    const lm = /(?:thumbnail\?id=|uc\?(?:export=view&(?:amp;)?)?id=|file\/d\/|[?&]id=)([\w-]{8,})/.exec(String(cfg.LOGO_URL || ''));
    if (lm) { try { const lb = DriveApp.getFileById(lm[1]).getBlob(), lt = String(lb.getContentType() || ''); const by = lb.getBytes(); if (lt.indexOf('image/') === 0 && by.length <= MAXONE) images._logo = 'data:' + lt + ';base64,' + Utilities.base64Encode(by); } catch (e) { /* logo tidak dapat dibaca */ } }
    const pembuat = readTable_('Users').filter(function (x) { return x.id === uj.createdBy; })[0];
    return {
      sekolah: cfg.SCHOOL_NAME, tahun: uj.tahun || cfg.TAHUN_AJARAN,
      ujian: { id: uj.id, nama: uj.nama, mapel: mp ? mp.nama : '', kelas: uj.kelas, durasi: Number(uj.durasi) || 0, mulai: uj.mulai, guru: pembuat ? pembuat.nama : '' },
      soal: soal.map(function (x) { return { id: x.id, jenis: x.jenis, kategori: x.kategori, teks: x.teks, opsiA: x.opsiA, opsiB: x.opsiB, opsiC: x.opsiC, opsiD: x.opsiD, opsiE: x.opsiE, kunci: x.kunci, bobot: Number(x.bobot) || 1, gambar: x.gambar }; }),
      images: images
    };
  });
}
