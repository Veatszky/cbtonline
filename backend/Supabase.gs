/**
 * Supabase.gs — LAPISAN DATA CBT Online (menggantikan Google Sheets)
 * ---------------------------------------------------------------------------
 * Tempel sebagai berkas BARU "Supabase" di proyek Apps Script yang sama dengan Kode.gs.
 * Kode.gs memanggil fungsi di sini (readTable_, appendRows_, updateById_, deleteByIds_,
 * deleteWhere_, readWhere_, ...) dengan tanda tangan yang SAMA seperti sebelumnya, jadi
 * seluruh logika aplikasi, endpoint api*, dan tampilan tidak berubah.
 *
 * Script Properties yang dibutuhkan (Project Settings > Script properties):
 *   SUPABASE_URL          contoh: https://abcdefgh.supabase.co
 *   SUPABASE_SERVICE_KEY  kunci "service_role" (RAHASIA — jangan taruh di frontend / GitHub)
 *
 * Fungsi yang dijalankan manual dari editor:
 *   cekKoneksiSupabase()        uji koneksi + jumlah baris tiap tabel
 *   migrasiSheetsKeSupabase()   salin data Sheets lama -> Supabase (aman diulang, bisa dilanjutkan)
 *   verifikasiMigrasi()         bandingkan isi Sheets dan Supabase baris demi baris
 *   resetProgresMigrasi()       mulai migrasi dari awal (untuk salinan susulan sebelum cutover)
 * ---------------------------------------------------------------------------
 */

const SUPA_PAGE = 1000;       // batas baris per permintaan PostgREST (bawaan Supabase)
const SUPA_CHUNK = 200;       // baris per permintaan tulis

const SUPA = {
  _cfg: null,
  cfg: function () {
    if (this._cfg) return this._cfg;
    const p = PropertiesService.getScriptProperties();
    const url = String(p.getProperty('SUPABASE_URL') || '').trim();
    const key = String(p.getProperty('SUPABASE_SERVICE_KEY') || '').trim();
    if (!url || !key) throw new Error('Database belum dihubungkan: isi SUPABASE_URL dan SUPABASE_SERVICE_KEY di Script Properties.');
    this._cfg = { url: url.replace(/\/+$/, ''), key: key };
    return this._cfg;
  },
  /** Opsi UrlFetchApp untuk satu permintaan. */
  opt: function (method, body, extra) {
    const c = this.cfg();
    const headers = { apikey: c.key, Authorization: 'Bearer ' + c.key };
    if (extra) Object.keys(extra).forEach(function (k) { headers[k] = extra[k]; });
    const o = { url: c.url + '/rest/v1/' + '', method: method, headers: headers, muteHttpExceptions: true };
    if (body !== undefined) { o.contentType = 'application/json'; o.payload = JSON.stringify(body); }
    return o;
  },
  /** Satu permintaan dengan ulang otomatis untuk galat sementara (429 / 5xx / jaringan). */
  req: function (method, path, body, extra) {
    const o = this.opt(method, body, extra);
    o.url = this.cfg().url + '/rest/v1/' + path;
    let last = '';
    for (let attempt = 0; attempt < 4; attempt++) {
      let res;
      try { res = UrlFetchApp.fetch(o.url, o); }
      catch (e) { last = String(e && e.message ? e.message : e); Utilities.sleep(400 * (attempt + 1)); continue; }
      const code = res.getResponseCode();
      if (code === 429 || code >= 500) { last = 'HTTP ' + code + ' ' + res.getContentText().slice(0, 200); Utilities.sleep(500 * (attempt + 1)); continue; }
      if (code >= 300) throw new Error(SUPA.errText_(code, res.getContentText()));
      return { code: code, text: res.getContentText(), headers: res.getAllHeaders() };
    }
    throw new Error('Database tidak dapat dihubungi: ' + last);
  },
  errText_: function (code, text) {
    let msg = text;
    try { const j = JSON.parse(text); msg = j.message || j.error || text; if (j.hint) msg += ' (' + j.hint + ')'; } catch (e) { /* teks biasa */ }
    if (code === 401 || code === 403) msg = 'Kunci Supabase ditolak (' + code + '). Periksa SUPABASE_SERVICE_KEY. ' + msg;
    return 'Database: ' + String(msg).slice(0, 300);
  },
  rpc: function (fn, args) {
    const r = this.req('post', 'rpc/' + fn, args || {});
    return r.text ? JSON.parse(r.text) : null;
  },
  header_: function (headers, name) {
    const l = name.toLowerCase();
    for (const k in headers) if (String(k).toLowerCase() === l) return headers[k];
    return '';
  },
  /** Total baris dari header Content-Range ("0-999/5234"). */
  total_: function (headers) {
    const m = /\/(\d+)\s*$/.exec(String(this.header_(headers, 'Content-Range')));
    return m ? Number(m[1]) : -1;
  }
};

/* ---------------------------- konversi tipe ------------------------------ */

/** Nilai -> tipe kolom Postgres (angka / boolean / teks tanpa karakter NUL). */
function sbVal_(h, v) {
  if (NUM_COLS[h]) { const n = (v === '' || v === null || v === undefined) ? 0 : Number(v); return isFinite(n) ? n : 0; }
  if (BOOL_COLS[h]) return v === true || v === 'true' || v === 'TRUE' || v === 1 || v === '1';
  if (v === undefined || v === null) return '';
  if (v instanceof Date) return v.toISOString();
  return String(v).replace(/\u0000/g, '');
}
/** Objek -> baris tulis. partial=true: hanya kolom yang ada di objek (untuk PATCH). */
function sbRow_(name, o, partial) {
  const out = {};
  SCHEMA[name].forEach(function (h) {
    if (partial && !Object.prototype.hasOwnProperty.call(o, h)) return;
    out[h] = sbVal_(h, o[h]);
  });
  return out;
}

/* ------------------------------ filter URL ------------------------------- */

function sbQuote_(v) { return '"' + String(v).replace(/\\/g, '\\\\').replace(/"/g, '\\"') + '"'; }
/** conds: { kolom: nilai | [nilai,...] } -> "&kolom=eq.x&kolom2=in.(...)" */
function sbFilter_(name, conds) {
  let s = '';
  Object.keys(conds || {}).forEach(function (k) {
    if (SCHEMA[name].indexOf(k) < 0) throw new Error('Kolom tidak dikenal: ' + k);
    const v = conds[k];
    if (Array.isArray(v)) s += '&' + encodeURIComponent(k) + '=in.(' + encodeURIComponent(v.map(sbQuote_).join(',')) + ')';
    else s += '&' + encodeURIComponent(k) + '=eq.' + encodeURIComponent(String(v));
  });
  return s;
}
function sbCols_(name) { return SCHEMA[name].map(encodeURIComponent).join(','); }

/* ------------------------------- BACA ------------------------------------ */

/**
 * Baca baris tabel (urutan sisip asli). conds opsional; opts: {order:'asc'|'desc', limit:n, cols:[...]}.
 * Tanpa limit, semua baris diambil (berhalaman 1000; halaman berikutnya paralel).
 */
function readWhere_(name, conds, opts) {
  opts = opts || {};
  const hd = SCHEMA[name];
  if (!hd) throw new Error('Tabel tidak dikenal: ' + name);
  const sel = opts.cols ? opts.cols.map(encodeURIComponent).join(',') : sbCols_(name);
  const base = encodeURIComponent(name) + '?select=' + sel + sbFilter_(name, conds) + '&order=_n.' + (opts.order === 'desc' ? 'desc' : 'asc');
  const conv = function (arr) { return arr.map(function (r) { return opts.cols ? r : rowToObj_(hd, hd.map(function (h) { return r[h]; })); }); };
  if (opts.limit) return conv(JSON.parse(SUPA.req('get', base + '&limit=' + Number(opts.limit)).text || '[]'));
  const first = SUPA.req('get', base + '&limit=' + SUPA_PAGE + '&offset=0', undefined, { Prefer: 'count=exact' });
  let rows = JSON.parse(first.text || '[]');
  const total = SUPA.total_(first.headers);
  if (total > rows.length && rows.length === SUPA_PAGE) {
    const reqs = [];
    for (let off = SUPA_PAGE; off < total; off += SUPA_PAGE) {
      const o = SUPA.opt('get');
      o.url = SUPA.cfg().url + '/rest/v1/' + base + '&limit=' + SUPA_PAGE + '&offset=' + off;
      reqs.push(o);
    }
    for (let i = 0; i < reqs.length; i += 8) {
      const part = reqs.slice(i, i + 8);
      let res = UrlFetchApp.fetchAll(part);
      res.forEach(function (r, j) {
        let rr = r;
        if (rr.getResponseCode() >= 300) rr = UrlFetchApp.fetch(part[j].url, part[j]); // ulangi sekali
        if (rr.getResponseCode() >= 300) throw new Error(SUPA.errText_(rr.getResponseCode(), rr.getContentText()));
        rows = rows.concat(JSON.parse(rr.getContentText() || '[]'));
      });
    }
  }
  return conv(rows);
}
/** Hitung baris (cepat, tanpa mengunduh isi). */
function countRows_(name, conds) {
  const r = SUPA.req('get', encodeURIComponent(name) + '?select=id&limit=1' + sbFilter_(name, conds), undefined, { Prefer: 'count=exact' });
  return Math.max(SUPA.total_(r.headers), 0);
}

function coerce_(h, v) {
  if (NUM_COLS[h]) return v === '' || v === null || v === undefined ? 0 : (Number(v) || 0);
  if (BOOL_COLS[h]) return v === true || v === 'true' || v === 'TRUE' || v === 1 || v === '1';
  if (v === '' || v === null || v === undefined) return '';
  if (v instanceof Date) return v.toISOString();
  if (typeof v === 'object') { try { return JSON.stringify(v); } catch (e) { return ''; } } // kolom json/jsonb: jangan jadi "[object Object]"
  return String(v);
}
function rowToObj_(hd, row) { const o = {}; for (let i = 0; i < hd.length; i++) o[hd[i]] = coerce_(hd[i], row[i]); return o; }

/** Baca satu tabel penuh. Tabel master di-cache; set fresh=true untuk memaksa baca ulang. */
function readTable_(name, fresh) {
  if (!fresh) { const c = cacheGetBig_('t_' + name); if (c) return c; }
  const t0 = Date.now();
  const out = readWhere_(name);
  // Jangan simpan ke cache bila ada penulisan/invalidasi selama pembacaan (hindari data basi).
  let stale = false;
  try { const inv = Number(CacheService.getScriptCache().get('inv_' + name) || 0); stale = inv >= t0 - 50; } catch (e) { /* abaikan */ }
  if (!stale) cachePutBig_('t_' + name, out, APP.TTL[name] || 300);
  return out;
}

/* ------------------------------- TULIS ----------------------------------- */

/** Tambah banyak baris. Aman diulang (id yang sudah ada dilewati, bukan digandakan). Mengembalikan jumlah baris dikirim. */
function appendRows_(name, objs) {
  if (!objs.length) return 0;
  const path = encodeURIComponent(name) + '?on_conflict=id';
  for (let i = 0; i < objs.length; i += SUPA_CHUNK) {
    const body = objs.slice(i, i + SUPA_CHUNK).map(function (o) { return sbRow_(name, o, false); });
    SUPA.req('post', path, body, { Prefer: 'resolution=ignore-duplicates,return=minimal' });
  }
  invalidate_(name);
  return objs.length;
}
/** Salin/perbarui banyak baris (UPSERT berdasarkan id) — dipakai migrasi. */
function upsertRows_(name, objs) {
  const path = encodeURIComponent(name) + '?on_conflict=id';
  for (let i = 0; i < objs.length; i += SUPA_CHUNK) {
    const body = objs.slice(i, i + SUPA_CHUNK).map(function (o) { return sbRow_(name, o, false); });
    SUPA.req('post', path, body, { Prefer: 'resolution=merge-duplicates,return=minimal' });
  }
}
/** Ubah sebagian kolom satu baris (satu permintaan). Mengembalikan baris terbaru. */
function updateById_(name, id, patch) {
  const body = sbRow_(name, patch, true);
  delete body.id;
  const path = encodeURIComponent(name) + '?id=eq.' + encodeURIComponent(String(id));
  let arr;
  if (Object.keys(body).length) arr = JSON.parse(SUPA.req('patch', path, body, { Prefer: 'return=representation' }).text || '[]');
  else arr = JSON.parse(SUPA.req('get', path + '&select=' + sbCols_(name)).text || '[]');
  if (!arr.length) throw new Error('Data tidak ditemukan (' + name + ').');
  invalidate_(name);
  const hd = SCHEMA[name];
  return rowToObj_(hd, hd.map(function (h) { return arr[0][h]; }));
}
/** Ubah kolom pada semua baris yang cocok (satu permintaan). conds: {kolom: nilai|[nilai]}. Mengembalikan jumlah baris. */
function updateWhere_(name, conds, patch) {
  const body = sbRow_(name, patch, true);
  delete body.id;
  if (!Object.keys(body).length || !Object.keys(conds || {}).length) return 0;
  const path = encodeURIComponent(name) + '?select=id' + sbFilter_(name, conds);
  const arr = JSON.parse(SUPA.req('patch', path, body, { Prefer: 'return=representation' }).text || '[]');
  if (arr.length) invalidate_(name);
  return arr.length;
}
/** Hapus baris per id. Mengembalikan jumlah yang terhapus. */
function deleteByIds_(name, ids) {
  if (!SCHEMA[name]) throw new Error('Tabel tidak dikenal: ' + name);
  const list = ids.map(String);
  let removed = 0;
  for (let i = 0; i < list.length; i += 500) removed += Number(SUPA.rpc('gas_delete_ids', { p_table: name, p_ids: list.slice(i, i + 500) })) || 0;
  if (removed) invalidate_(name);
  return removed;
}
/** Hapus baris dengan kondisi kolom (nilai tunggal atau objek-set {a:1,b:1}). Semua kondisi harus cocok. */
function deleteWhere_(name, conds) {
  if (!SCHEMA[name]) throw new Error('Tabel tidak dikenal: ' + name);
  const c = {};
  Object.keys(conds).forEach(function (k) {
    const want = conds[k];
    c[k] = (want && typeof want === 'object') ? Object.keys(want).filter(function (x) { return want[x]; }) : [String(want)];
  });
  const hasEmpty = Object.keys(c).some(function (k) { return !c[k].length; });
  if (hasEmpty) return 0;
  const count = Number(SUPA.rpc('gas_delete_where', { p_table: name, p_conds: c })) || 0;
  if (count) invalidate_(name);
  return count;
}

/* ===================== UJI KONEKSI (jalankan dari editor) ================= */

function cekKoneksiSupabase() {
  const c = SUPA.cfg();
  // Peringatan bila yang dipasang adalah kunci "anon" (bukan service_role).
  try {
    const parts = c.key.split('.');
    if (parts.length === 3) {
      const payload = JSON.parse(Utilities.newBlob(Utilities.base64DecodeWebSafe(parts[1] + '==='.slice((parts[1].length + 3) % 4))).getDataAsString());
      if (payload.role && payload.role !== 'service_role') throw new Error('Kunci yang dipasang berperan "' + payload.role + '". Pakai kunci service_role.');
    }
  } catch (e) { if (String(e.message).indexOf('Kunci yang dipasang') === 0) throw e; }
  const rep = {};
  Object.keys(SCHEMA).forEach(function (n) { rep[n] = countRows_(n); });
  Logger.log('✅ Terhubung ke ' + c.url + '\nJumlah baris per tabel: ' + JSON.stringify(rep));
  return rep;
}

/* ================== MIGRASI DATA GOOGLE SHEETS -> SUPABASE ================ */

const MIG_BATCH = 400;          // baris sheet per putaran
const MIG_BUDGET_MS = 270000;   // berhenti sebelum batas 6 menit Apps Script

function migSpreadsheet_() {
  const id = PropertiesService.getScriptProperties().getProperty('SPREADSHEET_ID');
  if (!id) throw new Error('SPREADSHEET_ID tidak ada di Script Properties (spreadsheet lama tidak ditemukan).');
  return SpreadsheetApp.openById(id);
}
/** Peta kolom SCHEMA -> indeks kolom di sheet (berdasarkan NAMA header, bukan urutan). */
function migHeaderIdx_(sh, hd) {
  const lc = Math.max(sh.getLastColumn(), 1);
  const cur = sh.getRange(1, 1, 1, lc).getValues()[0].map(function (x) { return String(x).trim(); });
  return hd.map(function (h) { return cur.indexOf(h); });
}
function migObj_(hd, idx, row) {
  const o = {};
  for (let i = 0; i < hd.length; i++) o[hd[i]] = idx[i] >= 0 ? row[idx[i]] : '';
  return o;
}

function migrasiSheetsKeSupabase() {
  const t0 = Date.now();
  const props = PropertiesService.getScriptProperties();
  const prog = JSON.parse(props.getProperty('MIG_PROGRESS') || '{}');
  const ss = migSpreadsheet_();
  cekKoneksiSupabase();
  const names = Object.keys(SCHEMA);
  for (let t = 0; t < names.length; t++) {
    const name = names[t], hd = SCHEMA[name];
    if (prog[name] === 'selesai') continue;
    const sh = ss.getSheetByName(name);
    if (!sh) { Logger.log('— Sheet "' + name + '" tidak ada, dilewati.'); prog[name] = 'selesai'; continue; }
    const idx = migHeaderIdx_(sh, hd);
    if (idx[0] < 0) throw new Error('Sheet "' + name + '" tidak punya kolom "id".');
    const lr = sh.getLastRow(), lc = Math.max(sh.getLastColumn(), 1);
    let next = Number(prog[name]) || 2, sent = 0;
    while (next <= lr) {
      if (Date.now() - t0 > MIG_BUDGET_MS) {
        props.setProperty('MIG_PROGRESS', JSON.stringify(prog));
        Logger.log('⏸ Waktu hampir habis. Jalankan migrasiSheetsKeSupabase() LAGI untuk melanjutkan (berhenti di tabel ' + name + ', baris ' + next + ').');
        return { selesai: false, tabel: name, baris: next };
      }
      const n = Math.min(MIG_BATCH, lr - next + 1);
      const vals = sh.getRange(next, 1, n, lc).getValues();
      const byId = {};
      const order = [];
      vals.forEach(function (r) {
        const o = migObj_(hd, idx, r);
        const id = String(o.id === undefined || o.id === null ? '' : o.id).trim();
        if (!id) return;
        o.id = id;
        if (!byId[id]) order.push(id);
        byId[id] = o; // id kembar dalam satu putaran: yang terakhir dipakai
      });
      const rows = order.map(function (id) { return byId[id]; });
      if (rows.length) upsertRows_(name, rows);
      sent += rows.length;
      next += n;
      prog[name] = next;
      props.setProperty('MIG_PROGRESS', JSON.stringify(prog));
    }
    prog[name] = 'selesai';
    props.setProperty('MIG_PROGRESS', JSON.stringify(prog));
    Logger.log('✔ ' + name + ': ' + sent + ' baris disalin pada putaran ini.');
  }
  names.forEach(function (n) { invalidate_(n); });
  Logger.log('✅ MIGRASI SELESAI. Jalankan verifikasiMigrasi() untuk memeriksa hasilnya.');
  return { selesai: true };
}
/** Mulai migrasi dari awal (mis. salinan susulan sebelum cutover). Tidak menghapus apa pun di Supabase. */
function resetProgresMigrasi() {
  PropertiesService.getScriptProperties().deleteProperty('MIG_PROGRESS');
  Logger.log('Progres migrasi direset. Jalankan migrasiSheetsKeSupabase() lagi.');
}

/** Bandingkan Sheets vs Supabase: jumlah baris, id yang hilang, dan isi yang berbeda. */
function verifikasiMigrasi() {
  const ss = migSpreadsheet_();
  const report = {};
  let ok = true;
  Object.keys(SCHEMA).forEach(function (name) {
    const hd = SCHEMA[name];
    const sh = ss.getSheetByName(name);
    const a = {};
    let aCount = 0;
    if (sh && sh.getLastRow() >= 2) {
      const idx = migHeaderIdx_(sh, hd);
      const vals = sh.getRange(2, 1, sh.getLastRow() - 1, Math.max(sh.getLastColumn(), 1)).getValues();
      vals.forEach(function (r) {
        const o = migObj_(hd, idx, r);
        const id = String(o.id === undefined || o.id === null ? '' : o.id).trim();
        if (!id) return;
        o.id = id;
        if (!a[id]) aCount++;
        a[id] = JSON.stringify(hd.map(function (h) { return sbVal_(h, o[h]); }));
      });
    }
    const b = {};
    readWhere_(name).forEach(function (o) { b[o.id] = JSON.stringify(hd.map(function (h) { return sbVal_(h, o[h]); })); });
    const bCount = Object.keys(b).length;
    const hilang = Object.keys(a).filter(function (id) { return b[id] === undefined; });
    const beda = Object.keys(a).filter(function (id) { return b[id] !== undefined && b[id] !== a[id]; });
    const tambahan = Object.keys(b).filter(function (id) { return a[id] === undefined; }).length;
    report[name] = { sheets: aCount, supabase: bCount, hilang: hilang.length, beda: beda.length, tambahanDiSupabase: tambahan };
    if (hilang.length || beda.length) {
      ok = false;
      Logger.log('⚠ ' + name + ': contoh id hilang=' + JSON.stringify(hilang.slice(0, 5)) + ' beda=' + JSON.stringify(beda.slice(0, 5)));
    }
  });
  Logger.log((ok ? '✅ DATA SAMA PERSIS' : '❌ ADA PERBEDAAN — jalankan migrasiSheetsKeSupabase() lagi') + '\n' + JSON.stringify(report, null, 1));
  return { ok: ok, report: report };
}