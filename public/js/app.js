/* ==== 00-core ==== */
/* =====================================================================
 * CBT Online — JavaScript.html
 * SPA murni (gas-spa-iframe): tanpa window.location / window.open / ?page=
 * Navigasi 0 ms: semua halaman dibangun di klien dari state lokal (gas-instant-ux).
 * ===================================================================== */
'use strict';

/* ---------- Util DOM ---------- */
const $ = (s, r) => (r || document).querySelector(s);
const $$ = (s, r) => Array.from((r || document).querySelectorAll(s));
const esc = s => String(s === undefined || s === null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const debounce = (fn, ms) => { let t; return function () { const a = arguments, c = this; clearTimeout(t); t = setTimeout(() => fn.apply(c, a), ms); }; };
const uid = () => { const a = 'abcdefghijklmnopqrstuvwxyz0123456789'; let s = ''; const r = new Uint8Array(12); (window.crypto || {}).getRandomValues ? crypto.getRandomValues(r) : r.forEach((_, i) => r[i] = Math.random() * 256); r.forEach(x => s += a[x % 36]); return s; };
const clamp = (n, a, b) => Math.max(a, Math.min(b, n));
const sum = a => a.reduce((x, y) => x + (Number(y) || 0), 0);
const avg = a => a.length ? sum(a) / a.length : 0;
const r1 = n => Math.round(n * 10) / 10;
const r2 = n => Math.round(n * 100) / 100;
const csv = s => String(s || '').split(',').map(x => x.trim()).filter(Boolean);
const sleep = ms => new Promise(r => setTimeout(r, ms));

/* ---------- Ikon (gaya Lucide, SVG inline) ---------- */
const ICONS = {
  layout: '<rect width="7" height="9" x="3" y="3" rx="1"/><rect width="7" height="5" x="14" y="3" rx="1"/><rect width="7" height="9" x="14" y="12" rx="1"/><rect width="7" height="5" x="3" y="16" rx="1"/>',
  clipboard: '<rect width="8" height="4" x="8" y="2" rx="1"/><path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"/><path d="M12 11h4"/><path d="M12 16h4"/><path d="M8 11h.01"/><path d="M8 16h.01"/>',
  cap: '<path d="M21.42 10.922a1 1 0 0 0-.019-1.838L12.83 5.18a2 2 0 0 0-1.66 0L2.6 9.08a1 1 0 0 0 0 1.832l8.57 3.908a2 2 0 0 0 1.66 0z"/><path d="M22 10v6"/><path d="M6 12.5V16a6 3 0 0 0 12 0v-3.5"/>',
  book: '<path d="M12 7v14"/><path d="M3 18a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h5a4 4 0 0 1 4 4 4 4 0 0 1 4-4h5a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1h-6a3 3 0 0 0-3 3 3 3 0 0 0-3-3z"/>',
  users: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>',
  chart: '<path d="M3 3v18h18"/><path d="M18 17V9"/><path d="M13 17V5"/><path d="M8 17v-3"/>',
  file: '<path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7z"/><path d="M14 2v4a2 2 0 0 0 2 2h4"/><path d="M10 9H8"/><path d="M16 13H8"/><path d="M16 17H8"/>',
  sheet: '<path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z"/><path d="M14 2v4a2 2 0 0 0 2 2h4"/><path d="M8 13h2"/><path d="M14 13h2"/><path d="M8 17h2"/><path d="M14 17h2"/>',
  settings: '<path d="M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1-1-1.74v-.5a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z"/><circle cx="12" cy="12" r="3"/>',
  help: '<circle cx="12" cy="12" r="10"/><path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3"/><path d="M12 17h.01"/>',
  search: '<circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/>',
  bell: '<path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0"/>',
  plus: '<path d="M5 12h14"/><path d="M12 5v14"/>',
  plusc: '<circle cx="12" cy="12" r="10"/><path d="M8 12h8"/><path d="M12 8v8"/>',
  down: '<path d="m6 9 6 6 6-6"/>', left: '<path d="m15 18-6-6 6-6"/>', right: '<path d="m9 18 6-6-6-6"/>', up: '<path d="m18 15-6-6-6 6"/>',
  eye: '<path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z"/><circle cx="12" cy="12" r="3"/>',
  eyeoff: '<path d="M9.88 9.88a3 3 0 1 0 4.24 4.24"/><path d="M10.73 5.08A10.43 10.43 0 0 1 12 5c7 0 10 7 10 7a13.16 13.16 0 0 1-1.67 2.68"/><path d="M6.61 6.61A13.526 13.526 0 0 0 2 12s3 7 10 7a9.74 9.74 0 0 0 5.39-1.61"/><line x1="2" x2="22" y1="2" y2="22"/>',
  pencil: '<path d="M17 3a2.85 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z"/><path d="m15 5 4 4"/>',
  trash: '<path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/><line x1="10" x2="10" y1="11" y2="17"/><line x1="14" x2="14" y1="11" y2="17"/>',
  download: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><path d="m7 10 5 5 5-5"/><path d="M12 15V3"/>',
  upload: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><path d="m17 8-5-5-5 5"/><path d="M12 3v12"/>',
  key: '<path d="M2.586 17.414A2 2 0 0 0 2 18.828V21a1 1 0 0 0 1 1h3a1 1 0 0 0 1-1v-1a1 1 0 0 1 1-1h1a1 1 0 0 0 1-1v-1a1 1 0 0 1 1-1h.172a2 2 0 0 0 1.414-.586l.814-.814a6.5 6.5 0 1 0-4-4z"/><circle cx="16.5" cy="7.5" r=".5" fill="currentColor"/>',
  shield: '<path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z"/><path d="m9 12 2 2 4-4"/>',
  shieldx: '<path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z"/><path d="M12 8v4"/><path d="M12 16h.01"/>',
  timer: '<line x1="10" x2="14" y1="2" y2="2"/><line x1="12" x2="15" y1="14" y2="11"/><circle cx="12" cy="14" r="8"/>',
  clock: '<circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/>',
  check: '<path d="M20 6 9 17l-5-5"/>',
  checkc: '<circle cx="12" cy="12" r="10"/><path d="m9 12 2 2 4-4"/>',
  x: '<path d="M18 6 6 18"/><path d="m6 6 12 12"/>',
  xc: '<circle cx="12" cy="12" r="10"/><path d="m15 9-6 6"/><path d="m9 9 6 6"/>',
  warn: '<path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3"/><path d="M12 9v4"/><path d="M12 17h.01"/>',
  lock: '<rect width="18" height="11" x="3" y="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>',
  unlock: '<rect width="18" height="11" x="3" y="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 9.9-1"/>',
  max: '<path d="M8 3H5a2 2 0 0 0-2 2v3"/><path d="M21 8V5a2 2 0 0 0-2-2h-3"/><path d="M3 16v3a2 2 0 0 0 2 2h3"/><path d="M16 21h3a2 2 0 0 0 2-2v-3"/>',
  logout: '<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" x2="9" y1="12" y2="12"/>',
  menu: '<line x1="4" x2="20" y1="12" y2="12"/><line x1="4" x2="20" y1="6" y2="6"/><line x1="4" x2="20" y1="18" y2="18"/>',
  moon: '<path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2"/><path d="M12 20v2"/><path d="m4.93 4.93 1.41 1.41"/><path d="m17.66 17.66 1.41 1.41"/><path d="M2 12h2"/><path d="M20 12h2"/><path d="m6.34 17.66-1.41 1.41"/><path d="m19.07 4.93-1.41 1.41"/>',
  copy: '<rect width="14" height="14" x="8" y="8" rx="2"/><path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"/>',
  refresh: '<path d="M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8"/><path d="M21 3v5h-5"/><path d="M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16"/><path d="M8 16H3v5"/>',
  flag: '<path d="M4 15s1-1 4-1 5 2 8 2 4-1 4-1V3s-1 1-4 1-5-2-8-2-4 1-4 1z"/><line x1="4" x2="4" y1="22" y2="15"/>',
  arrowl: '<path d="m12 19-7-7 7-7"/><path d="M19 12H5"/>',
  arrowr: '<path d="M5 12h14"/><path d="m12 5 7 7-7 7"/>',
  play: '<polygon points="6 3 20 12 6 21 6 3"/>',
  checks: '<path d="m3 17 2 2 4-4"/><path d="m3 7 2 2 4-4"/><path d="M13 6h8"/><path d="M13 12h8"/><path d="M13 18h8"/>',
  hourglass: '<path d="M5 22h14"/><path d="M5 2h14"/><path d="M17 22v-4.172a2 2 0 0 0-.586-1.414L12 12l-4.414 4.414A2 2 0 0 0 7 17.828V22"/><path d="M7 2v4.172a2 2 0 0 0 .586 1.414L12 12l4.414-4.414A2 2 0 0 0 17 6.172V2"/>',
  award: '<path d="m15.477 12.89 1.515 8.526a.5.5 0 0 1-.81.47l-3.58-2.687a1 1 0 0 0-1.197 0l-3.586 2.686a.5.5 0 0 1-.81-.469l1.514-8.526"/><circle cx="12" cy="8" r="6"/>',
  trend: '<polyline points="22 7 13.5 15.5 8.5 10.5 2 17"/><polyline points="16 7 22 7 22 13"/>',
  folder: '<path d="M20 20a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.9a2 2 0 0 1-1.69-.9L9.6 3.9A2 2 0 0 0 7.93 3H4a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2Z"/>',
  image: '<rect width="18" height="18" x="3" y="3" rx="2"/><circle cx="9" cy="9" r="2"/><path d="m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21"/>',
  sigma: '<path d="M18 7V5a1 1 0 0 0-1-1H6.5a.5.5 0 0 0-.4.8l4.5 6a2 2 0 0 1 0 2.4l-4.5 6a.5.5 0 0 0 .4.8H17a1 1 0 0 0 1-1v-2"/>',
  sliders: '<line x1="21" x2="14" y1="4" y2="4"/><line x1="10" x2="3" y1="4" y2="4"/><line x1="21" x2="12" y1="12" y2="12"/><line x1="8" x2="3" y1="12" y2="12"/><line x1="21" x2="16" y1="20" y2="20"/><line x1="12" x2="3" y1="20" y2="20"/><line x1="14" x2="14" y1="2" y2="6"/><line x1="8" x2="8" y1="10" y2="14"/><line x1="16" x2="16" y1="18" y2="22"/>',
  calendar: '<path d="M8 2v4"/><path d="M16 2v4"/><rect width="18" height="18" x="3" y="4" rx="2"/><path d="M3 10h18"/>',
  user: '<path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>',
  layers: '<path d="m12.83 2.18a2 2 0 0 0-1.66 0L2.6 6.08a1 1 0 0 0 0 1.83l8.58 3.91a2 2 0 0 0 1.66 0l8.58-3.9a1 1 0 0 0 0-1.83Z"/><path d="m22 17.65-9.17 4.16a2 2 0 0 1-1.66 0L2 17.65"/><path d="m22 12.65-9.17 4.16a2 2 0 0 1-1.66 0L2 12.65"/>',
  history: '<path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/><path d="M12 7v5l4 2"/>',
  grid: '<rect width="7" height="7" x="3" y="3" rx="1"/><rect width="7" height="7" x="14" y="3" rx="1"/><rect width="7" height="7" x="14" y="14" rx="1"/><rect width="7" height="7" x="3" y="14" rx="1"/>',
  keyboard: '<path d="M10 8h.01"/><path d="M12 12h.01"/><path d="M14 8h.01"/><path d="M16 12h.01"/><path d="M18 8h.01"/><path d="M6 8h.01"/><path d="M7 16h10"/><path d="M8 12h.01"/><rect width="20" height="16" x="2" y="4" rx="2"/>',
  info: '<circle cx="12" cy="12" r="10"/><path d="M12 16v-4"/><path d="M12 8h.01"/>',
  db: '<ellipse cx="12" cy="5" rx="9" ry="3"/><path d="M3 5V19A9 3 0 0 0 21 19V5"/><path d="M3 12A9 3 0 0 0 21 12"/>',
  printer: '<path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"/><path d="M6 9V3a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v6"/><rect x="6" y="14" width="12" height="8" rx="1"/>',
  more: '<circle cx="12" cy="12" r="1"/><circle cx="12" cy="5" r="1"/><circle cx="12" cy="19" r="1"/>',
  ban: '<circle cx="12" cy="12" r="10"/><path d="m4.9 4.9 14.2 14.2"/>',
  undo: '<path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/>',
  userplus: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><line x1="19" x2="19" y1="8" y2="14"/><line x1="22" x2="16" y1="11" y2="11"/>',
  activity: '<path d="M22 12h-2.48a2 2 0 0 0-1.93 1.46l-2.35 8.36a.25.25 0 0 1-.48 0L9.24 2.18a.25.25 0 0 0-.48 0l-2.35 8.36A2 2 0 0 1 4.49 12H2"/>',
  star: '<polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/>',
  wifioff: '<path d="M12 20h.01"/><path d="M8.5 16.429a5 5 0 0 1 7 0"/><path d="M5 12.859a10 10 0 0 1 5.17-2.69"/><path d="M19 12.859a10 10 0 0 0-2.007-1.523"/><path d="M2 8.82a15 15 0 0 1 4.177-2.643"/><path d="M22 8.82a15 15 0 0 0-11.288-3.764"/><path d="m2 2 20 20"/>',
  pin: '<path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/>',
  target: '<circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="6"/><circle cx="12" cy="12" r="2"/>',
  dash: '<path d="M5 12h14"/>'
};
const ic = (n, c) => '<svg class="ic ' + (c || '') + '" viewBox="0 0 24 24" aria-hidden="true">' + (ICONS[n] || '') + '</svg>';

/* ---------- Penyimpanan aman (try/catch) ---------- */
const mkStore = st => ({
  get(k) { try { const v = window[st].getItem('cbt_' + k); return v === null ? null : JSON.parse(v); } catch (e) { return null; } },
  set(k, v) { try { window[st].setItem('cbt_' + k, JSON.stringify(v)); return true; } catch (e) { return false; } },
  del(k) { try { window[st].removeItem('cbt_' + k); } catch (e) { /* abaikan */ } }
});
const store = mkStore('localStorage');   // preferensi & cadangan jawaban ujian
const sess = mkStore('sessionStorage');  // token & cache boot (hilang saat tab ditutup)

/* ---------- State ---------- */
const S = {
  token: null, user: null, cfg: { appName: 'CBT Online', school: '', logo: '', kkm: 75, defaultBatas: 3, tahunAjaran: '', tahunList: [] },
  kelas: [], mapel: [], users: [], ujian: [], soal: [], riwayat: [], guruMapel: [], guruAkses: {}, jurusan: [], guruJur: {}, dash: null,
  hasil: null, hasilAt: 0, sUjian: [], sPeserta: [], sHasil: [], skew: 0, loaded: false
};
const UI = {};                 // state UI per halaman (filter, tab) agar tetap saat render ulang
const now = () => Date.now() + S.skew;
const syncClock = t => { if (t) S.skew = t - Date.now(); };
const isStaff = () => S.user && S.user.role !== 'siswa';
const can = (...roles) => S.user && roles.indexOf(S.user.role) >= 0;

/* ---------- Format ---------- */
const BLN = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
const p2 = n => String(n).padStart(2, '0');
const D = iso => { const d = new Date(iso); return isNaN(d) ? null : d; };
const fDate = iso => { const d = D(iso); return d ? d.getDate() + ' ' + BLN[d.getMonth()] + ' ' + d.getFullYear() : '–'; };
const fTime = iso => { const d = D(iso); return d ? p2(d.getHours()) + ':' + p2(d.getMinutes()) : '–'; };
const fDT = iso => { const d = D(iso); return d ? fDate(iso) + ', ' + fTime(iso) : '–'; };
const fDur = sec => { sec = Math.max(0, Math.round(sec || 0)); const m = Math.floor(sec / 60), s = sec % 60; return m >= 60 ? Math.floor(m / 60) + ' j ' + (m % 60) + ' mnt' : m + ' mnt ' + p2(s) + ' dtk'; };
const fClock = sec => { sec = Math.max(0, Math.floor(sec)); const h = Math.floor(sec / 3600), m = Math.floor(sec % 3600 / 60), s = sec % 60; return (h ? p2(h) + ':' : '') + p2(m) + ':' + p2(s); };
const fNum = n => (Number(n) || 0).toLocaleString('id-ID', { maximumFractionDigits: 1 });
const fScore = n => (Math.round((Number(n) || 0) * 10) / 10).toLocaleString('id-ID', { minimumFractionDigits: 1, maximumFractionDigits: 1 });
const toLocalInput = iso => { const d = D(iso); return d ? d.getFullYear() + '-' + p2(d.getMonth() + 1) + '-' + p2(d.getDate()) + 'T' + p2(d.getHours()) + ':' + p2(d.getMinutes()) : ''; };
const fromLocalInput = v => { const d = new Date(v); return isNaN(d) ? '' : d.toISOString(); };
const initials = n => String(n || '?').trim().split(/\s+/).slice(0, 2).map(w => w[0]).join('').toUpperCase();
const AVC = ['', 'av-peach', 'av-mint', 'av-info', 'av-rose'];
const avCls = n => { let h = 0; String(n || '').split('').forEach(c => h = (h * 31 + c.charCodeAt(0)) >>> 0); return AVC[h % AVC.length]; };
const avatar = (n, cls) => '<span class="avatar ' + (cls || '') + ' ' + avCls(n) + '">' + esc(initials(n)) + '</span>';
const greet = () => { const h = new Date().getHours(); return h < 11 ? 'Selamat pagi' : h < 15 ? 'Selamat siang' : h < 19 ? 'Selamat sore' : 'Selamat malam'; };

/* ---------- Lookup ---------- */
const mapelName = id => { const m = S.mapel.find(x => x.id === id); return m ? m.nama : '–'; };
const kelasNames = () => S.kelas.map(k => k.nama);
const userById = id => S.users.find(u => u.id === id);
const soalById = id => S.soal.find(s => s.id === id);
const ujianById = id => S.ujian.find(u => u.id === id);
const roleLabel = r => ({ admin: 'Administrator', guru: 'Guru', siswa: 'Siswa', kepsek: 'Kepala Sekolah' }[r] || r);
/** Kelas yang boleh dipilih untuk suatu mapel (admin: semua; guru: kelas yang diajar, kosong = semua). */
const kelasAllowed = mapelId => { const all = S.kelas.map(k => k.nama); if (!can('guru')) return all; const a = (S.guruAkses || {})[mapelId]; return a && a.length ? all.filter(k => a.indexOf(k) >= 0) : all; };
/** Jurusan (master) & jurusan yang boleh dipilih untuk suatu mapel (guru: sesuai penugasan, kosong = semua). */
const jurNames = () => (S.jurusan || []).map(j => j.nama);
const jurAllowed = mapelId => { const all = jurNames(); if (!can('guru')) return all; const a = (S.guruJur || {})[mapelId]; return a && a.length ? all.filter(j => a.indexOf(j) >= 0) : all; };
const jurTags = l => (Array.isArray(l) ? l : csv(l)).map(x => '<span class="tag gray">' + esc(x) + '</span>').join(' ');
const gkRule = v => Array.isArray(v) ? { k: v, j: [] } : (v && typeof v === 'object' ? { k: Array.isArray(v.k) ? v.k : [], j: Array.isArray(v.j) ? v.j : [] } : { k: [], j: [] });
/* Guru hanya melihat mapel yang diampunya (mapel yang sedang terpilih tetap ikut agar data lama tidak hilang) */
const myMapel = sel => S.mapel.filter(m => !can('guru') || !S.guruMapel.length || S.guruMapel.indexOf(m.id) >= 0 || m.id === sel);
const mapelOptions = (sel, all, onlyMine) => (all ? '<option value="">' + esc(all) + '</option>' : '') + myMapel(sel).map(m => '<option value="' + m.id + '"' + (m.id === sel ? ' selected' : '') + '>' + esc(m.nama) + '</option>').join('');
/* ---------- Tahun pelajaran yang sedang dilihat (global untuk Siswa, Ujian, Hasil, Laporan) ---------- */
const taAll = () => { const l = (S.cfg.tahunList || []).slice(); if (S.cfg.tahunAjaran && l.indexOf(S.cfg.tahunAjaran) < 0) l.push(S.cfg.tahunAjaran); return l.sort().reverse(); };
const tv = () => (UI.tv === undefined || UI.tv === null ? (S.cfg.tahunAjaran || '') : UI.tv);   // '' = semua tahun
const inTv = o => !tv() || !o.tahun || o.tahun === tv();
const tvSelect = () => '<select class="select" style="width:auto;min-width:150px;font-weight:600" data-ch="thView" aria-label="Tahun pelajaran"><option value="">Semua Tahun</option>' + taAll().map(t => '<option value="' + esc(t) + '"' + (t === tv() ? ' selected' : '') + '>TP ' + esc(t) + (t === S.cfg.tahunAjaran ? ' (aktif)' : '') + '</option>').join('') + '</select>';
/* Guru hanya melihat kelas yang diajarnya (gabungan semua mapel pengampu; mapel tanpa batasan kelas = semua kelas) */
const myKelas = sel => { const all = S.kelas.map(k => k.nama); if (!can('guru') || !S.guruMapel.length) return all; const u = {}; for (const m of S.guruMapel) { const a = (S.guruAkses || {})[m]; if (!a || !a.length) return all; a.forEach(k => { u[k] = 1; }); } return all.filter(k => u[k] || k === sel); };
const kelasOptions = (sel, all) => (all ? '<option value="">' + esc(all) + '</option>' : '') + myKelas(sel).map(k => ({ nama: k })).map(k => '<option' + (k.nama === sel ? ' selected' : '') + '>' + esc(k.nama) + '</option>').join('');

/* Status ujian (staf) */
function ujianState(u) {
  const n = now(), a = new Date(u.mulai).getTime(), b = new Date(u.selesai).getTime();
  if (u.status === 'draft') return 'draft';
  if (u.status === 'ditutup') return 'ditutup';
  return n < a ? 'terjadwal' : n < b ? 'berlangsung' : 'berakhir';
}
const STATE_PILL = { draft: ['Draft', ''], terjadwal: ['Terjadwal', 'p-info'], berlangsung: ['Berlangsung', 'p-ok'], berakhir: ['Berakhir', 'p-peach'], ditutup: ['Ditutup', ''] };
const statePill = s => { const p = STATE_PILL[s] || [s, '']; return '<span class="pill ' + p[1] + '">' + (s === 'berlangsung' ? '<i class="dot"></i>' : '') + p[0] + '</span>'; };
const lulusOf = skor => skor >= S.cfg.kkm;

/* ---------- Loader (progress bar tipis) ---------- */
let loadN = 0, loadT = null;
function loadBar(d) {
  const el = $('#topload'); if (!el) return;
  loadN = Math.max(0, loadN + d);
  clearTimeout(loadT);
  if (loadN > 0) { el.classList.add('on'); el.style.width = '70%'; }
  else { el.style.width = '100%'; loadT = setTimeout(() => { el.classList.remove('on'); el.style.width = '0'; }, 220); }
}

/* ---------- RPC (fetch → Google Apps Script REST API, gas-pro-api) ----------
 * POST wajib text/plain agar tidak memicu CORS preflight yang ditolak GAS. */
const NO_RETRY = { apiImporSoal: 1, apiImporUsers: 1, apiCatatImpor: 1, apiUploadGambar: 1, apiUploadLogo: 1, apiCatatPelanggaran: 1, apiPesertaAksi: 1, apiLogin: 1, apiSave: 1, apiDelete: 1, apiGenerateToken: 1 };
const SILENT = { apiWarm: 1, apiPulse: 1, apiSnap: 1, apiLive: 1, apiSimpanJawaban: 1, apiStatusPeserta: 1, apiMonitor: 1, apiCatatPelanggaran: 1 };
const SLOW = { apiExportSoalUjian: 1, apiImporSoal: 1, apiImporUsers: 1, apiUploadGambar: 1, apiUploadLogo: 1, apiHasil: 1, apiBootstrap: 1 };
const apiUrl = () => String((window.CBT_CONFIG && window.CBT_CONFIG.GAS_URL) || '').trim();
function rpc(fn) {
  const args = Array.prototype.slice.call(arguments, 1).map(a => a === undefined ? '' : a);
  return new Promise((resolve, reject) => {
    const url = apiUrl();
    if (!/^https:\/\/script\.google\.com\/macros\/s\/[\w-]+\/exec/.test(url)) { const e = new Error('Alamat server (GAS_URL) belum diisi di js/config.js.'); e.code = 'NET'; return reject(e); }
    let tries = 0, authTried = false;
    const call = () => {
      tries++;
      if (!SILENT[fn]) loadBar(1);
      const ctl = typeof AbortController !== 'undefined' ? new AbortController() : null, to = ctl ? setTimeout(() => ctl.abort(), SLOW[fn] ? 120000 : 45000) : 0;
      fetch(url, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify({ fn: fn, args: args }), redirect: 'follow', signal: ctl ? ctl.signal : undefined })
        .then(r => r.text())
        .then(txt => {
          clearTimeout(to); if (!SILENT[fn]) loadBar(-1);
          let out; try { out = JSON.parse(txt); } catch (x) { const e = new Error('Server tidak mengembalikan data yang valid. Pastikan deployment Apps Script diatur "Siapa yang memiliki akses: Siapa saja" dan memakai URL /exec terbaru.'); e.code = 'NET'; return reject(e); }
          if (out && out.success) return resolve(out.data);
          const e = new Error((out && out.message) || 'Terjadi kesalahan pada server.');
          e.code = (out && out.code) || 'ERR';
          if (e.code === 'AUTH' && fn !== 'apiLogin' && !authTried) { authTried = true; return setTimeout(call, 700); } // antisipasi kegagalan sesaat di server: ulangi sekali sebelum keluar
          if (e.code === 'AUTH') authLost(e.message);
          reject(e);
        })
        .catch(err => {
          clearTimeout(to); if (!SILENT[fn]) loadBar(-1);
          if (tries < 2 && !NO_RETRY[fn]) return setTimeout(call, 350);
          const e = new Error('Koneksi bermasalah atau server sibuk. Coba lagi sesaat lagi.');
          e.code = 'NET'; e.raw = err && err.message ? String(err.message) : ''; reject(e);
        });
    };
    call();
  });
}
const call = (fn, ...a) => rpc(fn, S.token, ...a);

/* ---------- Toast ---------- */
function toast(type, title, msg, ms) {
  const box = $('#toasts'); if (!box) return;
  const el = document.createElement('div');
  el.className = 'toast ' + type; el.setAttribute('role', type === 'err' ? 'alert' : 'status');
  el.innerHTML = ic(type === 'ok' ? 'checkc' : type === 'err' ? 'xc' : type === 'warn' ? 'warn' : 'info') + '<div class="grow"><b>' + esc(title) + '</b>' + (msg ? '<span>' + esc(msg) + '</span>' : '') + '</div>';
  box.appendChild(el);
  while (box.children.length > 4) box.removeChild(box.firstChild);
  setTimeout(() => { el.style.opacity = '0'; el.style.transition = 'opacity .25s'; setTimeout(() => el.remove(), 260); }, ms || (type === 'err' ? 6000 : 3200));
}
const ok = (t, m) => toast('ok', t, m);
const fail = (e, t) => toast('err', t || 'Gagal', e && e.message ? e.message : String(e));

/* ---------- Modal ---------- */
const MODALS = [];
function openModal(o) {
  const back = document.createElement('div');
  back.className = 'modal-back'; back.setAttribute('role', 'dialog'); back.setAttribute('aria-modal', 'true');
  back.innerHTML = '<div class="modal ' + (o.size || '') + '">' + (o.top ? '<div class="modal-top"></div>' : '') +
    '<div class="modal-head">' + (o.icon ? '<div class="modal-ic">' + ic(o.icon, 's24') + '</div>' : '') + '<div class="grow"><h2>' + esc(o.title || '') + '</h2>' + (o.sub ? '<div class="muted small">' + esc(o.sub) + '</div>' : '') + '</div>' +
    (o.noClose ? '' : '<button class="btn-ic sm" data-a="mClose" aria-label="Tutup">' + ic('x', 's16') + '</button>') + '</div>' +
    '<div class="modal-body">' + (o.body || '') + '</div>' + (o.foot ? '<div class="modal-foot">' + o.foot + '</div>' : '') + '</div>';
  back.addEventListener('mousedown', e => { if (e.target === back && !o.noClose && !o.sticky) h.close(); });
  $('#modals').appendChild(back);
  const h = { el: back, body: $('.modal-body', back), close(v) { const i = MODALS.indexOf(h); if (i >= 0) MODALS.splice(i, 1); back.remove(); if (o.onClose) o.onClose(v); }, set(html) { $('.modal-body', back).innerHTML = html; } };
  MODALS.push(h);
  back._h = h;
  setTimeout(() => { const f = $('[autofocus],input:not([type=checkbox]):not([type=hidden]),textarea,select', back); if (f && o.focus !== false && window.innerWidth > 720) f.focus(); }, 30);
  if (o.onOpen) o.onOpen(h);
  return h;
}
const topModal = () => MODALS[MODALS.length - 1];
function confirmBox(o) {
  return new Promise(res => {
    let done = false;
    const h = openModal({
      title: o.title || 'Konfirmasi', icon: o.icon || (o.danger ? 'warn' : 'info'), size: 'sm', sticky: true,
      body: '<div class="muted" style="font-size:14px">' + (o.html || esc(o.msg || '')) + '</div>',
      foot: '<button class="btn btn-outline" data-a="mCancel">' + esc(o.cancel || 'Batal') + '</button><button class="btn ' + (o.danger ? 'btn-danger' : 'btn-primary') + '" data-a="mOk">' + esc(o.ok || 'Ya, lanjutkan') + '</button>',
      onClose() { if (!done) { done = true; res(false); } }
    });
    h._ok = () => { done = true; h.close(); res(true); };
  });
}

/* ---------- Registri aksi (delegasi event) ---------- */
const ACT = {}, INP = {}, CHG = {}, KEY = [];
document.addEventListener('click', e => {
  const t = e.target.closest('[data-a]');
  if (!t) { closePops(e); return; }
  const f = ACT[t.dataset.a];
  if (f) { if (t.tagName === 'A') e.preventDefault(); f(t, e); }
  closePops(e, t);
});
document.addEventListener('input', e => { const t = e.target.closest('[data-in]'); if (t && INP[t.dataset.in]) INP[t.dataset.in](t, e); });
document.addEventListener('change', e => { const t = e.target.closest('[data-ch]'); if (t && CHG[t.dataset.ch]) CHG[t.dataset.ch](t, e); });
document.addEventListener('keydown', e => {
  if (e.key === 'Escape') { const m = topModal(); if (m && !m.el.querySelector('[data-a=mNoEsc]')) { const b = m.el.querySelector('[data-a=mClose],[data-a=mCancel]'); if (b) b.click(); } }
  KEY.forEach(f => f(e));
});
ACT.mClose = (el) => { const b = el.closest('.modal-back'); b && b._h && b._h.close(); };
ACT.mCancel = (el) => { const b = el.closest('.modal-back'); b && b._h && b._h.close(); };
ACT.mOk = (el) => { const b = el.closest('.modal-back'); b && b._h && b._h._ok && b._h._ok(); };
function closePops(e, t) { $$('.pop,.search-pop').forEach(p => { if (!p.contains(e.target) && !(t && t.dataset.pop === p.id)) p.classList.add('hidden'); }); }
function formVals(root) {
  const o = {};
  $$('[name]', root).forEach(el => {
    if (el.type === 'checkbox') { if (el.classList.contains('multi')) { (o[el.name] = o[el.name] || []); if (el.checked) o[el.name].push(el.value); } else o[el.name] = el.checked; }
    else if (el.type === 'radio') { if (el.checked) o[el.name] = el.value; }
    else o[el.name] = el.value;
  });
  return o;
}
function setErr(root, name, msg) {
  const el = $('[name="' + name + '"]', root); if (!el) return;
  el.classList.toggle('bad', !!msg);
  const f = el.closest('.field'); if (!f) return;
  let m = $('.err-t', f);
  if (msg) { if (!m) { m = document.createElement('div'); m.className = 'err-t'; f.appendChild(m); } m.textContent = msg; } else if (m) m.remove();
}
function copyText(txt) {
  const done = () => ok('Disalin', txt.length > 40 ? '' : txt);
  try { if (navigator.clipboard && navigator.clipboard.writeText) return navigator.clipboard.writeText(txt).then(done, () => legacyCopy(txt, done)); } catch (e) { /* lanjut */ }
  legacyCopy(txt, done);
}
function legacyCopy(txt, done) { const t = document.createElement('textarea'); t.value = txt; t.style.cssText = 'position:fixed;opacity:0'; document.body.appendChild(t); t.select(); try { document.execCommand('copy'); done(); } catch (e) { toast('warn', 'Salin manual', txt); } t.remove(); }

/* ---------- Tabel generik (render parsial: fokus input aman) ---------- */
const TBL = {}, TS = {};
function regTable(id, cfg) { TBL[id] = cfg; TS[id] = TS[id] || { page: 1, per: cfg.per || 10, sel: new Set() }; if (cfg.per && !TS[id].perSet) TS[id].per = cfg.per; }
function tblSel(id) { return Array.from(TS[id].sel); }
function drawTable(id, keepPage) {
  const cfg = TBL[id], st = TS[id], host = document.getElementById('tbl-' + id);
  if (!cfg || !host) return;
  const rows = cfg.rows();
  const total = rows.length, per = st.per, pages = Math.max(1, Math.ceil(total / per));
  if (!keepPage && st.lastQ !== cfg.key) { st.page = 1; }
  st.lastQ = cfg.key; st.page = clamp(st.page, 1, pages);
  const from = (st.page - 1) * per, slice = rows.slice(from, from + per);
  const ids = new Set(rows.map(r => cfg.id(r)));
  st.sel.forEach(x => { if (!ids.has(x)) st.sel.delete(x); });
  if (!total) { host.innerHTML = cfg.empty ? emptyState(cfg.empty) : emptyState({ icon: 'search', title: 'Tidak ada data', msg: 'Data belum tersedia.' }); cfg.onSel && cfg.onSel([]); return; }
  const allOn = slice.length && slice.every(r => st.sel.has(cfg.id(r)));
  let h = '<div class="tbl-wrap"><table class="tbl"><thead><tr>' + (cfg.sel ? '<th class="w-chk"><input type="checkbox" class="cb" data-a="tblAll" data-t="' + id + '" aria-label="Pilih semua"' + (allOn ? ' checked' : '') + '></th>' : '') +
    cfg.cols.map(c => '<th class="' + (c.cls || '') + '">' + (c.h || '') + '</th>').join('') + '</tr></thead><tbody>';
  slice.forEach(r => {
    const rid = cfg.id(r);
    h += '<tr class="' + (st.sel.has(rid) ? 'sel ' : '') + (cfg.rowCls ? cfg.rowCls(r) : '') + '"' + (cfg.rowA ? ' data-a="' + cfg.rowA + '" data-id="' + esc(rid) + '" style="cursor:pointer"' : '') + '>' +
      (cfg.sel ? '<td class="w-chk"><input type="checkbox" class="cb" data-a="tblOne" data-t="' + id + '" data-id="' + esc(rid) + '" aria-label="Pilih baris"' + (st.sel.has(rid) ? ' checked' : '') + '></td>' : '') +
      cfg.cols.map(c => '<td class="' + (c.cls || '') + '">' + c.c(r) + '</td>').join('') + '</tr>';
  });
  h += '</tbody></table></div><div class="tbl-foot"><div class="row wrap g12"><span>Menampilkan <b>' + (from + 1) + '</b>–<b>' + (from + slice.length) + '</b> dari <b>' + fNum(total) + '</b> ' + (cfg.unit || 'entri') + '</span>' +
    '<label class="row g8 hide-m">Baris per halaman <select class="select" style="min-height:34px;width:76px;padding:4px 28px 4px 10px" data-ch="tblPer" data-t="' + id + '">' + [5, 10, 25, 50].map(n => '<option' + (n === per ? ' selected' : '') + '>' + n + '</option>').join('') + '</select></label></div>' +
    '<div class="pager">' + pagerHtml(id, st.page, pages) + '</div></div>';
  host.innerHTML = h;
  if (cfg.math) upgradeMath(host);
  cfg.onSel && cfg.onSel(Array.from(st.sel));
}
function pagerHtml(id, p, n) {
  const b = (l, to, dis, on) => '<button class="pg' + (on ? ' on' : '') + '" data-a="tblPg" data-t="' + id + '" data-p="' + to + '"' + (dis ? ' disabled' : '') + '>' + l + '</button>';
  let h = b(ic('left', 's16'), p - 1, p <= 1);
  const set = new Set([1, n, p, p - 1, p + 1]); let last = 0;
  Array.from(set).filter(x => x >= 1 && x <= n).sort((a, c) => a - c).forEach(x => { if (x - last > 1) h += '<span class="faint">…</span>'; h += b(x, x, false, x === p); last = x; });
  return h + b(ic('right', 's16'), p + 1, p >= n);
}
ACT.tblPg = el => { TS[el.dataset.t].page = +el.dataset.p; drawTable(el.dataset.t, true); };
CHG.tblPer = el => { const s = TS[el.dataset.t]; s.per = +el.value; s.perSet = 1; s.page = 1; drawTable(el.dataset.t, true); };
ACT.tblAll = el => {
  const id = el.dataset.t, cfg = TBL[id], st = TS[id]; const rows = cfg.rows().slice((st.page - 1) * st.per, st.page * st.per);
  rows.forEach(r => el.checked ? st.sel.add(cfg.id(r)) : st.sel.delete(cfg.id(r))); drawTable(id, true);
};
ACT.tblOne = el => { const st = TS[el.dataset.t]; el.checked ? st.sel.add(el.dataset.id) : st.sel.delete(el.dataset.id); drawTable(el.dataset.t, true); };
function emptyState(o) {
  return '<div class="empty"><div class="ill">' + ic(o.icon || 'search', 's32') + '</div><b>' + esc(o.title || 'Belum ada data') + '</b><span>' + esc(o.msg || '') + '</span>' + (o.btn ? '<button class="btn btn-primary mt8" data-a="' + o.btn.a + '">' + (o.btn.icon ? ic(o.btn.icon, 's16') : '') + esc(o.btn.t) + '</button>' : '') + '</div>';
}
const pageHead = (title, sub, actions, crumb) => '<div class="page-head"><div class="grow">' + (crumb ? '<div class="crumb">' + crumb + '</div>' : '') + '<h1>' + esc(title) + '</h1>' + (sub ? '<p>' + sub + '</p>' : '') + '</div>' + (actions ? '<div class="row wrap g8">' + actions + '</div>' : '') + '</div>';
const statCard = (tone, label, val, sub, icon, extra) => '<div class="stat t-' + tone + '"><div class="stat-top"><div class="stat-label">' + label + '</div>' + (icon ? '<div class="stat-ico">' + ic(icon) + '</div>' : '') + '</div><div class="stat-val">' + val + '</div>' + (sub ? '<div class="stat-sub">' + sub + '</div>' : '') + (extra || '') + '</div>';
const skeleton = (n) => Array.from({ length: n || 3 }, () => '<div class="sk" style="height:84px;margin-bottom:12px"></div>').join('');

/* ---------- Unduhan berkas (iframe-safe) ---------- */
function downloadBlob(blob, name) {
  try {
    const a = document.createElement('a'); const url = URL.createObjectURL(blob);
    a.href = url; a.download = name; a.style.display = 'none'; document.body.appendChild(a); a.click();
    setTimeout(() => { a.remove(); URL.revokeObjectURL(url); }, 4000);
    ok('Berkas diunduh', name);
  } catch (e) { fail(e, 'Gagal mengunduh'); }
}

/* ==== 10-rich ==== */
/* =====================================================================
 * Teks kaya: rumus LaTeX ($...$ / $$...$$), gambar ![alt](https://...), **tebal**, *miring*
 * KaTeX dimuat non-blokir dari CDN; sebelum/sesudahnya renderer TeX-lite bawaan
 * menjamin rumus tetap terbaca (HP lambat, jaringan sekolah membatasi CDN, dsb.).
 * ===================================================================== */
const SYM = {
  alpha: 'α', beta: 'β', gamma: 'γ', delta: 'δ', epsilon: 'ε', theta: 'θ', lambda: 'λ', mu: 'μ', pi: 'π', rho: 'ρ', sigma: 'σ', tau: 'τ', phi: 'φ', omega: 'ω', Delta: 'Δ', Sigma: 'Σ', Omega: 'Ω', Pi: 'Π', Theta: 'Θ', Phi: 'Φ',
  le: '≤', leq: '≤', ge: '≥', geq: '≥', ne: '≠', neq: '≠', approx: '≈', equiv: '≡', times: '×', div: '÷', cdot: '·', pm: '±', mp: '∓', infty: '∞', sum: '∑', prod: '∏', int: '∫', partial: '∂', nabla: '∇',
  to: '→', rightarrow: '→', leftarrow: '←', Rightarrow: '⇒', Leftarrow: '⇐', leftrightarrow: '↔', Leftrightarrow: '⇔', in: '∈', notin: '∉', subset: '⊂', subseteq: '⊆', cup: '∪', cap: '∩', forall: '∀', exists: '∃', emptyset: '∅',
  degree: '°', circ: '°', angle: '∠', triangle: '△', ldots: '…', cdots: '⋯', dots: '…', lt: '<', gt: '>', perp: '⊥', parallel: '∥', therefore: '∴', neg: '¬', land: '∧', lor: '∨', mid: '|', prime: '′',
  log: 'log', ln: 'ln', sin: 'sin', cos: 'cos', tan: 'tan', cot: 'cot', sec: 'sec', csc: 'csc', lim: 'lim', max: 'max', min: 'min', det: 'det', exp: 'exp', arcsin: 'arcsin', arccos: 'arccos', arctan: 'arctan',
  ' ': ' ', ',': ' ', ';': ' ', ':': ' ', '!': '', quad: '  ', qquad: '    ', '{': '{', '}': '}', '%': '%', '&': '&amp;', '#': '#', '_': '_', '$': '$'
};
const OPN = { log: 1, ln: 1, sin: 1, cos: 1, tan: 1, cot: 1, sec: 1, csc: 1, lim: 1, max: 1, min: 1, det: 1, exp: 1, arcsin: 1, arccos: 1, arctan: 1 };
function texLite(src) {
  let i = 0, lastEnv = -1; const s = String(src);
  const peek = () => s[i];
  function name() { let j = i; while (j < s.length && /[a-zA-Z]/.test(s[j])) j++; if (j === i) { const c = s[i] || ''; i++; return c; } const n = s.slice(i, j); i = j; return n; }
  function group() { // baca {…} atau satu token
    while (s[i] === ' ') i++;
    if (s[i] === '{') { i++; const h = parse('}'); if (s[i] === '}') i++; return h; }
    if (s[i] === '\\') { return command(); }
    const c = s[i++] || ''; return esc(c);
  }
  function raw() { // teks mentah dalam {…}
    while (s[i] === ' ') i++;
    if (s[i] !== '{') return s[i++] || '';
    let d = 0, j = i; for (; j < s.length; j++) { if (s[j] === '{') d++; else if (s[j] === '}') { d--; if (!d) break; } }
    const t = s.slice(i + 1, j); i = j + 1; return t;
  }
  function command() {
    const st = i; i++; const n = name();
    if (n === 'frac' || n === 'dfrac' || n === 'tfrac') { const a = group(), b = group(); return '<span class="tl-frac"><span>' + a + '</span><span>' + b + '</span></span>'; }
    if (n === 'sqrt') { let idx = ''; if (s[i] === '[') { const j = s.indexOf(']', i); idx = '<sup>' + esc(s.slice(i + 1, j)) + '</sup>'; i = j + 1; } const b = group(); return idx + '√<span class="tl-sqrt">' + b + '</span>'; }
    if (n === 'text' || n === 'mathrm' || n === 'operatorname' || n === 'mathbf' || n === 'textbf' || n === 'mbox') { const t = esc(raw()); return n.indexOf('bf') >= 0 ? '<b>' + t + '</b>' : t; }
    if (n === 'left' && /^\s*[\[(|{.]\s*\\begin/.test(s.slice(i))) { i++; return ''; }
    if (n === 'right' && lastEnv >= 0 && s.slice(lastEnv, st).trim() === '' && /^\s*[\])|}.]/.test(s.slice(i))) { i++; return ''; }
    if (n === 'left' || n === 'right') { let c = s[i++] || ''; if (c === '\\') { c = s[i++] || ''; if (c === '{') return '{'; if (c === '}') return '}'; if (c === '|') return '‖'; return ''; } return c === '.' ? '' : esc(c); }
    if (n === 'overline' || n === 'bar') return '<span style="text-decoration:overline">' + group() + '</span>';
    if (n === 'vec') return group() + '⃗';
    if (n === 'hat') return group() + '̂';
    if (n === 'underline') return '<u>' + group() + '</u>';
    if (n === 'binom') { const a = group(), b = group(); return '<span class="tl-frac"><span>' + a + '</span><span>' + b + '</span></span>'; }
    if (n === 'begin') {
      const env = raw(); if ((env === 'array' || env === 'subarray') && s[i] === '{') group(); const endTag = '\\end{' + env + '}'; const j = s.indexOf(endTag, i);
      const body = s.slice(i, j < 0 ? s.length : j); i = j < 0 ? s.length : j + endTag.length; lastEnv = i;
      const rows = body.split(/\\\\/).map(r => r.trim()).filter(r => r !== '').map(r => r.split('&').map(c => '<span>' + texLite(c.trim()) + '</span>'));
      const cols = Math.max.apply(null, rows.map(r => r.length).concat([1]));
      const br = env === 'pmatrix' ? 'border-radius:12px;' : env === 'vmatrix' ? 'border-radius:0;' : 'border-radius:3px;';
      return '<span class="tl-mat" style="grid-template-columns:repeat(' + cols + ',auto);' + br + '">' + rows.map(r => { while (r.length < cols) r.push('<span></span>'); return r.join(''); }).join('') + '</span>';
    }
    if (n === '\\' || n === 'cr') return '<br>';
    if (n in SYM) return OPN[n] ? '<span style="margin:0 2px">' + SYM[n] + '</span>' : SYM[n];
    return esc(n);
  }
  function parse(stop) {
    let h = '';
    while (i < s.length && s[i] !== stop) {
      const c = s[i];
      if (c === '\\') h += command();
      else if (c === '{') { i++; h += parse('}'); if (s[i] === '}') i++; }
      else if (c === '^') { i++; h += '<sup>' + group() + '</sup>'; }
      else if (c === '_') { i++; h += '<sub>' + group() + '</sub>'; }
      else if (c === '}') { i++; }
      else { h += esc(c); i++; }
    }
    return h;
  }
  try { return parse(''); } catch (e) { return esc(s); }
}

const KX = { state: 0 };
function loadKatex() {
  if (KX.state || window.katex) { KX.state = window.katex ? 2 : KX.state; return; }
  KX.state = 1;
  try {
    const base = 'https://cdnjs.cloudflare.com/ajax/libs/KaTeX/0.16.9/';
    const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = base + 'katex.min.css'; document.head.appendChild(l);
    const sc = document.createElement('script'); sc.src = base + 'katex.min.js'; sc.async = true; sc.defer = true;
    sc.onload = () => { KX.state = 2; upgradeMath(document); };
    sc.onerror = () => { KX.state = 3; };
    document.head.appendChild(sc);
  } catch (e) { KX.state = 3; }
}
function upgradeMath(root) {
  if (!window.katex) return;
  $$('.tex:not([data-k])', root || document).forEach(el => {
    try { el.innerHTML = katex.renderToString(el.getAttribute('data-tex'), { throwOnError: true, displayMode: el.dataset.d === '1', strict: 'ignore', trust: false }); el.dataset.k = '1'; }
    catch (e) { el.dataset.k = '0'; }
  });
}
const RICH_RE = /\\\$|\$\$([\s\S]+?)\$\$|\$([^$\n]+?)\$|!\[([^\]]*)\]\((https:\/\/[^\s)]+)\)|\*\*([^*\n]+)\*\*|\*([^\s*](?:[^*\n]*[^\s*])?)\*/g;
/* ---------- Tabel di dalam soal (sintaks pipa seperti Markdown) ----------
   | Nama | Nilai |        <- baris judul (jika diikuti baris pemisah)
   | --- | ---: |         <- pemisah: :--- kiri, :---: tengah, ---: kanan
   | Ani  | 80    |
   Isi sel boleh berupa teks, rumus $...$, gambar ![..](https://..), **tebal**, dan <br> untuk baris baru. */
const QT = {};
QT.SEP = /^:?-{2,}:?$/;
QT.isRow = l => /^\s*\|.*\|\s*$/.test(l) && l.trim().length >= 3;
QT.cells = line => {
  let s = line.trim().slice(1); if (s.endsWith('|') && !s.endsWith('\\|')) s = s.slice(0, -1);
  const out = []; let cur = '', m = false;
  for (let i = 0; i < s.length; i++) {
    const c = s[i];
    if (c === '\\' && s[i + 1] === '|' && !m) { cur += '|'; i++; continue; }
    if (c === '$' && s[i - 1] !== '\\') { m = !m; cur += c; continue; }
    if (c === '|' && !m) { out.push(cur.trim()); cur = ''; continue; }
    cur += c;
  }
  out.push(cur.trim()); return out;
};
QT.split = text => {
  const lines = String(text === undefined || text === null ? '' : text).replace(/\r\n?/g, '\n').split('\n'), out = []; let buf = [], inD = false, i = 0;
  const flush = () => { const v = buf.join('\n').replace(/^\n+|\n+$/g, ''); if (v.trim()) out.push({ t: 'p', v: v }); buf = []; };
  while (i < lines.length) {
    const l = lines[i];
    if (!inD && QT.isRow(l)) {
      let j = i; const rows = [];
      while (j < lines.length && QT.isRow(lines[j])) { rows.push(QT.cells(lines[j])); j++; }
      let head = false, align = [], data = rows;
      if (rows.length >= 2 && rows[1].every(c => QT.SEP.test(c))) { head = true; align = rows[1].map(c => /^:.*:$/.test(c) ? 'center' : /:$/.test(c) ? 'right' : /^:/.test(c) ? 'left' : ''); data = [rows[0]].concat(rows.slice(2)); }
      if (data.length >= 2 || head) {
        flush(); const n = Math.max.apply(null, data.map(r => r.length));
        data = data.map(r => { r = r.slice(); while (r.length < n) r.push(''); return r; });
        out.push({ t: 'tbl', head: head, align: align, rows: data }); i = j; continue;
      }
    }
    const dm = l.match(/\$\$/g); if (dm && dm.length % 2) inD = !inD;
    buf.push(l); i++;
  }
  flush(); return out;
};
QT.hasTable = text => String(text || '').indexOf('|') >= 0 && QT.split(text).some(b => b.t === 'tbl');
QT.escp = c => { let o = '', m = false; String(c === undefined || c === null ? '' : c).replace(/\r?\n/g, '<br>').split('').forEach((ch, i, a) => { if (ch === '$' && a[i - 1] !== '\\') m = !m; o += ch === '|' && !m ? '\\|' : ch; }); return o; };
QT.md = (rows, head, align) => {
  const n = Math.max.apply(null, rows.map(r => r.length)), out = [];
  rows.forEach((r, i) => {
    out.push('| ' + r.map(QT.escp).join(' | ') + ' |');
    if (i === 0 && head) out.push('|' + Array.from({ length: n }, (_, k) => { const a = (align && align[k]) || ''; return a === 'center' ? ' :---: ' : a === 'right' ? ' ---: ' : a === 'left' ? ' :--- ' : ' --- '; }).join('|') + '|');
  });
  return out.join('\n');
};
QT.html = b => {
  const al = k => b.align && b.align[k] ? ' style="text-align:' + b.align[k] + '"' : '', cell = c => richInline(String(c).replace(/<br\s*\/?>/gi, '\n'));
  return '<div class="q-table"><table>' + (b.head ? '<thead><tr>' + b.rows[0].map((c, k) => '<th' + al(k) + '>' + cell(c) + '</th>').join('') + '</tr></thead>' : '') +
    '<tbody>' + b.rows.slice(b.head ? 1 : 0).map(r => '<tr>' + r.map((c, k) => '<td' + al(k) + '>' + cell(c) + '</td>').join('') + '</tr>').join('') + '</tbody></table></div>';
};
function rich(text) {
  const src = String(text === undefined || text === null ? '' : text).trim();
  if (src.indexOf('|') < 0) return richInline(src);
  const bl = QT.split(src);
  if (!bl.some(b => b.t === 'tbl')) return richInline(src);
  return bl.map(b => b.t === 'tbl' ? QT.html(b) : richInline(b.v)).join('');
}
function richInline(text) {
  let src = String(text === undefined || text === null ? '' : text).trim();
  if (/^https:\/\/(drive\.google\.com\/thumbnail\?\S+|\S+\.(png|jpe?g|gif|webp)(\?\S*)?)$/i.test(src)) src = '![gambar](' + src + ')'; // URL gambar polos
  let out = '', last = 0, m;
  const plain = t => esc(t).replace(/\n/g, '<br>');
  RICH_RE.lastIndex = 0;
  while ((m = RICH_RE.exec(src))) {
    out += plain(src.slice(last, m.index)); last = m.index + m[0].length;
    if (m[0] === '\\$') out += '$';
    else if (m[1] !== undefined || m[2] !== undefined) {
      const tex = (m[1] !== undefined ? m[1] : m[2]).trim(), block = m[1] !== undefined;
      out += '<span class="tex' + (block ? ' block' : '') + '" data-tex="' + esc(tex) + '" data-d="' + (block ? 1 : 0) + '">' + texLite(tex) + '</span>';
    } else if (m[4]) out += '<img class="rich-img" src="' + esc(m[4]) + '" alt="' + esc(m[3]) + '" loading="lazy" referrerpolicy="no-referrer">';
    else if (m[5]) out += '<b>' + esc(m[5]) + '</b>';
    else if (m[6]) { const li = RICH_RE.lastIndex; out += '<i>' + richInline(m[6]) + '</i>'; RICH_RE.lastIndex = li; }
  }
  out += plain(src.slice(last));
  return out;
}
// Teks polos untuk pratinjau ringkas (hapus penanda rumus/gambar)
const plainText0 = t => (QT.hasTable(t) ? QT.split(t).map(b => b.t === 'tbl' ? ' [tabel] ' : b.v).join(' ') : String(t || '')).replace(/!\[[^\]]*\]\([^)]*\)/g, '[gambar]').replace(/\$\$?([^$]+)\$\$?/g, (a, b) => b.replace(/\\[a-zA-Z]+/g, ' ').replace(/[{}]/g, '')).replace(/\*\*/g, '').replace(/\*([^\s*](?:[^*\n]*[^\s*])?)\*/g, '$1');
/* ---- Wacana (bahan bacaan): disimpan di kolom teks dengan penanda, tanpa mengubah skema database ---- */
const WAC_MARK = '[[PERTANYAAN]]';
const wacSplit = t => { t = String(t || ''); const i = t.indexOf(WAC_MARK); return i < 0 ? { w: '', q: t } : { w: t.slice(0, i).trim(), q: t.slice(i + WAC_MARK.length).trim() }; };
const wacJoin = (w, q) => String(w || '').trim() ? String(w).trim() + '\n\n' + WAC_MARK + '\n\n' + String(q || '').trim() : String(q || '').trim();
const flatTeks = t => { const p = wacSplit(t); return p.w ? p.w + '\n\n' + p.q : p.q; };
const plainText = t => plainText0(flatTeks(t));
/** Susun isi soal: tanpa wacana = satu kolom; dengan wacana = dua kolom (kiri: wacana + gambar, kanan: pertanyaan + jawaban). */
function qBody(s, inner, alt, hdr) {
  const sp = wacSplit(s.teks), empty = '<span class="muted">(isi soal kosong)</span>';
  const img = s.gambar ? '<div class="q-img"><img class="q-pic" src="' + esc(s.gambar) + '" alt="' + (alt || 'Gambar pendukung soal') + '" referrerpolicy="no-referrer" loading="eager"></div>' : '';
  if (!sp.w) return '<div class="q-text rich">' + (rich(sp.q) || empty) + '</div>' + img + inner;
  return '<div class="q-split"><div class="q-left" tabindex="0" aria-label="Wacana">' + (hdr ? '<div class="q-wac-h">' + hdr + '</div>' : '') + '<div class="q-wac rich">' + rich(sp.w) + '</div>' + img + '</div><div class="q-right"><div class="q-text rich">' + (rich(sp.q) || empty) + '</div>' + inner + '</div></div>';
}
document.addEventListener('error', e => {
  const t = e.target;
  if (t && t.tagName === 'IMG' && (t.classList.contains('rich-img') || t.classList.contains('q-pic'))) {
    const s = document.createElement('span'); s.className = 'tex raw'; s.textContent = '[gambar tidak dapat dimuat]'; t.replaceWith(s);
  }
}, true);
const richBox = (t, cls) => '<div class="rich ' + (cls || '') + '">' + rich(t) + '</div>';

/* ==== 20-charts ==== */
/* =====================================================================
 * Grafik SVG ringan (tanpa pustaka): garis, batang, cincin, bar horizontal
 * ===================================================================== */
const CL = { pri: 'var(--pri)', teal: '#14B8A6', amber: '#F59E0B', orange: '#EA580C', ok: 'var(--ok)', err: 'var(--err)', info: '#3B82F6', soft: 'var(--pri-l)' };

function smoothPath(pts) {
  if (pts.length < 2) return pts.length ? 'M' + pts[0][0] + ',' + pts[0][1] : '';
  let d = 'M' + pts[0][0] + ',' + pts[0][1];
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[i - 1] || pts[i], p1 = pts[i], p2 = pts[i + 1], p3 = pts[i + 2] || p2, t = 0.18;
    d += ' C' + (p1[0] + (p2[0] - p0[0]) * t) + ',' + (p1[1] + (p2[1] - p0[1]) * t) + ' ' + (p2[0] - (p3[0] - p1[0]) * t) + ',' + (p2[1] - (p3[1] - p1[1]) * t) + ' ' + p2[0] + ',' + p2[1];
  }
  return d;
}
function lineChart(o) {
  const W = 640, H = o.h || 260, pl = 34, pr = 14, pt = 14, pb = 28, labels = o.labels, n = labels.length;
  const all = [].concat.apply([], o.series.map(s => s.data));
  let mx = o.max || Math.max.apply(null, all.concat([4])); mx = Math.ceil(mx / 4) * 4 || 4;
  const x = i => pl + (n === 1 ? (W - pl - pr) / 2 : i * (W - pl - pr) / (n - 1)), y = v => pt + (H - pt - pb) * (1 - v / mx);
  let g = '', ticks = 4;
  for (let k = 0; k <= ticks; k++) { const v = mx * k / ticks, yy = y(v); g += '<line class="grid" x1="' + pl + '" x2="' + (W - pr) + '" y1="' + yy + '" y2="' + yy + '"/><text x="' + (pl - 8) + '" y="' + (yy + 4) + '" text-anchor="end">' + Math.round(v) + '</text>'; }
  labels.forEach((l, i) => { g += '<text x="' + x(i) + '" y="' + (H - 8) + '" text-anchor="middle">' + esc(l) + '</text>'; });
  let body = '';
  o.series.forEach((s, si) => {
    const pts = s.data.map((v, i) => [x(i), y(v)]), id = 'ga' + si + (o.id || '');
    const path = smoothPath(pts);
    if (s.area !== false) body += '<defs><linearGradient id="' + id + '" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="' + s.color + '" stop-opacity=".22"/><stop offset="1" stop-color="' + s.color + '" stop-opacity="0"/></linearGradient></defs><path d="' + path + ' L' + pts[pts.length - 1][0] + ',' + y(0) + ' L' + pts[0][0] + ',' + y(0) + ' Z" fill="url(#' + id + ')"/>';
    body += '<path d="' + path + '" fill="none" stroke="' + s.color + '" stroke-width="2.5" stroke-linecap="round"/>';
    pts.forEach((p, i) => { body += '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="4" fill="var(--surface)" stroke="' + s.color + '" stroke-width="2"><title>' + esc(s.name + ' · ' + labels[i] + ': ' + fNum(s.data[i])) + '</title></circle>'; });
  });
  return '<svg class="chart" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="' + esc(o.label || 'Grafik garis') + '">' + g + body + '</svg>';
}
function barChart(o) { // batang vertikal
  const W = 640, H = o.h || 240, pl = 34, pr = 10, pt = 18, pb = 34, n = o.labels.length;
  let mx = o.max || Math.max.apply(null, o.values.concat([4])); mx = o.max || Math.ceil(mx / 4) * 4 || 4;
  const bw = (W - pl - pr) / n, y = v => pt + (H - pt - pb) * (1 - v / mx);
  let g = '';
  for (let k = 0; k <= 4; k++) { const v = mx * k / 4, yy = y(v); g += '<line class="grid" x1="' + pl + '" x2="' + (W - pr) + '" y1="' + yy + '" y2="' + yy + '"/><text x="' + (pl - 8) + '" y="' + (yy + 4) + '" text-anchor="end">' + Math.round(v) + '</text>'; }
  o.labels.forEach((l, i) => {
    const v = o.values[i], x0 = pl + i * bw + bw * 0.18, w = bw * 0.64, yy = y(v), c = o.colors ? o.colors[i] : CL.pri;
    g += '<rect x="' + x0 + '" y="' + yy + '" width="' + w + '" height="' + Math.max(0, y(0) - yy) + '" rx="6" fill="' + c + '"><title>' + esc(l + ': ' + fNum(v)) + '</title></rect>' +
      (v ? '<text x="' + (x0 + w / 2) + '" y="' + (yy - 6) + '" text-anchor="middle" style="font-weight:700;fill:var(--text)">' + (o.fmt ? o.fmt(v) : fNum(v)) + '</text>' : '') +
      '<text x="' + (x0 + w / 2) + '" y="' + (H - 12) + '" text-anchor="middle">' + esc(l.length > 12 ? l.slice(0, 11) + '…' : l) + '</text>';
  });
  if (o.line !== undefined) { const yy = y(o.line); g += '<line x1="' + pl + '" x2="' + (W - pr) + '" y1="' + yy + '" y2="' + yy + '" stroke="var(--warn)" stroke-width="2" stroke-dasharray="6 4"/><text x="' + (W - pr) + '" y="' + (yy - 5) + '" text-anchor="end" style="fill:var(--warn-t);font-weight:700">' + esc(o.lineLabel || '') + '</text>'; }
  return '<svg class="chart" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="' + esc(o.label || 'Grafik batang') + '">' + g + '</svg>';
}
function ring(pct, size, color, txt) {
  size = size || 92; const r = 38, c = 2 * Math.PI * r, p = clamp(pct, 0, 100);
  return '<svg width="' + size + '" height="' + size + '" viewBox="0 0 100 100" role="img" aria-label="' + Math.round(p) + ' persen"><circle cx="50" cy="50" r="' + r + '" fill="none" stroke="var(--surface)" stroke-width="9" opacity=".7"/><circle cx="50" cy="50" r="' + r + '" fill="none" stroke="' + (color || CL.pri) + '" stroke-width="9" stroke-linecap="round" stroke-dasharray="' + (c * p / 100) + ' ' + c + '" transform="rotate(-90 50 50)"/><text x="50" y="56" text-anchor="middle" style="font:800 20px var(--font);fill:var(--text)">' + (txt !== undefined ? txt : Math.round(p) + '%') + '</text></svg>';
}
function miniBars(vals, h) {
  h = h || 46; const mx = Math.max.apply(null, vals.concat([1]));
  return '<div style="display:flex;align-items:flex-end;gap:5px;height:' + h + 'px">' + vals.map((v, i) => '<i style="flex:1;border-radius:4px;background:' + (i % 2 ? 'var(--pri-l)' : 'var(--pri)') + ';height:' + Math.max(8, v / mx * 100) + '%;opacity:' + (i % 2 ? 1 : .85) + '"></i>').join('') + '</div>';
}
function hbars(items, o) {
  o = o || {}; const mx = o.max || 100;
  return items.map(it => '<div class="hbar"><div class="semi truncate" title="' + esc(it.label) + '">' + esc(it.label) + '<div class="muted xs">' + (it.sub || '') + '</div></div><div class="trk"><div class="fill" style="width:' + clamp(it.val / mx * 100, 0, 100) + '%;background:' + (it.color || CL.pri) + '"></div>' + (o.kkm ? '<i class="kkm" style="left:' + clamp(o.kkm / mx * 100, 0, 100) + '%" title="KKM ' + o.kkm + '"></i>' : '') + '</div><div class="bold ta-r tnum">' + (it.txt !== undefined ? it.txt : fScore(it.val)) + '</div></div>').join('');
}
function stackBar(parts) {
  const t = sum(parts.map(p => p.v)) || 1;
  return '<div class="stack-bar" role="img">' + parts.map(p => p.v ? '<i style="width:' + p.v / t * 100 + '%;background:' + p.c + '" title="' + esc(p.t || '') + '"></i>' : '').join('') + '</div>';
}
function legend(items) { return '<div class="legend">' + items.map(i => '<span><i style="background:' + i.c + '"></i>' + esc(i.t) + '</span>').join('') + '</div>'; }
function dashSeg(pct, n) { n = n || 4; const on = Math.round(clamp(pct, 0, 100) / 100 * n); return '<span class="seg-dash">' + Array.from({ length: n }, (_, i) => '<i class="' + (i < on ? 'on' : '') + '"></i>').join('') + '</span>'; }

/* ==== 30-files ==== */
/* =====================================================================
 * Berkas: CSV, XLSX (baca/tulis), PDF — semua di browser, tanpa pustaka luar.
 * ===================================================================== */
const enc = new TextEncoder(), dec = new TextDecoder('utf-8');

/* ---------- CSV ---------- */
function parseCsv(text) {
  text = String(text).replace(/^﻿/, '');
  const first = text.split(/\r?\n/)[0] || '';
  const cnt = c => (first.match(new RegExp(c === '\t' ? '\t' : '\\' + c, 'g')) || []).length;
  const d = cnt(';') > cnt(',') ? ';' : cnt('\t') > cnt(',') ? '\t' : ',';
  const rows = []; let row = [], cell = '', q = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (q) { if (c === '"') { if (text[i + 1] === '"') { cell += '"'; i++; } else q = false; } else cell += c; }
    else if (c === '"') q = true;
    else if (c === d) { row.push(cell); cell = ''; }
    else if (c === '\n' || c === '\r') { if (c === '\r' && text[i + 1] === '\n') i++; row.push(cell); rows.push(row); row = []; cell = ''; }
    else cell += c;
  }
  if (cell !== '' || row.length) { row.push(cell); rows.push(row); }
  return rows.filter(r => r.some(x => String(x).trim() !== ''));
}
function toCsv(rows) { return '﻿' + rows.map(r => r.map(v => { v = v === null || v === undefined ? '' : String(v); return /[",;\n\r]/.test(v) ? '"' + v.replace(/"/g, '""') + '"' : v; }).join(',')).join('\r\n'); }

/* ---------- ZIP / XLSX baca ---------- */
async function inflateRaw(u8) {
  if (typeof DecompressionStream === 'undefined') throw new Error('Browser ini belum mendukung membaca .xlsx. Simpan berkas sebagai CSV lalu impor lagi.');
  const ds = new DecompressionStream('deflate-raw');
  return new Uint8Array(await new Response(new Blob([u8]).stream().pipeThrough(ds)).arrayBuffer());
}
async function unzip(buf) {
  const dv = new DataView(buf), u8 = new Uint8Array(buf); let e = u8.length - 22;
  for (; e >= 0 && dv.getUint32(e, true) !== 0x06054b50; e--);
  if (e < 0) throw new Error('Berkas bukan XLSX yang valid.');
  const n = dv.getUint16(e + 10, true); let p = dv.getUint32(e + 16, true); const files = {};
  for (let i = 0; i < n; i++) {
    if (dv.getUint32(p, true) !== 0x02014b50) break;
    const method = dv.getUint16(p + 10, true), csz = dv.getUint32(p + 20, true), nl = dv.getUint16(p + 28, true), xl = dv.getUint16(p + 30, true), cl = dv.getUint16(p + 32, true), lo = dv.getUint32(p + 42, true);
    const name = dec.decode(u8.subarray(p + 46, p + 46 + nl));
    files[name] = { method, csz, lo };
    p += 46 + nl + xl + cl;
  }
  return {
    names: Object.keys(files),
    async read(name) {
      const f = files[name]; if (!f) return null;
      const ln = dv.getUint16(f.lo + 26, true), lx = dv.getUint16(f.lo + 28, true), st = f.lo + 30 + ln + lx;
      const data = u8.subarray(st, st + f.csz);
      return f.method === 0 ? data : inflateRaw(data);
    }
  };
}
async function readXlsx(buf) {
  const z = await unzip(buf);
  const xml = async n => { const d = await z.read(n); return d ? new DOMParser().parseFromString(dec.decode(d), 'application/xml') : null; };
  const ss = []; const sx = await xml('xl/sharedStrings.xml');
  if (sx) $$('si', sx).forEach(si => ss.push(Array.from(si.getElementsByTagName('t')).map(t => t.textContent).join('')));
  // urutan & nama lembar dari workbook.xml (cadangan: urutan nama berkas)
  let order = [];
  try {
    const wb = await xml('xl/workbook.xml'), rl = await xml('xl/_rels/workbook.xml.rels'), tg = {};
    if (rl) Array.from(rl.getElementsByTagName('Relationship')).forEach(r => { tg[r.getAttribute('Id')] = 'xl/' + String(r.getAttribute('Target') || '').replace(/^\/?xl\//, '').replace(/^\//, ''); });
    if (wb) order = Array.from(wb.getElementsByTagName('sheet')).map(sh => ({ name: sh.getAttribute('name') || '', file: tg[sh.getAttribute('r:id') || sh.getAttributeNS('http://schemas.openxmlformats.org/officeDocument/2006/relationships', 'id')] })).filter(x => x.file && z.names.indexOf(x.file) >= 0);
  } catch (e) { order = []; }
  if (!order.length) order = z.names.filter(n => /^xl\/worksheets\/sheet\d+\.xml$/.test(n)).sort((a, b) => parseInt(a.match(/(\d+)\.xml/)[1]) - parseInt(b.match(/(\d+)\.xml/)[1])).map((f, i) => ({ name: 'Sheet' + (i + 1), file: f }));
  if (!order.length) throw new Error('Lembar kerja tidak ditemukan di berkas.');
  const readSheet = async file => {
  const doc = await xml(file); const rows = [];
  Array.from(doc.getElementsByTagName('row')).forEach(r => {
    const ri = (parseInt(r.getAttribute('r')) || rows.length + 1) - 1; const arr = rows[ri] = rows[ri] || [];
    Array.from(r.getElementsByTagName('c')).forEach(c => {
      const ref = c.getAttribute('r') || ''; const col = ref.replace(/\d+/g, '').split('').reduce((a, ch) => a * 26 + ch.charCodeAt(0) - 64, 0) - 1;
      const t = c.getAttribute('t'), v = c.getElementsByTagName('v')[0], is = c.getElementsByTagName('is')[0];
      let val = '';
      if (t === 's' && v) val = ss[parseInt(v.textContent)] || '';
      else if (t === 'inlineStr' && is) val = Array.from(is.getElementsByTagName('t')).map(x => x.textContent).join('');
      else if (v) val = v.textContent;
      arr[col < 0 ? arr.length : col] = val;
    });
  });
  return Array.from(rows, r => Array.from(r || [], x => x === undefined ? '' : x)).filter(r => r.some(x => String(x).trim() !== ''));
  };
  const first = await readSheet(order[0].file);
  first.sheets = {};
  for (const sh of order.slice(1)) { try { first.sheets[sh.name.trim().toLowerCase()] = await readSheet(sh.file); } catch (e) { } }
  return first;
}
function readFileTable(file) {
  return new Promise((res, rej) => {
    const name = (file.name || '').toLowerCase();
    if (file.size > 8e6) return rej(new Error('Ukuran berkas terlalu besar (maks. 8 MB).'));
    const fr = new FileReader();
    fr.onerror = () => rej(new Error('Gagal membaca berkas.'));
    if (/\.xlsx$/.test(name)) { fr.onload = () => readXlsx(fr.result).then(res, rej); fr.readAsArrayBuffer(file); }
    else if (/\.(csv|txt|tsv)$/.test(name)) { fr.onload = () => res(parseCsv(fr.result)); fr.readAsText(file); }
    else rej(new Error('Format tidak didukung. Gunakan .xlsx atau .csv (untuk .xls, simpan ulang sebagai .xlsx).'));
  });
}
// Baris + header → objek berkunci (header dinormalisasi: huruf kecil, tanpa spasi)
function tableToObjects(rows, alias) {
  if (!rows.length) return [];
  const norm = s => String(s || '').toLowerCase().replace(/[^a-z0-9]/g, '');
  const hdr = rows[0].map(h => { const k = norm(h); return (alias && alias[k]) || k; });
  return rows.slice(1).map((r, i) => { const o = { _no: i + 2 }; hdr.forEach((h, j) => { if (h) o[h] = r[j] === undefined ? '' : String(r[j]).trim(); }); return o; });
}

/* ---------- ZIP / XLSX tulis ---------- */
const CRC_T = (() => { const t = new Uint32Array(256); for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; } return t; })();
const crc32 = u8 => { let c = 0xFFFFFFFF; for (let i = 0; i < u8.length; i++) c = CRC_T[(c ^ u8[i]) & 255] ^ (c >>> 8); return (c ^ 0xFFFFFFFF) >>> 0; };
function zipStore(files) { // files: [{name, data(Uint8Array)}]
  const parts = [], cen = []; let off = 0;
  files.forEach(f => {
    const nm = enc.encode(f.name), crc = crc32(f.data), sz = f.data.length;
    const lh = new DataView(new ArrayBuffer(30)); lh.setUint32(0, 0x04034b50, true); lh.setUint16(4, 20, true); lh.setUint16(6, 0x0800, true); lh.setUint16(8, 0, true); lh.setUint16(10, 0, true); lh.setUint16(12, 0x21, true); lh.setUint32(14, crc, true); lh.setUint32(18, sz, true); lh.setUint32(22, sz, true); lh.setUint16(26, nm.length, true); lh.setUint16(28, 0, true);
    parts.push(new Uint8Array(lh.buffer), nm, f.data);
    const ch = new DataView(new ArrayBuffer(46)); ch.setUint32(0, 0x02014b50, true); ch.setUint16(4, 20, true); ch.setUint16(6, 20, true); ch.setUint16(8, 0x0800, true); ch.setUint16(12, 0, true); ch.setUint16(14, 0x21, true); ch.setUint32(16, crc, true); ch.setUint32(20, sz, true); ch.setUint32(24, sz, true); ch.setUint16(28, nm.length, true); ch.setUint32(42, off, true);
    cen.push(new Uint8Array(ch.buffer), nm);
    off += 30 + nm.length + sz;
  });
  const csz = cen.reduce((a, b) => a + b.length, 0);
  const end = new DataView(new ArrayBuffer(22)); end.setUint32(0, 0x06054b50, true); end.setUint16(8, files.length, true); end.setUint16(10, files.length, true); end.setUint32(12, csz, true); end.setUint32(16, off, true);
  return new Blob(parts.concat(cen, [new Uint8Array(end.buffer)]), { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
}
const colL = i => { let s = ''; i++; while (i > 0) { const m = (i - 1) % 26; s = String.fromCharCode(65 + m) + s; i = Math.floor((i - 1) / 26); } return s; };
const xe = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c])).replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, '');
/* Gaya: 0 biasa, 1 header, 2 judul, 3 angka 0.0, 4 bergaris, 5 angka bergaris, 6 label ringkasan, 7 bergaris tengah */
function xlsxBlob(sheets) {
  const sheetXml = sh => {
    let x = '<\u003Fxml version="1.0" encoding="UTF-8" standalone="yes"?><worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">';
    if (sh.freeze) x += '<sheetViews><sheetView workbookViewId="0"><pane ySplit="' + sh.freeze + '" topLeftCell="A' + (sh.freeze + 1) + '" activePane="bottomLeft" state="frozen"/></sheetView></sheetViews>';
    if (sh.widths) x += '<cols>' + sh.widths.map((w, i) => '<col min="' + (i + 1) + '" max="' + (i + 1) + '" width="' + w + '" customWidth="1"/>').join('') + '</cols>';
    x += '<sheetData>';
    sh.rows.forEach((r, ri) => {
      x += '<row r="' + (ri + 1) + '"' + (r && r.h ? ' ht="' + r.h + '" customHeight="1"' : '') + '>';
      (r.cells || r).forEach((c, ci) => {
        if (c === null || c === undefined || c === '') { return; }
        let v = c, s = 0; if (typeof c === 'object') { v = c.v; s = c.s || 0; }
        const ref = colL(ci) + (ri + 1);
        if (typeof v === 'number' && isFinite(v)) x += '<c r="' + ref + '" s="' + (s || 0) + '"><v>' + v + '</v></c>';
        else x += '<c r="' + ref + '" t="inlineStr" s="' + s + '"><is><t xml:space="preserve">' + xe(v) + '</t></is></c>';
      });
      x += '</row>';
    });
    x += '</sheetData>';
    if (sh.merges && sh.merges.length) x += '<mergeCells count="' + sh.merges.length + '">' + sh.merges.map(m => '<mergeCell ref="' + m + '"/>').join('') + '</mergeCells>';
    return x + '</worksheet>';
  };
  const styles = '<\u003Fxml version="1.0" encoding="UTF-8" standalone="yes"?><styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><numFmts count="1"><numFmt numFmtId="164" formatCode="0.0"/></numFmts>' +
    '<fonts count="4"><font><sz val="11"/><name val="Calibri"/></font><font><b/><sz val="11"/><color rgb="FFFFFFFF"/><name val="Calibri"/></font><font><b/><sz val="14"/><color rgb="FF5B21B6"/><name val="Calibri"/></font><font><b/><sz val="11"/><name val="Calibri"/></font></fonts>' +
    '<fills count="4"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill><fill><patternFill patternType="solid"><fgColor rgb="FF7C3AED"/></patternFill></fill><fill><patternFill patternType="solid"><fgColor rgb="FFEDE9FE"/></patternFill></fill></fills>' +
    '<borders count="2"><border><left/><right/><top/><bottom/><diagonal/></border><border><left style="thin"><color rgb="FFE5E7EB"/></left><right style="thin"><color rgb="FFE5E7EB"/></right><top style="thin"><color rgb="FFE5E7EB"/></top><bottom style="thin"><color rgb="FFE5E7EB"/></bottom><diagonal/></border></borders>' +
    '<cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs><cellXfs count="9">' +
    '<xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/>' +
    '<xf numFmtId="0" fontId="1" fillId="2" borderId="1" xfId="0" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment horizontal="center" vertical="center" wrapText="1"/></xf>' +
    '<xf numFmtId="0" fontId="2" fillId="0" borderId="0" xfId="0" applyFont="1"/>' +
    '<xf numFmtId="164" fontId="0" fillId="0" borderId="0" xfId="0" applyNumberFormat="1"/>' +
    '<xf numFmtId="0" fontId="0" fillId="0" borderId="1" xfId="0" applyBorder="1"/>' +
    '<xf numFmtId="164" fontId="0" fillId="0" borderId="1" xfId="0" applyNumberFormat="1" applyBorder="1"/>' +
    '<xf numFmtId="0" fontId="3" fillId="3" borderId="1" xfId="0" applyFont="1" applyFill="1" applyBorder="1"/>' +
    '<xf numFmtId="0" fontId="0" fillId="0" borderId="1" xfId="0" applyBorder="1" applyAlignment="1"><alignment horizontal="center"/></xf><xf numFmtId="0" fontId="0" fillId="0" borderId="1" xfId="0" applyBorder="1" applyAlignment="1"><alignment vertical="top" wrapText="1"/></xf></cellXfs></styleSheet>';
  const files = [
    { name: '[Content_Types].xml', data: enc.encode('<\u003Fxml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/>' + sheets.map((s, i) => '<Override PartName="/xl/worksheets/sheet' + (i + 1) + '.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>').join('') + '</Types>') },
    { name: '_rels/.rels', data: enc.encode('<\u003Fxml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/></Relationships>') },
    { name: 'xl/workbook.xml', data: enc.encode('<\u003Fxml version="1.0" encoding="UTF-8" standalone="yes"?><workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><sheets>' + sheets.map((s, i) => '<sheet name="' + xe(s.name.replace(/[\\/?*\[\]:]/g, ' ').slice(0, 31)) + '" sheetId="' + (i + 1) + '" r:id="rId' + (i + 1) + '"/>').join('') + '</sheets></workbook>') },
    { name: 'xl/_rels/workbook.xml.rels', data: enc.encode('<\u003Fxml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">' + sheets.map((s, i) => '<Relationship Id="rId' + (i + 1) + '" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet' + (i + 1) + '.xml"/>').join('') + '<Relationship Id="rId' + (sheets.length + 1) + '" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/></Relationships>') },
    { name: 'xl/styles.xml', data: enc.encode(styles) }
  ].concat(sheets.map((s, i) => ({ name: 'xl/worksheets/sheet' + (i + 1) + '.xml', data: enc.encode(sheetXml(s)) })));
  return zipStore(files);
}
const H1 = v => ({ v: v, s: 1 }), TD = v => ({ v: v, s: typeof v === 'number' ? 5 : 4 }), LBL = v => ({ v: v, s: 6 });

/* ---------- PDF (Helvetika, tanpa pustaka) ---------- */
const HW = [278, 278, 355, 556, 556, 889, 667, 191, 333, 333, 389, 584, 278, 333, 278, 278, 556, 556, 556, 556, 556, 556, 556, 556, 556, 556, 278, 278, 584, 584, 584, 556, 1015, 667, 667, 722, 722, 667, 611, 778, 722, 278, 500, 667, 556, 833, 722, 778, 667, 778, 722, 667, 611, 722, 667, 944, 667, 667, 611, 278, 278, 278, 469, 556, 333, 556, 556, 500, 556, 556, 278, 556, 556, 222, 222, 500, 222, 833, 556, 556, 556, 556, 333, 500, 278, 556, 500, 722, 500, 500, 500, 334, 260, 334, 584];
const HB = [278, 333, 474, 556, 556, 889, 722, 238, 333, 333, 389, 584, 278, 333, 278, 278, 556, 556, 556, 556, 556, 556, 556, 556, 556, 556, 333, 333, 584, 584, 584, 611, 975, 722, 722, 722, 722, 667, 611, 778, 722, 278, 556, 722, 611, 833, 722, 778, 667, 778, 722, 667, 611, 722, 667, 944, 667, 667, 611, 333, 278, 333, 584, 556, 333, 556, 611, 556, 611, 556, 333, 611, 611, 278, 278, 556, 278, 889, 611, 611, 611, 611, 389, 556, 333, 611, 556, 778, 556, 556, 500, 389, 280, 389, 584];
const WIN = { '–': 0x96, '—': 0x97, '•': 0x95, '…': 0x85, '’': 0x92, '‘': 0x91, '“': 0x93, '”': 0x94, '×': 0xD7, '÷': 0xF7, '°': 0xB0, '±': 0xB1, '·': 0xB7, '≤': 0x3C, '≥': 0x3E };
const pdfCh = c => { const n = c.charCodeAt(0); if (n >= 32 && n < 127) return n; if (WIN[c]) return WIN[c]; if (n >= 160 && n < 256) return n; return 63; };
function pdfW(str, size, bold) { const T = bold ? HB : HW; let w = 0; for (const c of String(str)) { const n = pdfCh(c); w += (n >= 32 && n <= 126 ? T[n - 32] : 556); } return w * size / 1000; }
function pdfFit(str, size, bold, maxW) { str = String(str === null || str === undefined ? '' : str); if (pdfW(str, size, bold) <= maxW) return str; while (str.length > 1 && pdfW(str + '...', size, bold) > maxW) str = str.slice(0, -1); return str + '...'; }
const pdfEsc = s => { let o = ''; for (const c of String(s)) { const n = pdfCh(c); if (n === 40 || n === 41 || n === 92) o += '\\' + String.fromCharCode(n); else if (n > 126) o += '\\' + n.toString(8).padStart(3, '0'); else o += String.fromCharCode(n); } return o; };
const hexRgb = h => { h = h.replace('#', ''); return [0, 2, 4].map(i => (parseInt(h.substr(i, 2), 16) / 255).toFixed(3)).join(' '); };
function PdfDoc(landscape) {
  const W = landscape ? 841.89 : 595.28, H = landscape ? 595.28 : 841.89, pages = []; let cur = null;
  const api = {
    W, H, np() { cur = []; pages.push(cur); return cur; },
    rect(x, y, w, h, fill, stroke) { cur.push((fill ? hexRgb(fill) + ' rg ' : '') + (stroke ? hexRgb(stroke) + ' RG 0.6 w ' : '') + x.toFixed(2) + ' ' + (H - y - h).toFixed(2) + ' ' + w.toFixed(2) + ' ' + h.toFixed(2) + ' re ' + (fill && stroke ? 'B' : fill ? 'f' : 'S')); },
    text(x, y, s, size, o) { o = o || {}; let xx = x; const w = pdfW(s, size, o.bold); if (o.align === 'right') xx = x - w; else if (o.align === 'center') xx = x - w / 2; cur.push('BT ' + hexRgb(o.color || '#111827') + ' rg /' + (o.bold ? 'F2' : 'F1') + ' ' + size + ' Tf ' + xx.toFixed(2) + ' ' + (H - y).toFixed(2) + ' Td (' + pdfEsc(s) + ') Tj ET'); },
    line(x1, y1, x2, y2, color, w) { cur.push(hexRgb(color || '#E5E7EB') + ' RG ' + (w || 0.5) + ' w ' + x1.toFixed(2) + ' ' + (H - y1).toFixed(2) + ' m ' + x2.toFixed(2) + ' ' + (H - y2).toFixed(2) + ' l S'); },
    count() { return pages.length; }, page(i) { cur = pages[i]; },
    blob() {
      const objs = [];
      objs[1] = '<< /Type /Catalog /Pages 2 0 R >>';
      const kids = pages.map((_, i) => (5 + i * 2) + ' 0 R').join(' ');
      objs[2] = '<< /Type /Pages /Kids [' + kids + '] /Count ' + pages.length + ' >>';
      objs[3] = '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>';
      objs[4] = '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>';
      pages.forEach((p, i) => {
        const stream = p.join('\n');
        objs[5 + i * 2] = '<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ' + W.toFixed(2) + ' ' + H.toFixed(2) + '] /Resources << /Font << /F1 3 0 R /F2 4 0 R >> >> /Contents ' + (6 + i * 2) + ' 0 R >>';
        objs[6 + i * 2] = '<< /Length ' + stream.length + ' >>\nstream\n' + stream + '\nendstream';
      });
      let out = '%PDF-1.4\n', offs = [];
      for (let i = 1; i < objs.length; i++) { offs[i] = out.length; out += i + ' 0 obj\n' + objs[i] + '\nendobj\n'; }
      const xr = out.length;
      out += 'xref\n0 ' + objs.length + '\n0000000000 65535 f \n' + offs.slice(1).map(o => String(o).padStart(10, '0') + ' 00000 n \n').join('') + 'trailer\n<< /Size ' + objs.length + ' /Root 1 0 R >>\nstartxref\n' + xr + '\n%%EOF';
      const u8 = new Uint8Array(out.length); for (let i = 0; i < out.length; i++) u8[i] = out.charCodeAt(i) & 255;
      return new Blob([u8], { type: 'application/pdf' });
    }
  };
  return api;
}
/* Laporan tabel multi-halaman */
function pdfReport(o) {
  const d = PdfDoc(o.landscape !== false), M = 36, W = d.W - M * 2, row = 17, headH = 24;
  const cols = o.columns, tw = sum(cols.map(c => c.w)); const cw = cols.map(c => c.w / tw * W);
  const foot = () => { d.line(M, d.H - 30, d.W - M, d.H - 30, '#E5E7EB'); d.text(M, d.H - 18, o.footer || '', 7.5, { color: '#6B7280' }); };
  let y; const head = () => { d.rect(M, y, W, headH, '#7C3AED'); let x = M; cols.forEach((c, i) => { d.text(c.align === 'right' ? x + cw[i] - 6 : c.align === 'center' ? x + cw[i] / 2 : x + 6, y + 15.5, pdfFit(c.h, 8, true, cw[i] - 10), 8, { bold: true, color: '#FFFFFF', align: c.align }); x += cw[i]; }); y += headH; };
  d.np(); y = M;
  d.rect(M, y, 5, 30, '#7C3AED'); d.text(M + 14, y + 13, o.title, 17, { bold: true, color: '#5B21B6' }); d.text(M + 14, y + 27, o.subtitle || '', 9, { color: '#6B7280' }); y += 44;
  (o.meta || []).forEach(m => { d.text(M, y, m[0] + ':', 8.5, { bold: true, color: '#6B7280' }); d.text(M + 78, y, m[1], 8.5); y += 12; }); if ((o.meta || []).length) y += 6;
  if (o.cards && o.cards.length) { const bw = (W - (o.cards.length - 1) * 8) / o.cards.length; o.cards.forEach((c, i) => { const x = M + i * (bw + 8); d.rect(x, y, bw, 40, c.fill || '#EDE9FE'); d.text(x + 10, y + 14, c.l.toUpperCase(), 7, { bold: true, color: '#6B7280' }); d.text(x + 10, y + 32, c.v, 14, { bold: true, color: c.color || '#111827' }); }); y += 54; }
  head();
  o.rows.forEach((r, ri) => {
    if (y + row > d.H - 44) { foot(); d.np(); y = M; head(); }
    if (ri % 2) d.rect(M, y, W, row, '#F8F7FC');
    let x = M; r.forEach((v, i) => { const c = cols[i]; const bold = c.bold, color = (r.colors && r.colors[i]) || '#111827'; d.text(c.align === 'right' ? x + cw[i] - 6 : c.align === 'center' ? x + cw[i] / 2 : x + 6, y + 11.5, pdfFit(v, 8, bold, cw[i] - 10), 8, { bold: bold, color: color, align: c.align }); x += cw[i]; });
    y += row;
  });
  d.line(M, y, M + W, y, '#E5E7EB'); foot();
  const n = d.count(); for (let i = 0; i < n; i++) { d.page(i); d.text(d.W - M, d.H - 18, 'Halaman ' + (i + 1) + ' / ' + n, 7.5, { color: '#6B7280', align: 'right' }); }
  return d.blob();
}

/* ---------- Templat impor ---------- */
function templateSoalBlob() {
  const W8 = v => ({ v: v, s: 8 });
  const mp = S.mapel[0] ? S.mapel[0].nama : 'Matematika', kls = S.kelas[0] ? S.kelas[0].nama : 'X';
  const hd = ['mapel', 'jenis', 'kategori', 'wacana', 'teks', 'A', 'B', 'C', 'D', 'E', 'kunci', 'bobot', 'gambar', 'kelas'].map(H1);
  const W = r => r.slice(0, 3).concat([''], r.slice(3));   // sisipkan kolom wacana kosong
  const Wc = c => Object.assign({}, c, { cells: W(c.cells) });
  return xlsxBlob([{
    name: 'Soal', freeze: 1, widths: [18, 8, 16, 10, 60, 24, 24, 24, 24, 24, 8, 8, 40, 14],
    rows: [hd,
      // contoh soal berwacana: kolom "wacana" berisi kode dari lembar Wacana
      [mp, 'PG', 'Teks Bacaan', 'A', 'Masalah utama yang dibahas dalam teks tersebut adalah ...', 'banjir di kota besar', 'sampah plastik di lautan', 'penangkapan ikan berlebihan', 'kerusakan hutan bakau', '', 'B', 1, '', kls],
      [mp, 'PG', 'Teks Bacaan', 'A', 'Upaya yang disebutkan untuk mengatasi masalah tersebut adalah ...', 'membangun pabrik daur ulang', 'melarang nelayan melaut', 'membatasi kantong plastik sekali pakai', 'menanam pohon di pantai', '', 'C', 1, '', kls],
      [mp, 'ESAI', 'Teks Bacaan', 'A', 'Jelaskan dampak sampah plastik bagi hewan laut berdasarkan teks!', '', '', '', '', '', 'Pedoman: plastik sulit terurai dan dapat termakan ikan atau penyu', 5, '', kls],
      W([mp, 'PG', 'Aljabar', 'Nilai dari $2^3 + \\sqrt{16}$ adalah ...', '10', '12', '14', '16', '', 'B', 1, '', kls]),
      W([mp, 'PG', 'Logaritma', 'Nilai $^2\\log 8$ adalah ...', '2', '3', '4', '6', '', 'B', 1, '', kls]),
      W([mp, 'ESAI', 'Uraian', 'Jelaskan pengertian matriks identitas beserta contohnya!', '', '', '', '', '', 'Pedoman: definisi + contoh 2x2', 5, '', kls]),
      // contoh soal bertabel: tabel ditulis dengan baris | kolom | (tiap baris tabel = satu baris di dalam sel, tekan Alt+Enter)
      Wc({ h: 120, cells: [mp, 'PG', 'Statistika', W8('Perhatikan tabel penjualan berikut!\n| Bulan | Penjualan (unit) |\n| --- | ---: |\n| Januari | 120 |\n| Februari | 150 |\n| Maret | 180 |\nRata-rata penjualan tiga bulan tersebut adalah ... unit.'), '140', '150', '160', '170', '', 'B', 1, '', kls] }),
      Wc({ h: 170, cells: [mp, 'PG', 'Statistika', W8('Tabel distribusi frekuensi berikut yang memiliki modus 80 adalah ...'), W8('| Nilai | Frekuensi |\n| --- | :---: |\n| 75 | 8 |\n| 80 | 6 |'), W8('| Nilai | Frekuensi |\n| --- | :---: |\n| 80 | 9 |\n| 85 | 5 |'), W8('| Nilai | Frekuensi |\n| --- | :---: |\n| 85 | 7 |\n| 90 | 4 |'), W8('| Nilai | Frekuensi |\n| --- | :---: |\n| 70 | 3 |\n| 75 | 10 |'), '', 'B', 1, '', kls] }),
      Wc({ h: 150, cells: [mp, 'ESAI', 'Statistika', W8('Perhatikan tabel nilai ulangan berikut!\n| Nama | Nilai | Keterangan |\n| --- | :---: | --- |\n| Ani | 80 | Tuntas |\n| Budi | 65 | Remedial |\n| Citra | 90 | Tuntas |\nTentukan rata-rata nilai ketiga siswa dan siswa yang harus mengikuti remedial!'), '', '', '', '', '', W8('Pedoman penskoran:\n| Aspek | Skor |\n| --- | :---: |\n| Rumus rata-rata benar | 2 |\n| Hasil rata-rata = 78,3 | 2 |\n| Remedial: Budi | 1 |'), 5, '', kls] })],
  }, {
    name: 'Wacana', freeze: 1, widths: [10, 100],
    rows: [['kode', 'teks'].map(H1),
      { h: 90, cells: ['A', W8('Sampah plastik menjadi masalah serius di lautan Indonesia. Setiap tahun, jutaan ton plastik terbawa arus sungai dan berakhir di laut. Plastik tersebut sulit terurai dan dapat termakan oleh ikan maupun penyu.\nPemerintah dan masyarakat mulai bergerak, misalnya dengan membatasi kantong plastik sekali pakai dan mengadakan kegiatan bersih pantai secara rutin.')] },
      ['B', '(tulis teks bacaan berikutnya di sini; hapus baris ini bila tidak dipakai)']]
  }, {
    name: 'Petunjuk', widths: [100], rows: [['PETUNJUK PENGISIAN'], ['1. Kolom "mapel" harus sama persis dengan nama mata pelajaran di aplikasi.'], ['2. "jenis": PG (pilihan ganda) atau ESAI.'], ['3. PG minimal 2 opsi (A–E), kolom "kunci" berisi huruf jawaban benar. ESAI: kolom "kunci" = pedoman penilaian.'], ['4. Rumus LaTeX diapit $...$ ; gambar ditulis ![](https://alamat-gambar) di dalam teks, atau URL di kolom "gambar".'], ['5. TABEL: tulis tiap baris tabel pada baris baru di dalam sel "teks" (Alt+Enter), diapit tanda |, mis. | Bulan | Jumlah |. Baris kedua berisi pemisah | --- | ---: | (:--- kiri, :---: tengah, ---: kanan) yang menandai baris pertama sebagai judul kolom. Lihat contoh di baris 6–8 lembar Soal (baris 8: tabel pada pilihan jawaban). Isi sel boleh berupa rumus $...$ atau gambar.'], ['6. Tabel dapat dipakai pada kolom "teks", pedoman ESAI (kolom "kunci"), dan pilihan jawaban A–E dengan cara yang sama.'], ['7. WACANA (satu teks bacaan untuk beberapa soal): tulis teks bacaan sekali saja di lembar "Wacana" dengan kode A, B, C, dst. Lalu di lembar "Soal", isi kolom "wacana" dengan kode itu pada setiap soal yang memakainya (lihat contoh baris 2–4: Wacana A untuk tiga soal). Kosongkan kolom "wacana" untuk soal biasa. Paragraf baru di dalam sel: Alt+Enter.'], ['8. Kolom "wacana" juga boleh langsung berisi teks bacaannya; soal dengan teks wacana yang sama persis otomatis menjadi satu kelompok.'], ['9. Maksimal 500 baris per impor.']]
  }]);
}
function templateUsersBlob() {
  const kl = S.kelas[0] ? S.kelas[0].nama : 'X-1';
  return xlsxBlob([{ name: 'Pengguna', freeze: 1, widths: [28, 16, 28, 12, 12, 22, 12], rows: [['nama', 'nis', 'email', 'role', 'kelas', 'jurusan', 'pin'].map(H1), ['Contoh Siswa', '2024001', '', 'siswa', kl, (S.jurusan[0] || {}).nama || '', ''], ['Contoh Guru', 'guru.contoh', 'guru@sekolah.sch.id', 'guru', '', '', '']] },
  { name: 'Petunjuk', widths: [100], rows: [['PETUNJUK PENGISIAN'], ['1. role: siswa, guru, admin, atau kepsek (kosong = siswa).'], ['2. Siswa wajib memiliki kelas yang sudah terdaftar di menu Kelas & Mapel.'], ['3. PIN boleh dikosongkan: sistem membuat PIN acak 6 digit dan menampilkannya setelah impor.'], ['4. jurusan (opsional): isi persis dengan nama jurusan di menu Kelas, Mapel & Jurusan; kosongkan bila tidak ada.']] }]);
}

/* ==== 35-docx ==== */
/* ---------- Ekspor soal ujian ke Microsoft Word (.docx), Times New Roman 12 pt ---------- */
const DX = {};
DX.xe = s => String(s === null || s === undefined ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c])).replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, '');

/* --- LaTeX -> teks Unicode (Word tidak merender LaTeX) --- */
DX.SUP = { '0': '⁰', '1': '¹', '2': '²', '3': '³', '4': '⁴', '5': '⁵', '6': '⁶', '7': '⁷', '8': '⁸', '9': '⁹', '+': '⁺', '-': '⁻', '=': '⁼', '(': '⁽', ')': '⁾', 'n': 'ⁿ', 'i': 'ⁱ' };
DX.SUB = { '0': '₀', '1': '₁', '2': '₂', '3': '₃', '4': '₄', '5': '₅', '6': '₆', '7': '₇', '8': '₈', '9': '₉', '+': '₊', '-': '₋', '=': '₌', '(': '₍', ')': '₎' };
DX.SYM = { times: '×', cdot: '·', div: '÷', pm: '±', mp: '∓', le: '≤', leq: '≤', ge: '≥', geq: '≥', neq: '≠', ne: '≠', approx: '≈', infty: '∞', pi: 'π', alpha: 'α', beta: 'β', gamma: 'γ', delta: 'δ', theta: 'θ', lambda: 'λ', mu: 'μ', sigma: 'σ', omega: 'ω', phi: 'φ', Delta: 'Δ', Omega: 'Ω', circ: '°', degree: '°', to: '→', rightarrow: '→', Rightarrow: '⇒', leftrightarrow: '↔', in: '∈', cup: '∪', cap: '∩', subset: '⊂', therefore: '∴', sum: '∑', prod: '∏', int: '∫', ldots: '…', dots: '…', cdots: '⋯', angle: '∠', triangle: '△', perp: '⊥', parallel: '∥', log: 'log ', ln: 'ln ', sin: 'sin ', cos: 'cos ', tan: 'tan ', lim: 'lim ', left: '', right: '', quad: '  ', qquad: '    ' };
DX.grp = (s, i) => { // baca satu argumen mulai indeks i -> [isi, indeksBerikutnya]
  while (s[i] === ' ') i++;
  if (s[i] === '{') { let d = 0, j = i; for (; j < s.length; j++) { if (s[j] === '{') d++; else if (s[j] === '}') { d--; if (!d) break; } } return [s.slice(i + 1, j), j + 1]; }
  if (s[i] === '\\') { const m = /^\\[A-Za-z]+/.exec(s.slice(i)); const l = m ? m[0].length : 2; return [s.substr(i, l), i + l]; }
  return [s[i] || '', i + 1];
};
DX.tex = s => {
  s = String(s); let out = '';
  const simple = t => /^[\w.,]+$/.test(t);
  const mapAll = (t, M) => { const a = Array.from(t); return a.every(c => M[c]) ? a.map(c => M[c]).join('') : null; };
  for (let i = 0; i < s.length;) {
    const c = s[i];
    if (c === '\\') {
      const m = /^\\([A-Za-z]+)/.exec(s.slice(i));
      if (!m) { const n = s[i + 1] || ''; out += { ',': ' ', ';': ' ', ' ': ' ', '!': '', '%': '%', '{': '{', '}': '}', '\\': '\n', '&': '&', '_': '_', '$': '$', '#': '#' }[n] !== undefined ? { ',': ' ', ';': ' ', ' ': ' ', '!': '', '%': '%', '{': '{', '}': '}', '\\': '\n', '&': '&', '_': '_', '$': '$', '#': '#' }[n] : n; i += 2; continue; }
      const cmd = m[1]; i += m[0].length;
      if (cmd === 'frac' || cmd === 'dfrac') { const a = DX.grp(s, i); const b = DX.grp(s, a[1]); const A = DX.tex(a[0]), B = DX.tex(b[0]); out += (simple(A) ? A : '(' + A + ')') + '/' + (simple(B) ? B : '(' + B + ')'); i = b[1]; }
      else if (cmd === 'sqrt') { let n = ''; while (s[i] === ' ') i++; if (s[i] === '[') { const j = s.indexOf(']', i); n = DX.tex(s.slice(i + 1, j)); i = j + 1; } const a = DX.grp(s, i); const A = DX.tex(a[0]); out += (n ? (mapAll(n, DX.SUP) || '^(' + n + ')') : '') + '√' + (simple(A) ? A : '(' + A + ')'); i = a[1]; }
      else if (['text', 'mathrm', 'textbf', 'mathbf', 'mathit', 'textit', 'operatorname', 'mbox'].indexOf(cmd) >= 0) { const a = DX.grp(s, i); out += DX.tex(a[0]); i = a[1]; }
      else if (cmd === 'overline' || cmd === 'bar') { const a = DX.grp(s, i); out += DX.tex(a[0]) + '̅'; i = a[1]; }
      else if (cmd === 'vec') { const a = DX.grp(s, i); out += DX.tex(a[0]) + '⃗'; i = a[1]; }
      else if (Object.prototype.hasOwnProperty.call(DX.SYM, cmd)) out += DX.SYM[cmd];
      else out += cmd;
      continue;
    }
    if (c === '^' || c === '_') {
      const a = DX.grp(s, i + 1); const t = DX.tex(a[0]); const M = c === '^' ? DX.SUP : DX.SUB;
      out += mapAll(t, M) || (c + (simple(t) ? t : '(' + t + ')')); i = a[1]; continue;
    }
    if (c === '{' || c === '}') { i++; continue; }
    out += c; i++;
  }
  return out.replace(/ {2,}/g, ' ');
};

/* --- LaTeX -> persamaan Word asli (OMML) --- */
DX.GR = { alpha: 'α', beta: 'β', gamma: 'γ', delta: 'δ', epsilon: 'ϵ', varepsilon: 'ε', zeta: 'ζ', eta: 'η', theta: 'θ', vartheta: 'ϑ', iota: 'ι', kappa: 'κ', lambda: 'λ', mu: 'μ', nu: 'ν', xi: 'ξ', pi: 'π', rho: 'ρ', sigma: 'σ', tau: 'τ', upsilon: 'υ', phi: 'ϕ', varphi: 'φ', chi: 'χ', psi: 'ψ', omega: 'ω', Gamma: 'Γ', Delta: 'Δ', Theta: 'Θ', Lambda: 'Λ', Xi: 'Ξ', Pi: 'Π', Sigma: 'Σ', Phi: 'Φ', Psi: 'Ψ', Omega: 'Ω' };
DX.OP = { times: '×', cdot: '⋅', div: '÷', pm: '±', mp: '∓', le: '≤', leq: '≤', leqslant: '≤', ge: '≥', geq: '≥', geqslant: '≥', neq: '≠', ne: '≠', approx: '≈', sim: '∼', simeq: '≃', cong: '≅', equiv: '≡', propto: '∝', ll: '≪', gg: '≫', infty: '∞', partial: '∂', nabla: '∇', circ: '°', degree: '°', prime: '′', to: '→', rightarrow: '→', leftarrow: '←', Rightarrow: '⇒', Leftarrow: '⇐', leftrightarrow: '↔', Leftrightarrow: '⇔', implies: '⇒', iff: '⇔', mapsto: '↦', uparrow: '↑', downarrow: '↓', in: '∈', notin: '∉', ni: '∋', cup: '∪', cap: '∩', subset: '⊂', subseteq: '⊆', supset: '⊃', supseteq: '⊇', setminus: '∖', emptyset: '∅', varnothing: '∅', forall: '∀', exists: '∃', neg: '¬', land: '∧', wedge: '∧', lor: '∨', vee: '∨', therefore: '∴', because: '∵', ldots: '…', dots: '…', cdots: '⋯', vdots: '⋮', ddots: '⋱', angle: '∠', triangle: '△', perp: '⊥', parallel: '∥', square: '□', hbar: 'ℏ', ell: 'ℓ', Re: 'ℜ', Im: 'ℑ', aleph: 'ℵ', star: '⋆', ast: '∗', oplus: '⊕', otimes: '⊗', mid: '∣', lbrace: '{', rbrace: '}', langle: '⟨', rangle: '⟩', lfloor: '⌊', rfloor: '⌋', lceil: '⌈', rceil: '⌉', vert: '|', Vert: '‖', '|': '‖' };
DX.NARY = { sum: '∑', prod: '∏', coprod: '∐', int: '∫', iint: '∬', iiint: '∭', oint: '∮', bigcup: '⋃', bigcap: '⋂', bigoplus: '⨁', bigvee: '⋁', bigwedge: '⋀' };
DX.FN = ['sin', 'cos', 'tan', 'cot', 'sec', 'csc', 'arcsin', 'arccos', 'arctan', 'sinh', 'cosh', 'tanh', 'log', 'ln', 'lg', 'exp', 'lim', 'min', 'max', 'sup', 'inf', 'det', 'gcd', 'mod', 'deg', 'dim', 'ker', 'arg'];
DX.BB = { R: 'ℝ', N: 'ℕ', Z: 'ℤ', Q: 'ℚ', C: 'ℂ', P: 'ℙ' };
DX.omml = src => {
  const X = DX.xe, RF = '<w:rPr><w:rFonts w:ascii="Cambria Math" w:hAnsi="Cambria Math"/></w:rPr>';
  const run = (t, sty) => t === '' ? '' : '<m:r>' + (sty ? '<m:rPr><m:sty m:val="' + sty + '"/></m:rPr>' : '') + RF + '<m:t xml:space="preserve">' + X(t) + '</m:t></m:r>';
  const E = (tag, c) => '<m:' + tag + '>' + (c || '') + '</m:' + tag + '>';
  // --- tokenisasi ---
  const tk = []; const s = String(src);
  for (let i = 0; i < s.length;) {
    const c = s[i];
    if (c === '\\') { const m = /^\\([A-Za-z]+)\s*/.exec(s.slice(i)); if (m) { tk.push({ k: 'cmd', v: m[1] }); i += m[0].length; } else { tk.push({ k: 'esc', v: s[i + 1] || '' }); i += 2; } }
    else if (/\s/.test(c)) { i++; }
    else if (/[0-9]/.test(c) || (c === '.' && /[0-9]/.test(s[i + 1] || ''))) { const m = /^[0-9]*[.,]?[0-9]+|^[0-9]+/.exec(s.slice(i)); tk.push({ k: 'num', v: m[0] }); i += m[0].length; }
    else { tk.push({ k: 'ch', v: c }); i++; }
  }
  let p = 0;
  const peek = () => tk[p], isCh = (t, v) => t && t.k === 'ch' && t.v === v, isCmd = (t, v) => t && t.k === 'cmd' && t.v === v;
  // baca teks mentah di dalam { } (untuk \text, nama environment)
  const raw = () => { const o = tk[p]; if (!isCh(o, '{')) { p++; return o ? o.v : ''; } p++; let d = 1, t = ''; while (p < tk.length) { const x = tk[p++]; if (isCh(x, '{')) d++; else if (isCh(x, '}')) { if (!--d) break; } t += x.k === 'cmd' ? (DX.GR[x.v] || DX.OP[x.v] || ' ') : x.k === 'esc' ? x.v : x.v; } return t; };
  const parseSeq = stop => { let out = ''; while (p < tk.length) { const t = tk[p]; if (stop && stop(t)) break; if (isCh(t, '}')) { p++; continue; } out += parseScripts(); } return out; };
  const parseGroupE = () => { const t = tk[p]; if (isCh(t, '{')) { p++; const r = parseSeq(x => isCh(x, '}')); if (isCh(tk[p], '}')) p++; return r; } return parseAtom(); };
  const delim = t => { if (!t) return ''; if (t.k === 'ch') return t.v === '.' ? '' : t.v; if (t.k === 'esc') return t.v === '|' ? '‖' : t.v; if (t.k === 'cmd') return DX.OP[t.v] || ''; return ''; };
  const dBox = (b, e, inner) => '<m:d><m:dPr><m:begChr m:val="' + X(b) + '"/><m:endChr m:val="' + X(e) + '"/><m:ctrlPr>' + RF + '</m:ctrlPr></m:dPr><m:e>' + inner + '</m:e></m:d>';
  const parseEnv = name => {
    const rows = []; let row = [], cell = '';
    if (name === 'array' || name === 'tabular') { if (isCh(tk[p], '{')) raw(); }
    const flush = () => { row.push(cell); cell = ''; };
    while (p < tk.length) {
      const t = tk[p];
      if (isCmd(t, 'end')) { p++; raw(); break; }
      if (isCh(t, '&')) { p++; flush(); continue; }
      if (t.k === 'esc' && t.v === '\\') { p++; flush(); rows.push(row); row = []; continue; }
      if (isCmd(t, 'hline') || isCmd(t, 'noalign')) { p++; continue; }
      cell += parseScripts();
    }
    if (cell !== '' || row.length) { flush(); rows.push(row); }
    const rs = rows.filter(r => r.some(c => c !== ''));
    const nc = Math.max.apply(null, rs.map(r => r.length).concat([1]));
    const mtx = () => '<m:m><m:mPr><m:mcs><m:mc><m:mcPr><m:count m:val="' + nc + '"/><m:mcJc m:val="left"/></m:mcPr></m:mc></m:mcs><m:ctrlPr>' + RF + '</m:ctrlPr></m:mPr>' + rs.map(r => { const a = r.slice(); while (a.length < nc) a.push(''); return '<m:mr>' + a.map(c => E('e', c)).join('') + '</m:mr>'; }).join('') + '</m:m>';
    const eqa = () => '<m:eqArr><m:eqArrPr><m:ctrlPr>' + RF + '</m:ctrlPr></m:eqArrPr>' + rs.map(r => E('e', r.join(run('  ')))).join('') + '</m:eqArr>';
    const br = { pmatrix: ['(', ')'], bmatrix: ['[', ']'], Bmatrix: ['{', '}'], vmatrix: ['|', '|'], Vmatrix: ['‖', '‖'] }[name];
    if (br) return dBox(br[0], br[1], mtx());
    if (name === 'matrix' || ((name === 'array' || name === 'tabular') && nc > 1)) return mtx();
    return eqa(); // cases/array 1 kolom/aligned/…: dibungkus \left\{ oleh pemanggil bila perlu
  };
  const withAcc = (chr, e) => '<m:acc><m:accPr><m:chr m:val="' + chr + '"/><m:ctrlPr>' + RF + '</m:ctrlPr></m:accPr><m:e>' + e + '</m:e></m:acc>';
  const styled = (sty, e0) => { // ubah gaya semua run di dalam e0
    return e0.replace(/<m:r>(<m:rPr><m:sty m:val="[a-z]+"\/><\/m:rPr>)?/g, (m0) => '<m:r><m:rPr><m:sty m:val="' + sty + '"/></m:rPr>');
  };
  function parseAtom() {
    const t = tk[p++]; if (!t) return '';
    if (t.k === 'num') return run(t.v);
    if (t.k === 'esc') { const v = { ',': ' ', ';': ' ', ':': ' ', ' ': ' ', '!': '', '\\': ' ', '|': '‖' }[t.v]; return run(v !== undefined ? v : t.v); }
    if (t.k === 'ch') {
      const c = t.v;
      if (c === '{') { const r = parseSeq(x => isCh(x, '}')); if (isCh(tk[p], '}')) p++; return r || ''; }
      if (c === '-') return run('−'); if (c === '~') return run(' ');
      if (c === '&') return run(' ');
      if (c === '\'') return run('′');
      if (/[A-Za-z]/.test(c)) return run(c);
      return run(c);
    }
    const n = t.v;
    if (n === 'frac' || n === 'dfrac' || n === 'tfrac' || n === 'cfrac') { const a = parseGroupE(), b = parseGroupE(); return '<m:f><m:fPr><m:ctrlPr>' + RF + '</m:ctrlPr></m:fPr>' + E('num', a) + E('den', b) + '</m:f>'; }
    if (n === 'binom' || n === 'dbinom') { const a = parseGroupE(), b = parseGroupE(); return dBox('(', ')', '<m:f><m:fPr><m:type m:val="noBar"/><m:ctrlPr>' + RF + '</m:ctrlPr></m:fPr>' + E('num', a) + E('den', b) + '</m:f>'); }
    if (n === 'sqrt') { let deg = ''; if (isCh(tk[p], '[')) { p++; deg = parseSeq(x => isCh(x, ']')); p++; } const a = parseGroupE(); return '<m:rad><m:radPr>' + (deg ? '' : '<m:degHide m:val="1"/>') + '<m:ctrlPr>' + RF + '</m:ctrlPr></m:radPr>' + E('deg', deg) + E('e', a) + '</m:rad>'; }
    if (n === 'text' || n === 'mathrm' || n === 'textrm' || n === 'mbox' || n === 'operatorname' || n === 'textnormal') { if (isCh(tk[p], '{')) { const q = p; const t0 = raw(); return run(t0, 'p'); } return run(raw(), 'p'); }
    if (n === 'textbf' || n === 'mathbf' || n === 'boldsymbol' || n === 'bm') return styled('b', parseGroupE());
    if (n === 'mathit' || n === 'textit') return styled('i', parseGroupE());
    if (n === 'mathbb') { const t0 = raw(); return run(Array.from(t0).map(c => DX.BB[c] || c).join('')); }
    if (n === 'mathcal' || n === 'mathscr' || n === 'mathsf' || n === 'mathtt' || n === 'mathfrak' || n === 'displaystyle' || n === 'textstyle' || n === 'scriptstyle' || n === 'limits' || n === 'nolimits' || n === 'big' || n === 'Big' || n === 'bigg' || n === 'Bigg') return n.match(/^(math|boldsymbol)/) ? parseGroupE() : '';
    if (n === 'overline' || n === 'bar') return '<m:bar><m:barPr><m:pos m:val="top"/><m:ctrlPr>' + RF + '</m:ctrlPr></m:barPr>' + E('e', parseGroupE()) + '</m:bar>';
    if (n === 'underline') return '<m:bar><m:barPr><m:pos m:val="bot"/><m:ctrlPr>' + RF + '</m:ctrlPr></m:barPr>' + E('e', parseGroupE()) + '</m:bar>';
    if (n === 'vec' || n === 'overrightarrow') return withAcc('⃗', parseGroupE());
    if (n === 'hat' || n === 'widehat') return withAcc('̂', parseGroupE());
    if (n === 'tilde' || n === 'widetilde') return withAcc('̃', parseGroupE());
    if (n === 'dot') return withAcc('̇', parseGroupE());
    if (n === 'ddot') return withAcc('̈', parseGroupE());
    if (n === 'overbrace') return '<m:groupChr><m:groupChrPr><m:chr m:val="⏞"/><m:pos m:val="top"/><m:vertJc m:val="bot"/><m:ctrlPr>' + RF + '</m:ctrlPr></m:groupChrPr>' + E('e', parseGroupE()) + '</m:groupChr>';
    if (n === 'underbrace') return '<m:groupChr><m:groupChrPr><m:chr m:val="⏟"/><m:pos m:val="bot"/><m:vertJc m:val="top"/><m:ctrlPr>' + RF + '</m:ctrlPr></m:groupChrPr>' + E('e', parseGroupE()) + '</m:groupChr>';
    if (n === 'left') {
      const b = delim(tk[p++]);
      const inner = parseSeq(x => isCmd(x, 'right'));
      let e = ''; if (isCmd(tk[p], 'right')) { p++; e = delim(tk[p++]); }
      return dBox(b, e, inner);
    }
    if (n === 'right') { p++; return ''; }
    if (n === 'begin') {
      const name = raw();
      const body = parseEnv(name);
      if (name === 'cases') return dBox('{', '', body);
      return body;
    }
    if (n === 'end') { raw(); return ''; }
    if (n === 'quad' || n === 'qquad' || n === 'enspace') return run(n === 'quad' ? '  ' : '    ');
    if (n === 'hspace' || n === 'vspace' || n === 'kern') { raw(); return ''; }
    if (n === 'pmod') { return run('  (mod ', 'p') + parseGroupE() + run(')'); }
    if (n === 'not') { const nx = tk[p++]; const c = nx && (nx.k === 'ch' ? nx.v : DX.OP[nx.v] || ''); const m = { '=': '≠', '<': '≮', '>': '≯', '∈': '∉', '⊂': '⊄' }[c]; return run(m || c); }
    if (Object.prototype.hasOwnProperty.call(DX.NARY, n)) return null; // ditangani parseScripts
    if (DX.FN.indexOf(n) >= 0) { const nx = tk[p]; const sp = nx && !(isCh(nx, '(') || isCh(nx, '_') || isCh(nx, '^') || isCh(nx, '}')) ? run(' ') : ''; return run(n, 'p') + sp; }
    if (Object.prototype.hasOwnProperty.call(DX.GR, n)) return run(DX.GR[n]);
    if (Object.prototype.hasOwnProperty.call(DX.OP, n)) return run(DX.OP[n]);
    return run(n, 'p');
  }
  function parseScripts() {
    const t0 = tk[p];
    // operator besar (∑ ∫ …) atau lim dengan batas
    if (t0 && t0.k === 'cmd' && (Object.prototype.hasOwnProperty.call(DX.NARY, t0.v) || (t0.v === 'lim' && (isCh(tk[p + 1], '_') || isCh(tk[p + 1], '^'))) || (['max', 'min', 'sup', 'inf'].indexOf(t0.v) >= 0 && isCh(tk[p + 1], '_')))) {
      p++; let sub = '', sup = '', hs = false, hp = false;
      while (isCh(tk[p], '_') || isCh(tk[p], '^')) { const w = tk[p++].v; const g = parseGroupE(); if (w === '_') { sub = g; hs = true; } else { sup = g; hp = true; } }
      if (!Object.prototype.hasOwnProperty.call(DX.NARY, t0.v)) {
        return '<m:limLow><m:limLowPr><m:ctrlPr>' + RF + '</m:ctrlPr></m:limLowPr>' + E('e', run(t0.v, 'p')) + E('lim', sub) + '</m:limLow>' + (hp ? '<m:sSup><m:sSupPr><m:ctrlPr>' + RF + '</m:ctrlPr></m:sSupPr>' + E('e', '') + E('sup', sup) + '</m:sSup>' : '');
      }
      const body = (() => { const nx = tk[p]; if (!nx || isCh(nx, '}') || isCmd(nx, 'right') || isCmd(nx, 'end') || isCh(nx, '&') || (nx.k === 'esc' && nx.v === '\\')) return ''; return parseScripts(); })();
      const isInt = /^(int|iint|iiint|oint)$/.test(t0.v);
      return '<m:nary><m:naryPr><m:chr m:val="' + DX.NARY[t0.v] + '"/><m:limLoc m:val="' + (isInt ? 'subSup' : 'undOvr') + '"/>' + (hs ? '' : '<m:subHide m:val="1"/>') + (hp ? '' : '<m:supHide m:val="1"/>') + '<m:ctrlPr>' + RF + '</m:ctrlPr></m:naryPr>' + E('sub', sub) + E('sup', sup) + E('e', body) + '</m:nary>';
    }
    let base = parseAtom(); if (base === null) base = '';
    let sub = null, sup = null;
    while (p < tk.length) {
      const t = tk[p];
      if (isCh(t, '^')) { p++; const g = parseGroupE(); sup = sup === null ? g : sup + g; }
      else if (isCh(t, '_')) { p++; const g = parseGroupE(); sub = sub === null ? g : sub + g; }
      else if (isCh(t, '\'')) { p++; sup = (sup || '') + run('′'); }
      else break;
    }
    if (sub !== null && sup !== null) return '<m:sSubSup><m:sSubSupPr><m:ctrlPr>' + RF + '</m:ctrlPr></m:sSubSupPr>' + E('e', base) + E('sub', sub) + E('sup', sup) + '</m:sSubSup>';
    if (sup !== null) return '<m:sSup><m:sSupPr><m:ctrlPr>' + RF + '</m:ctrlPr></m:sSupPr>' + E('e', base) + E('sup', sup) + '</m:sSup>';
    if (sub !== null) return '<m:sSub><m:sSubPr><m:ctrlPr>' + RF + '</m:ctrlPr></m:sSubPr>' + E('e', base) + E('sub', sub) + '</m:sSub>';
    return base;
  }
  const out = parseSeq(null);
  if (!out) throw new Error('kosong');
  return out;
};

/* --- Teks soal (sintaks rich) -> segmen --- */
DX.imgId = u => { const m = /(?:thumbnail\?id=|uc\?(?:export=view&(?:amp;)?)?id=|file\/d\/)([\w-]{8,})/.exec(String(u || '')); return m ? m[1] : ''; };
DX.segs = text => {
  let src = String(text === null || text === undefined ? '' : text).replace(/\r\n?/g, '\n').trim();
  if (/^https:\/\/\S+$/i.test(src) && DX.imgId(src)) src = '![gambar](' + src + ')';
  const out = [], re = /!\[([^\]]*)\]\(([^)\s]+)\)|\$\$([\s\S]+?)\$\$|\$([^$\n]+?)\$|\\\(([\s\S]+?)\\\)|\\\[([\s\S]+?)\\\]|\n/g;
  let last = 0, m;
  const push = v => { if (v) out.push({ t: 'text', v: v }); };
  while ((m = re.exec(src))) {
    push(src.slice(last, m.index)); last = re.lastIndex;
    if (m[2] !== undefined) out.push({ t: 'img', id: DX.imgId(m[2]), alt: m[1] });
    else if (m[0] === '\n') out.push({ t: 'br' });
    else { const tx = m[3] || m[4] || m[5] || m[6] || ''; if (tx.trim()) out.push({ t: 'math', v: tx }); }
  }
  push(src.slice(last));
  return out;
};

/* --- ZIP (tanpa kompresi) --- */
DX.crcT = (() => { const t = new Uint32Array(256); for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; } return t; })();
DX.crc = d => { let c = 0xFFFFFFFF; for (let i = 0; i < d.length; i++) c = DX.crcT[(c ^ d[i]) & 255] ^ (c >>> 8); return (c ^ 0xFFFFFFFF) >>> 0; };
DX.zip = files => {
  const enc = new TextEncoder(), parts = [], cen = []; let off = 0;
  const DATE = ((2026 - 1980) << 9) | (11 << 5) | 21;
  files.forEach(f => {
    const nb = enc.encode(f.name), data = typeof f.data === 'string' ? enc.encode(f.data) : f.data, crc = DX.crc(data), sz = data.length;
    const lh = new DataView(new ArrayBuffer(30));
    lh.setUint32(0, 0x04034b50, true); lh.setUint16(4, 20, true); lh.setUint16(6, 0x0800, true); lh.setUint16(8, 0, true); lh.setUint16(10, 0, true); lh.setUint16(12, DATE, true);
    lh.setUint32(14, crc, true); lh.setUint32(18, sz, true); lh.setUint32(22, sz, true); lh.setUint16(26, nb.length, true); lh.setUint16(28, 0, true);
    parts.push(new Uint8Array(lh.buffer), nb, data);
    const ch = new DataView(new ArrayBuffer(46));
    ch.setUint32(0, 0x02014b50, true); ch.setUint16(4, 20, true); ch.setUint16(6, 20, true); ch.setUint16(8, 0x0800, true); ch.setUint16(10, 0, true); ch.setUint16(12, 0, true); ch.setUint16(14, DATE, true);
    ch.setUint32(16, crc, true); ch.setUint32(20, sz, true); ch.setUint32(24, sz, true); ch.setUint16(28, nb.length, true); ch.setUint32(42, off, true);
    cen.push(new Uint8Array(ch.buffer), nb);
    off += 30 + nb.length + sz;
  });
  const cs = off; let csz = 0; cen.forEach(c => { parts.push(c); csz += c.length; });
  const ed = new DataView(new ArrayBuffer(22));
  ed.setUint32(0, 0x06054b50, true); ed.setUint16(8, files.length, true); ed.setUint16(10, files.length, true); ed.setUint32(12, csz, true); ed.setUint32(16, cs, true);
  parts.push(new Uint8Array(ed.buffer));
  return new Blob(parts, { type: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' });
};

/* --- Gambar: muat, perkecil, ubah ke JPEG/PNG --- */
/** "X" → "X (Sepuluh)"; beberapa kelas setingkat → "X-1, X-2 (Sepuluh)". */
const KLS_W = { XII: 'Dua Belas', XI: 'Sebelas', X: 'Sepuluh', IX: 'Sembilan', VIII: 'Delapan', VII: 'Tujuh', 12: 'Dua Belas', 11: 'Sebelas', 10: 'Sepuluh', 9: 'Sembilan', 8: 'Delapan', 7: 'Tujuh' };
function kelasLabel(k) {
  const a = csv(k); if (!a.length) return '';
  const w = a.map(x => { const m = /^(XII|XI|X|IX|VIII|VII|1[0-2]|[7-9])(?![IVX0-9])/i.exec(x.trim()); return m ? KLS_W[m[1].toUpperCase()] : ''; });
  const same = w[0] && w.every(x => x === w[0]);
  return a.join(', ') + (same ? ' (' + w[0] + ')' : '');
}
DX.prep = async images => {
  const res = {};
  await Promise.all(Object.keys(images || {}).map(id => new Promise(done => {
    const im = new Image();
    im.onload = () => {
      try {
        const MAX = 900, k = Math.min(1, MAX / Math.max(im.naturalWidth, im.naturalHeight)), w = Math.max(1, Math.round(im.naturalWidth * k)), h = Math.max(1, Math.round(im.naturalHeight * k));
        const cv = document.createElement('canvas'); cv.width = w; cv.height = h; const cx = cv.getContext('2d'); cx.fillStyle = '#fff'; cx.fillRect(0, 0, w, h); cx.drawImage(im, 0, 0, w, h);
        const url = cv.toDataURL('image/jpeg', 0.88), bin = atob(url.split(',')[1]), u8 = new Uint8Array(bin.length);
        for (let i = 0; i < bin.length; i++) u8[i] = bin.charCodeAt(i);
        res[id] = { w: w, h: h, data: u8 };
      } catch (e) { /* lewati */ }
      done();
    };
    im.onerror = () => done();
    im.src = images[id];
  })));
  return res;
};

/* --- Penyusun dokumen --- */
DX.build = (d, pics, opt) => {
  const NS = 'xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships" xmlns:wp="http://schemas.openxmlformats.org/drawingml/2006/wordprocessingDrawing" xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" xmlns:pic="http://schemas.openxmlformats.org/drawingml/2006/picture" xmlns:m="http://schemas.openxmlformats.org/officeDocument/2006/math"';
  const used = {}; let dn = 0; // id gambar terpakai -> rId
  const rid = id => used[id] || (used[id] = 'rIdImg' + (Object.keys(used).length + 1));
  const T = (v, o) => '<w:r>' + (o && (o.b || o.i || o.sz) ? '<w:rPr>' + (o.b ? '<w:b/>' : '') + (o.i ? '<w:i/>' : '') + (o.sz ? '<w:sz w:val="' + o.sz + '"/><w:szCs w:val="' + o.sz + '"/>' : '') + '</w:rPr>' : '') + String(v).split('\t').map(x => x === '' ? '' : '<w:t xml:space="preserve">' + DX.xe(x) + '</w:t>').join('<w:tab/>') + '</w:r>';
  const TAB = '<w:r><w:tab/></w:r>';
  const MATH = tx => { try { return '<m:oMath>' + DX.omml(tx) + '</m:oMath>'; } catch (e) { return T(DX.tex(tx)); } };
  const IMG = (id, maxW, maxH) => {
    const p = pics[id]; if (!p) return T('[gambar]');
    const k = Math.min(1, maxW / p.w, maxH / p.h), w = Math.round(p.w * k * 9525), h = Math.round(p.h * k * 9525), n = ++dn, r = rid(id);
    return '<w:r><w:drawing><wp:inline distT="0" distB="0" distL="0" distR="0"><wp:extent cx="' + w + '" cy="' + h + '"/><wp:docPr id="' + n + '" name="Gambar ' + n + '"/><wp:cNvGraphicFramePr><a:graphicFrameLocks noChangeAspect="1"/></wp:cNvGraphicFramePr><a:graphic><a:graphicData uri="http://schemas.openxmlformats.org/drawingml/2006/picture"><pic:pic><pic:nvPicPr><pic:cNvPr id="' + n + '" name="g' + n + '.jpg"/><pic:cNvPicPr/></pic:nvPicPr><pic:blipFill><a:blip r:embed="' + r + '"/><a:stretch><a:fillRect/></a:stretch></pic:blipFill><pic:spPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="' + w + '" cy="' + h + '"/></a:xfrm><a:prstGeom prst="rect"><a:avLst/></a:prstGeom></pic:spPr></pic:pic></a:graphicData></a:graphic></wp:inline></w:drawing></w:r>';
  };
  const P = (inner, o) => { o = o || {}; return '<w:p><w:pPr>' + (o.keep ? '<w:keepNext/>' : '') + (o.brk ? '<w:pageBreakBefore/>' : '') + (o.border ? '<w:pBdr><w:bottom w:val="single" w:sz="8" w:space="4" w:color="000000"/></w:pBdr>' : '') + (o.tabs ? '<w:tabs>' + o.tabs.map(t => '<w:tab w:val="left" w:pos="' + t + '"/>').join('') + '</w:tabs>' : '') + '<w:spacing w:before="' + (o.before || 0) + '" w:after="' + (o.after === undefined ? 80 : o.after) + '" w:line="276" w:lineRule="auto"/>' + (o.left !== undefined ? '<w:ind w:left="' + o.left + '"' + (o.hang ? ' w:hanging="' + o.hang + '"' : '') + '/>' : '') + (o.jc ? '<w:jc w:val="' + o.jc + '"/>' : '') + '</w:pPr>' + inner + '</w:p>'; };
  // segmen -> run. blok=true: gambar di baris sendiri (soal); false: sebaris (opsi)
  // *miring*: pisahkan dulu (rumus $…$ dibiarkan utuh), lalu tiap potongan diproses seperti biasa
  const ITAL = /\\\$|\$\$[\s\S]+?\$\$|\$[^$\n]+?\$|\*([^\s*](?:[^*\n]*[^\s*])?)\*/g;
  const itSplit = s => { const out = []; let last = 0, m; s = String(s === null || s === undefined ? '' : s); ITAL.lastIndex = 0; while ((m = ITAL.exec(s))) { if (m[1] === undefined) continue; if (m.index > last) out.push({ v: s.slice(last, m.index), i: 0 }); out.push({ v: m[1], i: 1 }); last = m.index + m[0].length; } if (last < s.length) out.push({ v: s.slice(last), i: 0 }); return out; };
  const onlyImg = t => /^\s*(!\[[^\]]*\]\([^)\s]+\)|https:\/\/\S+)\s*$/.test(String(t || '')) && !!DX.imgId(String(t).replace(/^\s*!\[[^\]]*\]\(([^)\s]+)\)\s*$/, '$1'));
  const runs = (text, blok) => { const big = !blok && onlyImg(text); return itSplit(text).map(p => DX.segs(p.v).map(g => g.t === 'text' ? T(g.v, p.i ? { i: 1 } : null) : g.t === 'math' ? MATH(g.v) : g.t === 'br' ? '<w:r><w:br/></w:r>' : (blok ? '<w:r><w:br/></w:r>' + IMG(g.id, 380, 260) + '<w:r><w:br/></w:r>' : big ? IMG(g.id, 230, 170) : IMG(g.id, 170, 130))).join('')).join(''); };
  // --- tabel ---
  const SPC = '<w:p><w:pPr><w:spacing w:before="0" w:after="0" w:line="120" w:lineRule="exact"/></w:pPr></w:p>';
  const cruns = (text, bold, mw, mh) => {
    let out = '';
    String(text === null || text === undefined ? '' : text).split(/\*\*/).forEach((part, i) => {
      if (!part) return; const b = bold || i % 2 === 1, lead = /^\s/.test(part), trail = /\s$/.test(part) && part.trim();
      if (!part.trim()) { out += T(' ', { b: b }); return; }
      if (lead) out += T(' ');
      itSplit(part).forEach(p => DX.segs(p.v).forEach(g => { out += g.t === 'text' ? T(g.v, { b: b, i: p.i }) : g.t === 'math' ? MATH(g.v) : g.t === 'br' ? '<w:r><w:br/></w:r>' : IMG(g.id, mw, mh); }));
      if (trail) out += T(' ');
    });
    return out;
  };
  const TBL = (b, left) => {
    left = left || 0; const W = 9026 - left - 20, nc = b.rows[0].length;
    const wt = []; for (let c = 0; c < nc; c++) { let m = 4; b.rows.forEach(r => { const L = String(r[c] || '').replace(/!\[[^\]]*\]\([^)]*\)/g, 'xxxxxx').replace(/<br\s*\/?>/gi, ' ').length; if (L > m) m = L; }); wt.push(Math.min(m, 36)); }
    const sum = wt.reduce((a, x) => a + x, 0), MIN = 700; let cw = wt.map(x => Math.max(MIN, Math.round(W * x / sum)));
    const over = cw.reduce((a, x) => a + x, 0) - W; if (over) cw[cw.indexOf(Math.max.apply(null, cw))] -= over;
    const bd = ['top', 'left', 'bottom', 'right', 'insideH', 'insideV'].map(k => '<w:' + k + ' w:val="single" w:sz="4" w:space="0" w:color="000000"/>').join('');
    let x = '<w:tbl><w:tblPr><w:tblW w:w="' + W + '" w:type="dxa"/><w:tblInd w:w="' + left + '" w:type="dxa"/><w:tblBorders>' + bd + '</w:tblBorders><w:tblLayout w:type="fixed"/><w:tblCellMar><w:top w:w="40" w:type="dxa"/><w:left w:w="90" w:type="dxa"/><w:bottom w:w="40" w:type="dxa"/><w:right w:w="90" w:type="dxa"/></w:tblCellMar></w:tblPr><w:tblGrid>' + cw.map(w => '<w:gridCol w:w="' + w + '"/>').join('') + '</w:tblGrid>';
    b.rows.forEach((r, ri) => {
      const hd = b.head && ri === 0;
      x += '<w:tr><w:trPr><w:cantSplit/>' + (hd ? '<w:tblHeader/>' : '') + '</w:trPr>';
      r.forEach((cell, c) => {
        const al = (b.align && b.align[c]) || (hd ? 'center' : 'left');
        x += '<w:tc><w:tcPr><w:tcW w:w="' + cw[c] + '" w:type="dxa"/>' + (hd ? '<w:shd w:val="clear" w:color="auto" w:fill="D9D9D9"/>' : '') + '<w:vAlign w:val="center"/></w:tcPr>';
        String(cell === null || cell === undefined ? '' : cell).split(/<br\s*\/?>/i).forEach(line => {
          x += '<w:p><w:pPr>' + (ri < b.rows.length - 1 ? '<w:keepNext/>' : '') + '<w:spacing w:before="0" w:after="0"/><w:jc w:val="' + al + '"/></w:pPr>' + cruns(line, hd, Math.max(60, Math.round(cw[c] / 20 * 0.9)), 130) + '</w:p>';
        });
        x += '</w:tc>';
      });
      x += '</w:tr>';
    });
    return x + '</w:tbl>';
  };
  // teks soal (boleh bertabel) -> daftar elemen body. lead = nomor (run), suffix = run tambahan di akhir
  const qBlocks = (lead, text, o) => {
    o = o || {}; const blocks = QT.split(String(text || '')).filter(b => b.t === 'tbl' || String(b.v).trim());
    const post = o.suffix || '', lf = o.left || 454, first = { left: lf, hang: 454, tabs: [lf], keep: 1 };
    if (!blocks.some(b => b.t === 'tbl')) return [P(lead + runs(text, !o.inline) + post, { left: lf, hang: 454, tabs: [lf], keep: o.keep, after: o.after })];
    const out = []; let led = false;
    blocks.forEach((b, i) => {
      const last = i === blocks.length - 1;
      if (b.t === 'p') {
        const r = runs(b.v, !o.inline);
        if (!led) { led = true; out.push(P(lead + r + (last ? post : ''), Object.assign({}, first, { after: last ? o.after : 60, keep: !last || o.keep }))); }
        else out.push(P(r + (last ? post : ''), { left: lf, keep: !last, after: last ? o.after : 60 }));
      } else {
        if (!led) { led = true; out.push(P(lead, Object.assign({}, first, { after: 40 }))); }
        out.push(TBL(b, lf)); out.push(SPC);
        if (last) out.push(P(post || '', { left: lf, after: o.after, keep: 0 }));
      }
    });
    return out;
  };
  const u = d.ujian, body = [];
  if (opt.custom) opt.custom.forEach(c => { if (c.tbl) { body.push(TBL(c.tbl, c.left || 0)); body.push(SPC); } else body.push(P(T(c.t, c), c.o || {})); });
  // soal berwacana sama dikelompokkan berurutan (urutan kemunculan pertama dipertahankan)
  const grp = list => { const by = {}, out = []; list.forEach(s => { const w = wacSplit(s.teks).w; if (!w) { out.push([s]); return; } if (!by[w]) { by[w] = []; out.push(by[w]); } by[w].push(s); }); return [].concat.apply([], out); };
  const pg = grp(d.soal.filter(s => s.jenis === 'PG')), es = grp(d.soal.filter(s => s.jenis !== 'PG'));
  /** Cetak wacana sekali di awal kelompok: "Bacalah teks berikut untuk menjawab soal nomor 3–5!" */
  const wacHead = (list, i, no0) => {
    const w = wacSplit(list[i].teks).w; if (!w || (i > 0 && wacSplit(list[i - 1].teks).w === w)) return;
    let j = i; while (j + 1 < list.length && wacSplit(list[j + 1].teks).w === w) j++;
    const a = no0 + 1, b = no0 + 1 + (j - i);
    body.push(P(T(a === b ? 'Bacalah teks berikut untuk menjawab soal nomor ' + a + '!' : 'Bacalah teks berikut untuk menjawab soal nomor ' + a + ' sampai ' + b + '!', { b: 1, i: 1 }), { left: 454, before: 120, after: 60, keep: 1 }));
    qBlocks(T('\t'), w, { keep: 1, after: 120 }).forEach(x => body.push(x));
  };
  if (!opt.custom) {
  // ---- KOP: logo + nama sekolah/judul/tahun, garis ganda, lalu tabel identitas ----
  const K = opt.kop || {};
  const kTxt = (t, o) => '<w:p><w:pPr><w:spacing w:before="0" w:after="0" w:line="264" w:lineRule="auto"/><w:jc w:val="center"/></w:pPr>' + T(t, o) + '</w:p>';
  const cell = (w, inner, o) => { o = o || {}; return '<w:tc><w:tcPr><w:tcW w:w="' + w + '" w:type="dxa"/>' + (o.v ? '<w:vAlign w:val="center"/>' : '') + '</w:tcPr>' + inner + '</w:tc>'; };
  const NOB = '<w:top w:val="nil"/><w:left w:val="nil"/><w:right w:val="nil"/><w:insideH w:val="nil"/><w:insideV w:val="nil"/>';
  const LINE = bd => '<w:p><w:pPr><w:pBdr><w:bottom w:val="' + bd + '" w:sz="' + (bd === 'double' ? 4 : 18) + '" w:space="1" w:color="000000"/></w:pBdr><w:spacing w:before="0" w:after="60" w:line="80" w:lineRule="exact"/></w:pPr></w:p>';
  const tbl = (cols, rows) => '<w:tbl><w:tblPr><w:tblW w:w="9026" w:type="dxa"/><w:tblLayout w:type="fixed"/><w:tblBorders>' + NOB + '<w:bottom w:val="nil"/></w:tblBorders><w:tblCellMar><w:left w:w="57" w:type="dxa"/><w:right w:w="57" w:type="dxa"/></w:tblCellMar></w:tblPr><w:tblGrid>' + cols.map(c => '<w:gridCol w:w="' + c + '"/>').join('') + '</w:tblGrid>' + rows.join('') + '</w:tbl>';
  const logo = pics._logo ? '<w:p><w:pPr><w:spacing w:before="0" w:after="0"/><w:jc w:val="center"/></w:pPr>' + IMG('_logo', 92, 92) + '</w:p>' : '<w:p/>';
  const judul = [String(K.sekolah || d.sekolah || '').toUpperCase(), String(K.judul || u.nama || '').toUpperCase(), d.tahun ? 'TAHUN PELAJARAN ' + d.tahun : ''].filter(x => x.trim());
  body.push(tbl([1700, 7326], ['<w:tr>' + cell(1700, logo, { v: 1 }) + cell(7326, judul.map((t, i) => kTxt(t, { b: i === 0, sz: 24 })).join('') || '<w:p/>', { v: 1 }) + '</w:tr>']));
  body.push(LINE('thickThinSmallGap'));
  const idP = t => '<w:p><w:pPr><w:spacing w:before="20" w:after="20"/></w:pPr>' + T(t) + '</w:p>';
  const kelasTxt = kelasLabel(u.kelas);
  const L = [['Bidang Studi', K.mapel || u.mapel], ['Nama Guru', K.guru || ''], ['Hari / Tanggal', K.tanggal || ''], ['Waktu', u.durasi ? u.durasi + ' menit' : '']];
  const R = opt.identitas ? [['Nama Siswa', ''], ['Kelas', kelasTxt], ['Jurusan', K.jurusan || ''], ['No. Absen', '']] : [['Kelas', kelasTxt], ['Jurusan', K.jurusan || ''], ['Jumlah Soal', d.soal.length + ' butir'], ['', '']];
  body.push(tbl([1650, 3350, 1350, 2676], L.map((l, i) => '<w:tr>' + cell(1650, idP(l[0])) + cell(3350, idP(l[0] ? ': ' + (l[1] || '') : '')) + cell(1350, idP(R[i][0])) + cell(2676, idP(R[i][0] ? ': ' + (R[i][1] || '') : '')) + '</w:tr>')));
  body.push(LINE('double')); body.push(P('', { after: 40 }));
  let no = 0;
  const optLetters = ['A', 'B', 'C', 'D', 'E'];
  if (pg.length) {
    body.push(P(T('I. PILIHAN GANDA', { b: 1 }), { before: 160, after: 20, keep: 1 }));
    body.push(P(T('Pilihlah salah satu jawaban yang paling tepat!', { i: 1 }), { after: 120, keep: 1 }));
    pg.forEach((s, i) => {
      wacHead(pg, i, no);
      no++;
      const gb = DX.imgId(s.gambar);
      const sp = wacSplit(s.teks);
      qBlocks(T(no + '.\t'), sp.q, { keep: 1, after: gb ? 40 : 60 }).forEach(x => body.push(x));
      if (gb) body.push(P(IMG(gb, 380, 260), { left: 454, jc: 'left', keep: 1, after: 60 }));
      const os = optLetters.filter(L => String(s['opsi' + L] || '').trim() !== '');
      os.forEach((L, i) => qBlocks(T(L.toLowerCase() + '.\t'), s['opsi' + L], { left: 908, inline: true, keep: i < os.length - 1, after: i === os.length - 1 ? 140 : 30 }).forEach(x => body.push(x)));
    });
  }
  if (es.length) {
    let n2 = 0;
    body.push(P(T((pg.length ? 'II' : 'I') + '. ESAI / URAIAN', { b: 1 }), { before: 200, after: 20, keep: 1 }));
    body.push(P(T('Jawablah pertanyaan-pertanyaan berikut dengan jelas dan benar!', { i: 1 }), { after: 120, keep: 1 }));
    es.forEach((s, i) => {
      wacHead(es, i, n2);
      n2++; no++;
      const gb = DX.imgId(s.gambar);
      const sp = wacSplit(s.teks);
      qBlocks(T(n2 + '.\t'), sp.q, { keep: !!gb, after: 140, suffix: T('  (skor ' + s.bobot + ')', { i: 1 }) }).forEach(x => body.push(x));
      if (gb) body.push(P(IMG(gb, 380, 260), { left: 454, after: 140 }));
    });
  }
  if (opt.kunci) {
    body.push(P(T('KUNCI JAWABAN', { b: 1, sz: 28 }), { jc: 'center', brk: 1, after: 20 }));
    body.push(P(T((u.nama || '') + ' · ' + (u.mapel || '')), { jc: 'center', after: 200 }));
    if (pg.length) {
      body.push(P(T('Pilihan Ganda', { b: 1 }), { after: 80 }));
      body.push(P(T(pg.map((s, i) => (i + 1) + '. ' + String(s.kunci || '-').toLowerCase()).join('     ')), { after: 160 }));
    }
    if (es.length) {
      body.push(P(T('Esai / Uraian (pedoman penilaian)', { b: 1 }), { after: 80 }));
      es.forEach((s, i) => { const sf = T('  [skor ' + s.bobot + ']', { i: 1 }); if (String(s.kunci || '').trim()) qBlocks(T((i + 1) + '.\t'), s.kunci, { after: 100, suffix: sf }).forEach(x => body.push(x)); else body.push(P(T((i + 1) + '.\t') + T('(pedoman belum diisi)', { i: 1 }) + sf, { left: 454, hang: 454, tabs: [454], after: 100 })); });
    }
  }
  }
  const sect = '<w:sectPr><w:footerReference w:type="default" r:id="rIdFtr"/><w:pgSz w:w="11906" w:h="16838"/><w:pgMar w:top="1440" w:right="1440" w:bottom="1440" w:left="1440" w:header="708" w:footer="708" w:gutter="0"/></w:sectPr>';
  const doc = '<\u003Fxml version="1.0" encoding="UTF-8" standalone="yes"?><w:document ' + NS + '><w:body>' + body.join('') + sect + '</w:body></w:document>';
  const F = '<w:rFonts w:ascii="Times New Roman" w:hAnsi="Times New Roman" w:cs="Times New Roman" w:eastAsia="Times New Roman"/>';
  const styles = '<\u003Fxml version="1.0" encoding="UTF-8" standalone="yes"?><w:styles xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:docDefaults><w:rPrDefault><w:rPr>' + F + '<w:sz w:val="24"/><w:szCs w:val="24"/><w:lang w:val="id-ID"/></w:rPr></w:rPrDefault><w:pPrDefault><w:pPr><w:spacing w:after="80" w:line="276" w:lineRule="auto"/></w:pPr></w:pPrDefault></w:docDefaults><w:style w:type="paragraph" w:default="1" w:styleId="Normal"><w:name w:val="Normal"/><w:qFormat/><w:rPr>' + F + '<w:sz w:val="24"/><w:szCs w:val="24"/></w:rPr></w:style></w:styles>';
  const ftr = '<\u003Fxml version="1.0" encoding="UTF-8" standalone="yes"?><w:ftr ' + NS + '><w:p><w:pPr><w:jc w:val="center"/></w:pPr><w:r><w:t xml:space="preserve">Halaman </w:t></w:r><w:r><w:fldChar w:fldCharType="begin"/></w:r><w:r><w:instrText xml:space="preserve"> PAGE </w:instrText></w:r><w:r><w:fldChar w:fldCharType="separate"/></w:r><w:r><w:t>1</w:t></w:r><w:r><w:fldChar w:fldCharType="end"/></w:r></w:p></w:ftr>';
  const ids = Object.keys(used);
  const rels = '<\u003Fxml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rIdSty" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/><Relationship Id="rIdFtr" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/footer" Target="footer1.xml"/>' + ids.map((id, i) => '<Relationship Id="' + used[id] + '" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/image" Target="media/img' + (i + 1) + '.jpg"/>').join('') + '</Relationships>';
  const ct = '<\u003Fxml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Default Extension="jpg" ContentType="image/jpeg"/><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/><Override PartName="/word/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.styles+xml"/><Override PartName="/word/footer1.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.footer+xml"/></Types>';
  const root = '<\u003Fxml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/></Relationships>';
  const files = [{ name: '[Content_Types].xml', data: ct }, { name: '_rels/.rels', data: root }, { name: 'word/document.xml', data: doc }, { name: 'word/styles.xml', data: styles }, { name: 'word/footer1.xml', data: ftr }, { name: 'word/_rels/document.xml.rels', data: rels }];
  ids.forEach((id, i) => files.push({ name: 'word/media/img' + (i + 1) + '.jpg', data: pics[id].data }));
  return DX.zip(files);
};

/* --- UI: dialog + unduh --- */
ACT.expSoal = el => {
  const id = el.dataset.id, u = S.ujian.find(x => x.id === id); if (!u) return;
  const ls = k => { try { return localStorage.getItem('cbt.kop.' + k) || ''; } catch (e) { return ''; } };
  const md = D(u.mulai), pb = userById(u.createdBy);
  const kop = {
    sekolah: ls('sekolah') || S.cfg.school || '', judul: ls('judul.' + id) || u.nama || '',
    guru: ls('guru.' + id) || (pb ? pb.nama : can('guru') ? S.user.nama : ''),
    tanggal: md ? HARI_L[md.getDay()] + ', ' + md.getDate() + ' ' + BLN_L[md.getMonth()] + ' ' + md.getFullYear() : '',
    jurusan: Array.isArray(u.jurusan) ? u.jurusan.join(', ') : String(u.jurusan || '')
  };
  const fld = (k, lb, ph) => '<div class="field"><label class="label" for="ex-' + k + '">' + lb + '</label><input class="input" id="ex-' + k + '" value="' + esc(kop[k]) + '" placeholder="' + esc(ph || '') + '"></div>';
  const h = openModal({
    title: 'Unduh Soal (Word)', icon: 'download', size: 'md', sticky: true, sub: u.nama,
    body: '<div class="muted small" style="margin-bottom:12px">Berkas <b>.docx</b> dengan huruf <b>Times New Roman 12</b>, kertas A4. Soal pilihan ganda tampil lebih dulu, lalu esai. Rumus matematika menjadi persamaan Word yang bisa diedit (pecahan, akar, pangkat, sistem pertidaksamaan, dll); gambar di soal maupun opsi ikut tampil; tabel (di soal, opsi, dan pedoman) tetap berbentuk tabel Word.</div>' +
      '<b class="small">Kop dokumen</b><div class="muted xs" style="margin:2px 0 8px">Logo sekolah, nama sekolah, judul ujian, dan tahun pelajaran di bagian atas, lalu tabel Bidang Studi, Nama Guru, Hari/Tanggal, Kelas, dan Jurusan.</div>' +
      fld('sekolah', 'Nama sekolah', 'mis. SEKOLAH MENENGAH KEJURUAN (SMK) MEDIA INFORMATIKA') +
      '<div class="mt8">' + fld('judul', 'Judul ujian', 'mis. PENILAIAN AKHIR SEMESTER (PAS) GANJIL') + '</div>' +
      '<div class="grid g2 mt8">' + fld('guru', 'Nama guru') + fld('tanggal', 'Hari / tanggal', 'boleh dikosongkan') + '</div>' +
      '<div class="mt8" style="margin-bottom:14px">' + fld('jurusan', 'Jurusan', 'kosongkan agar diisi siswa') + '</div>' +
      '<label class="chk" style="display:flex;gap:10px;align-items:center;margin-bottom:10px"><input type="checkbox" id="ex-id" checked> Sertakan kolom identitas (Nama, Kelas, No. Absen)</label>' +
      '<label class="chk" style="display:flex;gap:10px;align-items:center"><input type="checkbox" id="ex-key"> Sertakan kunci jawaban (halaman terakhir)</label>',
    foot: '<button class="btn btn-outline" data-a="mClose">Batal</button><button class="btn btn-primary" id="ex-go">' + ic('download', 's16') + 'Unduh .docx</button>'
  });
  $('#ex-go', h.el).onclick = async () => {
    const btn = $('#ex-go', h.el), opt = { identitas: $('#ex-id', h.el).checked, kunci: $('#ex-key', h.el).checked, kop: {} };
    ['sekolah', 'judul', 'guru', 'tanggal', 'jurusan'].forEach(k => { opt.kop[k] = $('#ex-' + k, h.el).value.trim(); });
    try { localStorage.setItem('cbt.kop.sekolah', opt.kop.sekolah); localStorage.setItem('cbt.kop.judul.' + id, opt.kop.judul); localStorage.setItem('cbt.kop.guru.' + id, opt.kop.guru); } catch (e) { }
    btn.disabled = true; btn.innerHTML = 'Menyiapkan…';
    try {
      const d = await call('apiExportSoalUjian', id);
      if (!d.soal.length) throw new Error('Ujian ini belum memiliki soal.');
      const imgs = Object.assign({}, d.images); if (!imgs._logo && S.cfg.logo) imgs._logo = S.cfg.logo;   // server lama: coba langsung dari URL logo
      if (!opt.kop.guru && d.ujian.guru) opt.kop.guru = d.ujian.guru;
      const pics = await DX.prep(imgs);
      const blob = DX.build(d, pics, opt);
      h.close();
      downloadBlob(blob, ('Soal_' + d.ujian.nama + '_' + (d.ujian.mapel || '')).replace(/[^\w\- ]+/g, '').trim().replace(/\s+/g, '_') + '.docx');
    } catch (e) { btn.disabled = false; btn.innerHTML = ic('download', 's16') + 'Unduh .docx'; fail(e, 'Gagal menyusun berkas Word'); }
  };
};

/* ==== 36-docimport ==== */
/* ---------- Impor soal dari Microsoft Word (.docx) + templat Word ---------- */
const DI = {};
const OM = { '×': '\\times ', '÷': '\\div ', '·': '\\cdot ', '≤': '\\le ', '≥': '\\ge ', '≠': '\\ne ', '±': '\\pm ', '∞': '\\infty ', 'π': '\\pi ', 'α': '\\alpha ', 'β': '\\beta ', 'γ': '\\gamma ', 'θ': '\\theta ', 'λ': '\\lambda ', 'μ': '\\mu ', 'σ': '\\sigma ', 'ω': '\\omega ', 'Δ': '\\Delta ', '°': '^\\circ ', '−': '-', '→': '\\to ', '≈': '\\approx ', '∠': '\\angle ', '△': '\\triangle ', '∑': '\\sum ', '∏': '\\prod ', '∫': '\\int ', '√': '\\sqrt' };
const OFN = ['log', 'ln', 'sin', 'cos', 'tan', 'cot', 'sec', 'csc', 'lim'];
/* OMML (rumus Word) -> LaTeX */
DI.kids = n => Array.from(n.childNodes).filter(x => x.nodeType === 1);
DI.sub = (n, name) => DI.kids(n).find(x => x.localName === name);
DI.om = n => {
  const k = DI.kids(n), all = () => k.map(DI.om).join(''), g = (x, nm) => { const c = DI.sub(x, nm); return c ? DI.om(c) : ''; };
  switch (n.localName) {
    case 't': return Array.from(n.textContent).map(c => OM[c] !== undefined ? OM[c] : c).join('').replace(/\b(log|ln|sin|cos|tan|cot|sec|csc|lim)\b/g, '\\$1 ');
    case 'f': return '\\frac{' + g(n, 'num') + '}{' + g(n, 'den') + '}';
    case 'rad': { const d = g(n, 'deg').trim(); return '\\sqrt' + (d ? '[' + d + ']' : '') + '{' + g(n, 'e') + '}'; }
    case 'sSup': return '{' + g(n, 'e') + '}^{' + g(n, 'sup') + '}';
    case 'sSub': return '{' + g(n, 'e') + '}_{' + g(n, 'sub') + '}';
    case 'sSubSup': return '{' + g(n, 'e') + '}_{' + g(n, 'sub') + '}^{' + g(n, 'sup') + '}';
    case 'd': { const pr = DI.sub(n, 'dPr'), ch = nm => { const c = pr && DI.sub(pr, nm); const v = c && (c.getAttribute('m:val') !== null ? c.getAttribute('m:val') : c.getAttribute('val')); return v === null || v === undefined ? null : v; }; const b = ch('begChr'), e = ch('endChr'); return (b === null ? '(' : b) + k.filter(x => x.localName === 'e').map(DI.om).join(',') + (e === null ? ')' : e); }
    case 'nary': { const pr = DI.sub(n, 'naryPr'), c = pr && DI.sub(pr, 'chr'), ch = c ? (c.getAttribute('m:val') || c.getAttribute('val')) : '∫', cmd = { '∑': '\\sum', '∏': '\\prod', '∫': '\\int' }[ch] || '\\int', s = g(n, 'sub'), p = g(n, 'sup'); return cmd + (s ? '_{' + s + '}' : '') + (p ? '^{' + p + '}' : '') + ' ' + g(n, 'e'); }
    case 'func': return g(n, 'fName') + ' ' + g(n, 'e');
    case 'rPr': case 'ctrlPr': case 'dPr': case 'naryPr': case 'fPr': case 'radPr': case 'sSupPr': case 'sSubPr': return '';
    default: return all();
  }
};
/* paragraf Word -> teks (rumus dibungkus $…$) */
DI.para = p => {
  let out = '', imgs = 0;
  const math = m => { m = m.trim(); if (!m) return; out = /[^$]\$$/.test(out) || out === '$' ? out.slice(0, -1) + ' ' + m + '$' : out + '$' + m + '$'; };
  const walk = n => {
    Array.from(n.childNodes).forEach(c => {
      if (c.nodeType !== 1) return;
      const ln = c.localName;
      if (ln === 'oMathPara') DI.kids(c).filter(x => x.localName === 'oMath').forEach(x => math(DI.om(x)));
      else if (ln === 'oMath') math(DI.om(c));
      else if (ln === 'r') {
        const va = DI.sub(c, 'rPr') && DI.sub(DI.sub(c, 'rPr'), 'vertAlign'), vv = va && (va.getAttribute('w:val') || va.getAttribute('val'));
        let txt = '';
        DI.kids(c).forEach(x => { if (x.localName === 't') txt += x.textContent; else if (x.localName === 'tab') txt += ' '; else if (x.localName === 'br' || x.localName === 'cr') txt += '\n'; else if (x.localName === 'drawing' || x.localName === 'pict') imgs++; else if (x.localName === 'oMath') { math(DI.om(x)); } });
        if (txt) { if (vv === 'superscript') math('^{' + txt.trim() + '}'); else if (vv === 'subscript') math('_{' + txt.trim() + '}'); else out += txt; }
      } else if (['hyperlink', 'ins', 'smartTag', 'sdt', 'sdtContent', 'fldSimple'].indexOf(ln) >= 0) walk(c);
    });
  };
  walk(p);
  return { text: out, imgs: imgs };
};
/* tabel Word (w:tbl) -> baris tabel pipa (| a | b |) */
DI.wattr = (n, nm) => n ? (n.getAttribute('w:' + nm) !== null ? n.getAttribute('w:' + nm) : n.getAttribute(nm)) : null;
DI.tbl = t => {
  const rows = [], jcs = []; let head = false, imgs = 0;
  DI.kids(t).filter(x => x.localName === 'tr').forEach((tr, ri) => {
    const cells = [], jc = [];
    let allBold = true, anyText = false, shaded = false;
    DI.kids(tr).filter(x => x.localName === 'tc').forEach(tc => {
      const tp = DI.sub(tc, 'tcPr'), gs = tp && DI.sub(tp, 'gridSpan'), vm = tp && DI.sub(tp, 'vMerge'), shd = tp && DI.sub(tp, 'shd');
      if (shd) { const f = (DI.wattr(shd, 'fill') || '').toLowerCase(); if (f && f !== 'auto' && f !== 'ffffff') shaded = true; }
      const paras = DI.kids(tc).filter(x => x.localName === 'p').map(p => {
        const r = DI.para(p); imgs += r.imgs;
        Array.from(p.getElementsByTagName('*')).filter(x => x.localName === 'r').forEach(rn => {
          if (!Array.from(rn.getElementsByTagName('*')).some(x => x.localName === 't' && x.textContent.trim())) return;
          anyText = true; const rp = DI.sub(rn, 'rPr'), b = rp && DI.sub(rp, 'b'), bv = b ? DI.wattr(b, 'val') : null;
          if (!b || bv === '0' || bv === 'false') allBold = false;
        });
        return r.text.split('\n').map(x => x.trim()).filter(Boolean).join('<br>');
      }).filter(Boolean);
      { const p0 = DI.kids(tc).find(x => x.localName === 'p'), pp = p0 && DI.sub(p0, 'pPr'), j = pp && DI.sub(pp, 'jc'), jv = j ? DI.wattr(j, 'val') : ''; jc.push(jv === 'center' ? 'c' : (jv === 'right' || jv === 'end') ? 'r' : ''); }
      const isCont = vm && (DI.wattr(vm, 'val') || 'continue') !== 'restart';
      cells.push(isCont ? '' : QT.escp(paras.join('<br>')));
      const span = gs ? Math.max(1, parseInt(DI.wattr(gs, 'val'), 10) || 1) : 1; for (let i = 1; i < span; i++) { cells.push(''); jc.push(''); }
    });
    if (ri === 0) { const tp = DI.sub(tr, 'trPr'); head = !!(tp && DI.sub(tp, 'tblHeader')) || (anyText && allBold) || shaded; }
    rows.push(cells); jcs.push(jc);
  });
  if (!rows.length) return { lines: [], imgs: imgs };
  const n = Math.max.apply(null, rows.map(r => r.length));
  rows.forEach(r => { while (r.length < n) r.push(''); });
  if (!rows.some(r => r.some(c => c))) return { lines: [], imgs: imgs };
  if (rows.length === 1) head = true;
  const out = rows.map(r => '| ' + r.join(' | ') + ' |');
  if (head) { const ja = jcs[rows.length > 1 ? 1 : 0]; out.splice(1, 0, '|' + Array.from({ length: n }, (_, i) => ja[i] === 'c' ? ' :---: |' : ja[i] === 'r' ? ' ---: |' : ' --- |').join('')); }
  return { lines: out, imgs: imgs };
};
DI.body = (node, lines, st) => {
  DI.kids(node).forEach(c => {
    const ln = c.localName;
    if (ln === 'p') { const r = DI.para(c); st.imgs += r.imgs; r.text.split('\n').forEach(l => lines.push(l)); }
    else if (ln === 'tbl') { const r = DI.tbl(c); st.imgs += r.imgs; r.lines.forEach(l => lines.push(l)); }
    else if (ln === 'sdt' || ln === 'sdtContent' || ln === 'ins' || ln === 'customXml') DI.body(c, lines, st);
  });
};
const DI_KEYS = { mapel: 'mapel', matapelajaran: 'mapel', kelas: 'kelas', kategori: 'kategori', materi: 'kategori', bobot: 'bobot', skor: 'bobot', poin: 'bobot', kunci: 'kunci', jawaban: 'kunci', kuncijawaban: 'kunci', pedoman: 'kunci', rubrik: 'kunci', jenis: 'jenis', tipe: 'jenis' };
DI.parseLines = (lines, fallbackMapel) => {
  const def = { mapel: '', kelas: '', kategori: '', bobot: '' }, rows = []; let cur = null, field = null, wac = null;
  const flush = () => {
    if (!cur) return;
    const n = ['A', 'B', 'C', 'D', 'E'].filter(L => (cur.o[L] || '').trim()).length;
    const jenis = /^es/i.test(cur.jenis || '') ? 'ESAI' : /^pg|^pil/i.test(cur.jenis || '') ? 'PG' : (n >= 2 ? 'PG' : 'ESAI');
    const kk = String(cur.kunci || '').trim();
    rows.push({ _no: cur.no, mapel: cur.mapel || def.mapel || fallbackMapel || '', jenis: jenis, kategori: cur.kategori || def.kategori, teks: wacJoin(cur.wac, cur.teks.trim()), A: (cur.o.A || '').trim(), B: (cur.o.B || '').trim(), C: (cur.o.C || '').trim(), D: (cur.o.D || '').trim(), E: (cur.o.E || '').trim(), kunci: jenis === 'PG' ? ((kk.match(/[A-Ea-e]/) || [''])[0]).toUpperCase() : kk, bobot: cur.bobot || def.bobot, kelas: cur.kelas || def.kelas, gambar: '' });
    cur = null;
  };
  lines.forEach(raw => {
    const t = raw.replace(/ /g, ' ').trim(); if (!t) return;
    if (/^(?:[A-Z]|[IVX]+)\s*[.)]\s*(?:bagian\s+|soal\s+)?(?:pilihan\s+ganda|esai|essay|uraian)\b/i.test(t)) { flush(); field = null; wac = null; return; } // judul bagian
    // blok wacana: "Wacana:" (teks bacaan di baris-baris berikutnya) … soal-soalnya … "Akhir wacana"
    const tb = t.replace(/^\[\s*|\s*\]$/g, '');
    if (/^(?:akhir|selesai)\s+(?:wacana|teks\s+bacaan|bacaan)\b|^tanpa\s+wacana\b/i.test(tb)) { flush(); field = null; wac = null; return; }
    let m = /^(?:wacana|teks\s+bacaan)\b[^:]{0,60}:\s*([\s\S]*)$/i.exec(tb);
    if (m) { flush(); wac = m[1].trim(); field = 'wac'; return; }
    m = /^(\d{1,3})\s*[.)]\s+(\S[\s\S]*)$/.exec(t);
    if (m) { flush(); cur = { no: Number(m[1]), teks: m[2], o: {}, kunci: '', wac: wac }; field = 'teks'; return; }
    if (!cur && field === 'wac') { wac = wac ? wac + '\n' + t : t; return; }
    m = /^([A-E])\s*[.)]\s*([\s\S]*)$/.exec(t);
    if (m && cur) { cur.o[m[1]] = m[2].trim(); field = m[1]; return; }
    m = /^(mapel|mata pelajaran|kelas|kategori|materi|bobot|skor|poin|kunci jawaban|kunci|jawaban|pedoman|rubrik|jenis|tipe)\s*[:=]\s*([\s\S]*)$/i.exec(t);
    if (m) {
      const key = DI_KEYS[m[1].toLowerCase().replace(/\s+/g, '')];
      if (!cur) { if (def[key] !== undefined) def[key] = m[2].trim(); return; }
      cur[key] = m[2].trim(); field = key === 'kunci' ? 'kunci' : null; return;
    }
    if (!cur) return;
    if (field === 'teks') cur.teks += '\n' + t; else if (field === 'kunci') cur.kunci += '\n' + t; else if (field && cur.o[field] !== undefined) { const pv = cur.o[field], lastL = pv.slice(pv.lastIndexOf('\n') + 1); cur.o[field] += (t.charAt(0) === '|' || /^\s*\|/.test(lastL) ? '\n' : ' ') + t; }
  });
  flush();
  return rows;
};
DI.read = async file => {
  if (file.size > 8e6) throw new Error('Ukuran berkas terlalu besar (maks. 8 MB).');
  const buf = await file.arrayBuffer(); let z;
  try { z = await unzip(buf); } catch (e) { throw new Error('Berkas bukan dokumen Word (.docx) yang valid.'); }
  const d = await z.read('word/document.xml'); if (!d) throw new Error('Isi dokumen Word tidak ditemukan. Pastikan berkas berformat .docx (bukan .doc).');
  const xml = new DOMParser().parseFromString(dec.decode(d), 'application/xml');
  if (xml.getElementsByTagName('parsererror').length) throw new Error('Dokumen Word tidak dapat dibaca.');
  let imgs = 0; const lines = [], st = { imgs: 0 };
  const bodyN = Array.from(xml.getElementsByTagName('*')).find(x => x.localName === 'body');
  if (bodyN) DI.body(bodyN, lines, st);
  imgs = st.imgs;
  if (!lines.some(l => l.trim())) { // cadangan: semua paragraf
    Array.from(xml.getElementsByTagName('*')).filter(x => x.localName === 'p' && x.namespaceURI && /wordprocessingml/.test(x.namespaceURI)).forEach(p => { const r = DI.para(p); imgs += r.imgs; r.text.split('\n').forEach(l => lines.push(l)); });
  }
  const guruMp = can('guru') && S.guruMapel.length === 1 ? (S.mapel.find(x => x.id === S.guruMapel[0]) || {}).nama : '';
  const rows = DI.parseLines(lines, guruMp);
  if (!rows.length) throw new Error('Tidak ada soal yang ditemukan. Pastikan tiap soal diawali nomor dan titik, mis. "1. Teks soal". Unduh Templat Word untuk contoh format.');
  rows.imgs = imgs; return rows;
};

/* ---------- Templat Word ---------- */
function templateSoalDocBlob() {
  const mp = S.mapel[0] ? S.mapel[0].nama : 'Matematika', kl = S.kelas[0] ? S.kelas[0].nama : 'X';
  const H = (t, o) => ({ t: t, b: 1, sz: o && o.sz, o: Object.assign({ before: 160, after: 60, keep: 1 }, o && o.o) });
  const B = t => ({ t: '•\t' + t, o: { left: 454, hang: 284, tabs: [454], after: 40 } });
  const N = (t, o) => ({ t: t, o: Object.assign({ after: 40 }, o) });
  const Op = (L, t) => ({ t: L + '.\t' + t, o: { left: 908, hang: 454, tabs: [908], after: 20 } });
  const custom = [
    { t: 'TEMPLAT IMPOR SOAL (MICROSOFT WORD)', b: 1, sz: 28, o: { jc: 'center', after: 60 } },
    { t: 'Aplikasi CBT Online', i: 1, o: { jc: 'center', after: 200, border: 1 } },
    H('CARA PENGGUNAAN'),
    B('Ganti contoh di bawah dengan soal Anda. Simpan sebagai .docx lalu unggah di menu Bank Soal → Impor Soal.'),
    B('Isi bagian PENGATURAN UMUM di bawah. "Mapel" harus sama persis dengan nama mata pelajaran di aplikasi; "Kelas" boleh lebih dari satu, pisahkan dengan koma.'),
    B('Setiap soal diawali nomor dan titik, mis. "1." atau "2.". Pilihan jawaban diawali huruf A. B. C. D. (E boleh kosong), tiap pilihan pada baris sendiri.'),
    B('Soal pilihan ganda: tulis "Kunci: B". Soal tanpa pilihan jawaban otomatis dianggap ESAI; tulis pedoman penilaian dengan "Pedoman: ...".'),
    B('"Bobot", "Kategori", dan "Kelas" boleh ditulis lagi di bawah sebuah soal untuk mengganti pengaturan umum khusus soal itu.'),
    B('Rumus: gunakan Sisipkan → Persamaan (Equation) di Word, atau tulis LaTeX di antara tanda dolar, mis. $\\frac{a}{b}$ dan $\\sqrt{16}$.'),
    B('WACANA (satu teks bacaan untuk beberapa soal): tulis baris "Wacana:", lalu teks bacaannya (boleh beberapa paragraf atau tabel). Di bawahnya tulis soal-soalnya seperti biasa, lalu tutup dengan baris "Akhir wacana". Semua soal di antaranya otomatis memakai wacana itu. Lihat contoh soal 9–11.'),
    B('Gambar di dalam dokumen tidak ikut terimpor. Tambahkan gambar lewat menu Ubah Soal setelah impor. Untuk sub-soal esai gunakan a) b) atau (a) (b), bukan angka.'),
    B('Tabel: sisipkan tabel Word biasa (Sisipkan → Tabel) tepat di bawah kalimat soal atau pedoman. Baris pertama dengan huruf tebal / diberi warna / Repeat Header Rows dibaca sebagai judul kolom. Tabel juga boleh dipakai pada pilihan jawaban: tulis "A." lalu sisipkan tabel tepat di bawahnya.'),
    H('PENGATURAN UMUM'),
    N('Mapel: ' + mp), N('Kelas: ' + kl), N('Kategori: Aljabar'), N('Bobot: 1'),
    H('DAFTAR SOAL (contoh — hapus atau ganti)'),
    H('Contoh soal pilihan ganda', { o: { before: 120 } }),
    N('1. Nilai dari $2^3 + \\sqrt{16}$ adalah ....', { left: 454, hang: 454, tabs: [454], keep: 1 }),
    Op('A', '10'), Op('B', '12'), Op('C', '14'), Op('D', '16'), N('Kunci: B', { left: 454, after: 120 }),
    N('2. Hasil dari 2√2 − 4√2 + 5√2 adalah ....', { left: 454, hang: 454, tabs: [454], keep: 1 }),
    Op('A', '3√2'), Op('B', '4√2'), Op('C', '5√2'), Op('D', '7√2'), Op('E', '9√2'), N('Kunci: A', { left: 454 }), N('Kategori: Bentuk Akar', { left: 454, after: 120 }),
    N('3. Nilai $^2\\log 8$ adalah ....', { left: 454, hang: 454, tabs: [454], keep: 1 }),
    Op('A', '2'), Op('B', '3'), Op('C', '4'), Op('D', '6'), N('Kunci: B', { left: 454 }), N('Kategori: Logaritma', { left: 454 }), N('Bobot: 2', { left: 454, after: 120 }),
    N('4. Perhatikan tabel penjualan berikut!', { left: 454, hang: 454, tabs: [454], keep: 1, after: 60 }),
    { tbl: { head: true, align: ['', 'right'], rows: [['Bulan', 'Penjualan (unit)'], ['Januari', '120'], ['Februari', '150'], ['Maret', '180']] }, left: 454 },
    N('Rata-rata penjualan tiga bulan tersebut adalah ... unit.', { left: 454, keep: 1 }),
    Op('A', '140'), Op('B', '150'), Op('C', '160'), Op('D', '170'), N('Kunci: B', { left: 454 }), N('Kategori: Statistika', { left: 454, after: 120 }),
    N('8. Tabel distribusi frekuensi berikut yang memiliki modus 80 adalah ....', { left: 454, hang: 454, tabs: [454], keep: 1, after: 60 }),
    Op('A', ''), { tbl: { head: true, align: ['', 'center'], rows: [['Nilai', 'Frekuensi'], ['75', '8'], ['80', '6']] }, left: 908 },
    Op('B', ''), { tbl: { head: true, align: ['', 'center'], rows: [['Nilai', 'Frekuensi'], ['80', '9'], ['85', '5']] }, left: 908 },
    Op('C', ''), { tbl: { head: true, align: ['', 'center'], rows: [['Nilai', 'Frekuensi'], ['85', '7'], ['90', '4']] }, left: 908 },
    Op('D', ''), { tbl: { head: true, align: ['', 'center'], rows: [['Nilai', 'Frekuensi'], ['70', '3'], ['75', '10']] }, left: 908 },
    N('Kunci: B', { left: 454 }), N('Kategori: Statistika', { left: 454, after: 120 }),
    H('Contoh soal dengan wacana (satu bacaan untuk beberapa soal)', { o: { before: 120 } }),
    { t: 'Wacana:', b: 1, o: { keep: 1, after: 40 } },
    N('Sampah plastik menjadi masalah serius di lautan Indonesia. Setiap tahun, jutaan ton plastik terbawa arus sungai dan berakhir di laut. Plastik tersebut sulit terurai dan dapat termakan oleh ikan maupun penyu.', { keep: 1 }),
    N('Pemerintah dan masyarakat mulai bergerak, misalnya dengan membatasi kantong plastik sekali pakai dan mengadakan kegiatan bersih pantai secara rutin.', { after: 100, keep: 1 }),
    N('9. Masalah utama yang dibahas dalam teks tersebut adalah ....', { left: 454, hang: 454, tabs: [454], keep: 1 }),
    Op('A', 'banjir di kota besar'), Op('B', 'sampah plastik di lautan'), Op('C', 'penangkapan ikan berlebihan'), Op('D', 'kerusakan hutan bakau'), N('Kunci: B', { left: 454, after: 120 }),
    N('10. Upaya yang disebutkan untuk mengatasi masalah tersebut adalah ....', { left: 454, hang: 454, tabs: [454], keep: 1 }),
    Op('A', 'membangun pabrik daur ulang'), Op('B', 'melarang nelayan melaut'), Op('C', 'membatasi kantong plastik sekali pakai'), Op('D', 'menanam pohon di pantai'), N('Kunci: C', { left: 454, after: 120 }),
    N('11. Jelaskan dampak sampah plastik bagi hewan laut berdasarkan teks!', { left: 454, hang: 454, tabs: [454], keep: 1 }),
    N('Pedoman: Plastik sulit terurai dan dapat termakan ikan atau penyu sehingga membahayakan hewan tersebut.', { left: 454 }), N('Bobot: 5', { left: 454 }),
    { t: 'Akhir wacana', b: 1, o: { after: 120 } },
    H('Contoh soal esai / uraian', { o: { before: 120 } }),
    N('5. Jelaskan pengertian matriks identitas beserta satu contohnya!', { left: 454, hang: 454, tabs: [454], keep: 1 }),
    N('Pedoman: Definisi matriks persegi dengan diagonal utama 1 dan unsur lain 0; contoh matriks identitas ordo 2×2.', { left: 454 }), N('Bobot: 5', { left: 454, after: 120 }),
    N('6. Diketahui $^3\\log 2 = a$ dan $^2\\log 5 = b$. Tentukan nilai $^{24}\\log 45$ dalam $a$ dan $b$!', { left: 454, hang: 454, tabs: [454], keep: 1 }),
    N('Pedoman: Ubah ke basis 3 menggunakan sifat logaritma, lalu substitusi a dan b.', { left: 454 }), N('Kategori: Logaritma', { left: 454 }), N('Bobot: 10', { left: 454, after: 120 }),
    N('7. Perhatikan tabel nilai ulangan berikut!', { left: 454, hang: 454, tabs: [454], keep: 1, after: 60 }),
    { tbl: { head: true, align: ['', 'center', ''], rows: [['Nama', 'Nilai', 'Keterangan'], ['Ani', '80', 'Tuntas'], ['Budi', '65', 'Remedial'], ['Citra', '90', 'Tuntas']] }, left: 454 },
    N('Tentukan rata-rata nilai ketiga siswa dan siswa yang harus mengikuti remedial!', { left: 454 }),
    N('Pedoman: Penskoran sebagai berikut.', { left: 454, keep: 1, after: 60 }),
    { tbl: { head: true, align: ['', 'center'], rows: [['Aspek yang dinilai', 'Skor'], ['Rumus rata-rata benar', '2'], ['Hasil rata-rata = 78,3', '2'], ['Siswa remedial: Budi', '1']] }, left: 454 },
    N('Kategori: Statistika', { left: 454 }), N('Bobot: 5', { left: 454 })
  ];
  return DX.build({ ujian: {}, soal: [], images: {} }, {}, { custom: custom });
}
ACT.tplSoalDoc = () => downloadBlob(templateSoalDocBlob(), 'templat-impor-soal.docx');

/* ==== 40-shell ==== */
/* =====================================================================
 * Shell: boot (stale-while-revalidate), login, router SPA, sidebar, topbar,
 * pencarian global, notifikasi, tema, helper optimistic UI.
 * ===================================================================== */
const ROUTES = {};
const SUB = {};                 // handler submit form (iframe-safe: preventDefault)
let cur = { name: null, params: {}, def: null };
const hist = [];
let pendingSoft = false, bootTimer = null;

document.addEventListener('submit', e => { const f = e.target.closest('[data-form]'); if (f) { e.preventDefault(); SUB[f.dataset.form] && SUB[f.dataset.form](f, e); } });

/* ---------- Area layar yang terlihat (visualViewport) agar modal tidak terpotong di HP ---------- */
(function () {
  const vv = window.visualViewport; if (!vv) return;
  const fit = () => { const r = document.documentElement.style; r.setProperty('--vv-l', vv.offsetLeft + 'px'); r.setProperty('--vv-t', vv.offsetTop + 'px'); r.setProperty('--vv-w', vv.width + 'px'); r.setProperty('--vv-h', vv.height + 'px'); };
  vv.addEventListener('resize', fit); vv.addEventListener('scroll', fit); window.addEventListener('orientationchange', fit); fit();
})();
/* ---------- Tema ---------- */
function initTheme() {
  let t = store.get('theme');
  if (!t) { try { t = window.matchMedia && matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'; } catch (e) { t = 'light'; } }
  document.documentElement.setAttribute('data-theme', t);
}
function toggleTheme() {
  const t = document.documentElement.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
  document.documentElement.setAttribute('data-theme', t); store.set('theme', t);
  $$('[data-a=theme]').forEach(b => b.innerHTML = ic(t === 'dark' ? 'sun' : 'moon') + (b.dataset.lbl ? '<span>' + (t === 'dark' ? 'Mode terang' : 'Mode gelap') + '</span>' : ''));
}
ACT.theme = toggleTheme;
const themeBtn = lbl => '<button class="' + (lbl ? 'nav-item' : 'icon-btn') + '" data-a="theme" ' + (lbl ? 'data-lbl="1" ' : '') + 'aria-label="Ganti tema">' + ic(document.documentElement.getAttribute('data-theme') === 'dark' ? 'sun' : 'moon') + (lbl ? '<span>' + (document.documentElement.getAttribute('data-theme') === 'dark' ? 'Mode terang' : 'Mode gelap') + '</span>' : '') + '</button>';

/* ---------- Data ---------- */
function applyBoot(b, fromCache) {
  S.user = b.user; if (!fromCache) syncClock(b.serverNow);
  S.cfg = Object.assign(S.cfg, b.cfg || {}); S.kelas = b.kelas || []; S.mapel = b.mapel || [];
  if (b.user.role === 'siswa') { S.sUjian = b.ujian || []; S.sPeserta = b.peserta || []; S.sHasil = b.hasil || []; }
  else { S.users = b.users || []; S.ujian = b.ujian || []; S.soal = b.soal || []; S.riwayat = b.riwayatImpor || []; S.guruMapel = b.guruMapel || []; S.guruAkses = b.guruAkses || {}; S.guruJur = b.guruJur || {}; S.jurusan = b.jurusan || []; S.dash = b.dashboard || null; } // server sudah menyaring siswa sesuai kelas & jurusan yang diajar guru
  S.loaded = true; if (!fromCache) S.bootAt = Date.now();
  document.title = S.cfg.appName || 'CBT Online';
  store.set('brand', { appName: S.cfg.appName, school: S.cfg.school, logo: S.cfg.logo });
  persistBoot();
}
/** Terapkan sebagian data (pembaruan real-time ringan): hanya kunci yang dikirim server yang diganti. */
function applyPartial(b) {
  syncClock(b.serverNow); S.user = b.user;
  if (b.cfg) { S.cfg = Object.assign(S.cfg, b.cfg); document.title = S.cfg.appName || 'CBT Online'; }
  if (b.kelas) S.kelas = b.kelas; if (b.mapel) S.mapel = b.mapel;
  if (b.users) S.users = b.users;
  if (b.jurusan) S.jurusan = b.jurusan; if (b.guruJur) S.guruJur = b.guruJur;
  if (b.ujian) S.ujian = b.ujian; if (b.soal) S.soal = b.soal; if (b.riwayatImpor) S.riwayat = b.riwayatImpor;
  if (b.guruMapel) S.guruMapel = b.guruMapel; if (b.guruAkses) S.guruAkses = b.guruAkses; if (b.dashboard) S.dash = b.dashboard;
  persistBoot();
}
function snapBoot() {
  if (!S.user) return null;
  const b = { user: S.user, serverNow: 0, cfg: S.cfg, kelas: S.kelas, mapel: S.mapel };
  if (S.user.role === 'siswa') { b.ujian = S.sUjian; b.peserta = S.sPeserta; b.hasil = S.sHasil; }
  else { b.users = S.users; b.ujian = S.ujian; b.soal = S.soal; b.riwayatImpor = S.riwayat; b.guruMapel = S.guruMapel; b.guruAkses = S.guruAkses; b.guruJur = S.guruJur; b.jurusan = S.jurusan; b.dashboard = S.dash; }
  return b;
}
const persistBoot = debounce(() => { const b = snapBoot(); if (b) sess.set('boot', b); }, 500);
async function refreshBoot(quiet, parts) {
  try { const b = await call('apiBootstrap', parts || null); if (b.partial) applyPartial(b); else applyBoot(b); softRefresh(); return true; }
  catch (e) { if (!quiet && e.code !== 'AUTH') toast('warn', 'Tidak dapat menyegarkan data', e.message); return false; }
}
async function loadHasil(force) {
  if (S.hasil && !force && Date.now() - S.hasilAt < 15000) return S.hasil;
  const d = await call('apiHasil', {}); syncClock(d.serverNow); S.hasil = d.rows; S.hasilLocked = d.locked || []; S.hasilAt = Date.now(); return S.hasil;
}
// Tampilkan data cache seketika, segarkan di latar belakang, render ulang hanya jika berubah
function ensureHasil() {
  const fresh = S.hasil && Date.now() - S.hasilAt < 15000;
  if (fresh) return;
  const had = !!S.hasil;
  loadHasil(true).then(() => softRefresh()).catch(e => { if (!had) { S.hasil = []; softRefresh(); } fail(e, 'Gagal memuat hasil'); });
}

/* ---------- Optimistic UI: simpan & hapus entitas ---------- */
const COLL = { ujian: 'ujian', soal: 'soal', users: 'users', kelas: 'kelas', mapel: 'mapel', jurusan: 'jurusan' };
async function saveEntity(entity, rec, o) {
  o = o || {}; const key = COLL[entity];
  const id = rec.id || uid(); rec = Object.assign({}, rec, { id });
  const arr = S[key], idx = arr.findIndex(x => x.id === id), prev = idx >= 0 ? arr[idx] : null;
  const view = o.shape ? o.shape(rec, prev) : Object.assign({}, prev || {}, rec);
  if (idx >= 0) arr[idx] = view; else arr.unshift(view);
  o.after && o.after(view);
  try {
    const saved = await call('apiSave', entity, rec);
    const cl = Object.assign({}, saved); delete cl.generatedPin;
    const a2 = S[key], i2 = a2.findIndex(x => x.id === id); if (i2 >= 0) a2[i2] = Object.assign({}, a2[i2], cl);
    persistBoot(); o.after && o.after(cl);
    return saved;
  } catch (e) {
    const a2 = S[key], i2 = a2.findIndex(x => x.id === id);
    if (i2 >= 0) { if (prev) a2[i2] = prev; else a2.splice(i2, 1); }
    o.after && o.after(); fail(e, 'Gagal menyimpan'); o.rollback && o.rollback(rec, e); throw e;
  }
}
async function deleteEntity(entity, ids, o) {
  o = o || {}; const key = COLL[entity];
  const removed = S[key].filter(x => ids.indexOf(x.id) >= 0);
  S[key] = S[key].filter(x => ids.indexOf(x.id) < 0);
  o.after && o.after();
  try { await call('apiDelete', entity, ids); persistBoot(); ok('Data dihapus', removed.length + ' data berhasil dihapus.'); }
  catch (e) { S[key] = removed.concat(S[key]); o.after && o.after(); fail(e, 'Gagal menghapus'); throw e; }
}

/* ---------- Router ---------- */
const homeRoute = () => S.user && S.user.role === 'siswa' ? 's-home' : 'dash';
function mode(m) {
  const root = $('#root');
  if (m === 'staff') { if (!$('#view')) { root.innerHTML = shellHtml(); bindShell(); } }
  else if (m === 'login') { root.innerHTML = ''; }
}
function go(name, params, o) {
  o = o || {};
  const r = ROUTES[name]; if (!r) return go(homeRoute());
  if (!S.user) return showLogin();
  if (r.roles && !can.apply(null, r.roles)) { toast('warn', 'Akses terbatas', 'Menu ini tidak tersedia untuk peran Anda.'); return name === homeRoute() ? null : go(homeRoute()); }
  if (cur.def && cur.def.leave && !o.keep) { try { cur.def.leave(); } catch (e) { /* abaikan */ } }
  if (!o.keep && cur.name && !o.noHist) { hist.push({ name: cur.name, params: cur.params }); if (hist.length > 30) hist.shift(); }
  cur = { name: name, params: params || {}, def: r };
  const keepY = o.keep && $('#view') ? $('#view').scrollTop : 0;
  if (r.layout === 'full') { $('#root').innerHTML = r.render(cur.params); }
  else { mode('staff'); const v = $('#view'); v.innerHTML = r.render(cur.params); v.classList.remove('fade'); void v.offsetWidth; v.classList.add('fade'); setNav(); }
  r.mount && r.mount(cur.params);
  upgradeMath();
  if (!o.keep) { try { window.scrollTo(0, 0); } catch (e) { /* abaikan */ } navRefresh(name); }
  closeDrawer();
}
/* ---------- Animasi pemuatan saat berpindah menu: menandakan data sedang/telah diperbarui (semua peran) ---------- */
let navSeq = 0, navTimer = 0;
const NAV_PARTS = { dash: ['ujian', 'dashboard'], ujian: ['ujian', 'dashboard'], 'ujian-form': ['ujian', 'soal', 'jurusan', 'guru'], monitor: ['ujian'], live: ['ujian'], soal: ['soal'], 'soal-form': ['soal'], impor: ['soal', 'riwayat'], users: ['users', 'guru', 'jurusan'], master: ['kelas', 'mapel', 'jurusan', 'users'], hasil: ['ujian'], laporan: ['ujian'], stat: ['ujian'], setting: ['cfg'] };
const NAV_HASIL = { dash: 1, hasil: 1, laporan: 1, stat: 1 };
function navFx() {
  let el = $('#navfx');
  if (!el) { el = document.createElement('div'); el.id = 'navfx'; el.setAttribute('role', 'status'); el.setAttribute('aria-live', 'polite'); el.innerHTML = '<i class="nf-bar"></i><span class="nf-pill"><i class="nf-spin"></i><b></b></span>'; document.body.appendChild(el); }
  return el;
}
function navShow(state, text) { const el = navFx(); el.dataset.s = state; el.querySelector('b').textContent = text; }
async function navRefresh(name) {
  if (!S.user || name === 's-exam' || S.inExam) return;
  const my = ++navSeq; clearTimeout(navTimer);
  navShow('load', 'Memperbarui data…');
  const t0 = Date.now(), jobs = [], fresh = S.bootAt && t0 - S.bootAt < 2500; // data baru saja dimuat (mis. setelah masuk)
  if (fresh) { /* tidak perlu memuat ulang */ } else if (S.user.role === 'siswa') jobs.push(refreshBoot(true));
  else {
    jobs.push(refreshBoot(true, NAV_PARTS[name] || ['ujian']));
    if (NAV_HASIL[name]) jobs.push(loadHasil(true).then(() => { if (cur.name === name) softRefresh(); }));
  }
  const res = await Promise.allSettled(jobs);
  const wait = Math.max(0, 500 - (Date.now() - t0)); if (wait) await new Promise(r => setTimeout(r, wait));
  if (my !== navSeq) return; // sudah pindah menu lagi
  const bad = res.some(x => x.status === 'rejected' || x.value === false);
  navShow(bad ? 'err' : 'ok', bad ? 'Tidak dapat memperbarui — menampilkan data tersimpan' : 'Data diperbarui');
  navTimer = setTimeout(() => { if (my === navSeq) navShow('', ''); }, bad ? 2600 : 1400);
}
function goBack(fallback) { const h = hist.pop(); if (h) go(h.name, h.params, { noHist: true }); else go(fallback || homeRoute(), {}, { noHist: true }); }
const isTyping = () => { const a = document.activeElement; return a && /^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName) && a.closest('#view,#root') && !a.closest('.modal'); };
CHG.thView = el => { UI.tv = el.value; if (cur.def) go(cur.name, cur.params, { keep: true }); };
function softRefresh() {
  if (!cur.def || cur.def.noSoft || MODALS.length) return;
  if (isTyping()) { pendingSoft = true; return; }
  go(cur.name, cur.params, { keep: true });
}
document.addEventListener('focusout', () => { if (pendingSoft) setTimeout(() => { if (!isTyping() && pendingSoft) { pendingSoft = false; softRefresh(); } }, 350); });

/* ---------- Login ---------- */
function brandLogo(cls) { return '<div class="brand-logo ' + (cls || '') + '">' + ic('cap', 's24') + (S.cfg.logo ? '<img src="' + esc(S.cfg.logo) + '" alt="" referrerpolicy="no-referrer" onerror="this.remove()">' : '') + '</div>'; }
function showLogin(msg) {
  S.user = null; S.token = null; cur = { name: null, params: {}, def: null };
  const bd = store.get('brand'); if (bd) Object.assign(S.cfg, bd);
  const feat = (i, t, d) => '<div class="lg2-feat"><span class="lg2-fi">' + ic(i, 's24') + '</span><div><b>' + t + '</b><span>' + d + '</span></div></div>';
  $('#root').innerHTML = '<div class="lg2-wrap"><div class="lg2-theme">' + themeBtn() + '</div><div class="lg2-card">' +
    '<aside class="lg2-left"><div class="lg2-brand">' + brandLogo('lg2-logo') + '<b id="lg-app">' + esc(S.cfg.appName || 'CBT Online') + '</b></div>' +
    '<h2>SELAMAT DATANG.</h2><p class="lg2-sub" id="lg-school">' + esc(S.cfg.school || 'Ujian digital sekolah') + '</p>' +
    '<div class="lg2-feats">' + feat('clipboard', 'Ujian online', 'Ikuti ujian dari sekolah dengan soal, waktu, dan token yang diatur guru.') + feat('shield', 'Aman &amp; terpantau', 'Sesi ujian terlindungi dan jawaban tersimpan otomatis selama pengerjaan.') + feat('checks', 'Hasil langsung', 'Lihat hasil ujian dan riwayat nilai Anda di satu tempat.') + '</div></aside>' +
    '<section class="lg2-right"><h1>Selamat datang kembali</h1><p class="lg2-hint">Masuk dengan NIS / username dan PIN Anda.</p>' +
    '<form data-form="login" class="col" style="gap:16px" autocomplete="on" novalidate>' +
    (msg ? '<div class="callout warn">' + ic('info') + '<div>' + esc(msg) + '</div></div>' : '') +
    '<div class="field"><label class="label" for="lg-id">NIS / Username / Email</label><div class="input-ic">' + ic('user') + '<input id="lg-id" name="ident" class="input" autocomplete="username" autocapitalize="none" spellcheck="false" placeholder="mis. 2024001" required></div></div>' +
    '<div class="field"><label class="label" for="lg-pin">PIN</label><div class="input-ic" style="position:relative">' + ic('key') + '<input id="lg-pin" name="pin" type="password" class="input" autocomplete="current-password" placeholder="PIN Anda" required style="padding-right:44px"><button type="button" class="pw-toggle" data-a="pw" aria-label="Tampilkan PIN">' + ic('eye', 's16') + '</button></div></div>' +
    '<div class="err-t hidden" id="lg-err" role="alert"></div>' +
    '<button class="btn btn-primary btn-lg btn-block lg2-btn" id="lg-btn" type="submit">Masuk</button></form>' +
    '<p class="lg2-help">Lupa PIN? Hubungi administrator atau guru Anda.</p></section></div>' +
    '<footer class="lg2-foot">© Copyright 2026 Veatszky Surya</footer></div>';
  if (!window.__warmed) { window.__warmed = 1; rpc('apiWarm').catch(() => { }); } /* hangatkan server & cache selagi user mengetik */
  rpc('apiPublicInfo').then(i => { Object.assign(S.cfg, { appName: i.appName, school: i.school, logo: i.logo }); store.set('brand', i); document.title = i.appName; const a = $('#lg-app'), s = $('#lg-school'); if (a) a.textContent = i.appName; if (s) s.textContent = i.school; }).catch(() => { });
  const f = $('#lg-id'); if (f && window.innerWidth > 720) f.focus();
}
ACT.pw = el => { const i = $('input', el.parentElement); const show = i.type === 'password'; i.type = show ? 'text' : 'password'; el.innerHTML = ic(show ? 'eyeoff' : 'eye', 's16'); };
SUB.login = async f => {
  const v = formVals(f), btn = $('#lg-btn'), er = $('#lg-err');
  er.classList.add('hidden');
  if (!v.ident.trim() || !v.pin) { er.textContent = 'NIS/Username dan PIN wajib diisi.'; er.classList.remove('hidden'); return; }
  btn.disabled = true; btn.textContent = 'Memeriksa…';
  try { const ses = await rpc('apiLogin', v.ident.trim(), v.pin); await startSession(ses); }
  catch (e) { er.textContent = e.message; er.classList.remove('hidden'); btn.disabled = false; btn.textContent = 'Masuk'; $('#lg-pin').select(); }
};
async function startSession(ses) {
  S.token = ses.token; sess.set('token', ses.token); S.hasil = null; S.hasilLocked = []; S.hasilAt = 0;
  applyBoot(ses.boot); enterApp(false);
}
function enterApp(fromCache) {
  hist.length = 0; Object.keys(UI).forEach(k => delete UI[k]);
  const ex = sess.get('exam');
  if (S.user.role === 'siswa' && ex) { go('s-home', {}, { noHist: true }); if (typeof resumeExam === 'function') resumeExam(ex); }
  else go(homeRoute(), {}, { noHist: true });
  (window.requestIdleCallback || (f => setTimeout(f, 600)))(() => { loadKatex(); });
  if (isStaff()) setTimeout(() => { loadHasil(true).then(() => softRefresh()).catch(() => { }); }, 300);
  clearInterval(bootTimer); clearInterval(pulseTimer); S.pv = null;
  bootTimer = setInterval(() => { if (!document.hidden && S.user && !S.inExam) refreshBoot(true); }, S.user.role === 'siswa' ? 15000 : 60000);
  pulseTimer = setInterval(pulse, 4000); pulse();
}
/* ---------- Real-time: denyut ringan tiap 4 detik; data dimuat ulang hanya bila ada yang berubah ---------- */
let pulseTimer = 0, pulseBusy = false;
async function pulse() {
  if (!S.user || !S.token || S.inExam || document.hidden || pulseBusy) return;
  pulseBusy = true;
  try {
    const r = await call('apiPulse'), v = r.v, o = S.pv; S.pv = v; syncClock(r.serverNow);
    if (!o) return;
    const ch = k => o[k] !== v[k];
    const data = ['Ujian', 'Users', 'Soal', 'Kelas', 'MataPelajaran', 'AppConfig'].some(ch);
    const hasil = ch('Hasil') || (S.user.role === 'siswa' && ch('Peserta_Ujian'));
    if (S.user.role === 'siswa') { if (data || hasil) await refreshBoot(true); return; }
    // Staf: muat HANYA bagian yang berubah (jauh lebih ringan daripada memuat ulang semuanya)
    const parts = [];
    if (ch('Ujian')) parts.push('ujian', 'dashboard');
    if (ch('Users')) parts.push('users', 'dashboard', 'guru');
    if (ch('Soal')) parts.push('soal');
    if (ch('Kelas')) parts.push('kelas', 'guru');
    if (ch('MataPelajaran')) parts.push('mapel', 'guru');
    if (ch('AppConfig')) parts.push('cfg', 'jurusan', 'users', 'ujian', 'guru');
    if (ch('Hasil')) { parts.push('dashboard'); if (S.hasil) S.hasilAt = 0; }
    const uniq = parts.filter((x, i) => parts.indexOf(x) === i);
    if (uniq.length) await refreshBoot(true, uniq);
    if (ch('Hasil') && S.hasil) loadHasil(true).then(() => softRefresh()).catch(() => { });
  } catch (e) { /* diam: percobaan berikutnya 4 detik lagi */ }
  finally { pulseBusy = false; }
}
document.addEventListener('visibilitychange', () => { if (!document.hidden && S.user) { pulse(); if (cur.name === 'monitor') pollMon(true); } });
window.addEventListener('online', () => { if (S.user) { pulse(); if (cur.name === 'monitor') pollMon(true); } });
function authLost(msg) {
  if (!S.token) return;
  if (S.inExam) { toast('warn', 'Sesi login berakhir', 'Jawaban Anda tetap tersimpan di perangkat ini. Beri tahu pengawas ujian.'); return; }
  S.token = null; sess.del('token'); sess.del('boot'); clearInterval(bootTimer); clearInterval(pulseTimer);
  showLogin(msg || 'Sesi berakhir. Silakan masuk kembali.');
}
ACT.logout = async () => {
  if (S.inExam) return;
  const y = await confirmBox({ title: 'Keluar dari aplikasi?', msg: 'Anda akan keluar dari akun ini.', ok: 'Keluar', icon: 'logout' });
  if (!y) return;
  S.token = null; sess.del('token'); sess.del('boot'); sess.del('exam'); clearInterval(bootTimer);
  ['users', 'ujian', 'soal', 'riwayat', 'sUjian', 'sPeserta', 'sHasil'].forEach(k => S[k] = []); S.hasil = null; Object.keys(UI).forEach(k => delete UI[k]);
  showLogin();
};

/* ---------- Shell staf ---------- */
function navDef() {
  const r = S.user.role, A = r === 'admin', G = r === 'guru';
  if (r === 'siswa') return [['MENU', [{ id: 's-home', t: 'Ujian Saya', i: 'clipboard' }, { id: 's-hasil', t: 'Hasil Ujian', i: 'chart' }, { id: 's-set', t: 'Pengaturan', i: 'settings' }]]];
  const main = [{ id: 'dash', t: 'Dashboard', i: 'layout' }, { id: 'ujian', t: 'Ujian', i: 'clipboard' }];
  if (A || G) main.push({ id: 'soal', t: 'Bank Soal', i: 'book', sub: [{ r: 'soal', t: 'Semua Soal' }, { r: 'impor', p: { tab: 'soal' }, t: 'Impor Soal' }, { r: 'impor', p: { tab: 'riwayat' }, t: 'Riwayat Impor' }] });
  main.push({ id: 'users', t: A ? 'Pengguna' : 'Siswa', i: 'users' }); if (A) main.push({ id: 'master', t: 'Kelas, Mapel & Jurusan', i: 'cap' });
  return [['MAIN', main], ['MANAGEMENT', [{ id: 'live', t: 'Monitoring Live', i: 'eye' }, { id: 'hasil', t: 'Database Hasil', i: 'db' }, { id: 'stat', t: 'Statistik', i: 'chart' }, { id: 'laporan', t: 'Laporan', i: 'file' }]], ['SYSTEM', [{ id: 'setting', t: 'Pengaturan', i: 'settings' }, { id: 'help', t: 'Bantuan & Panduan', i: 'help' }]]];
}
function shellHtml() {
  const u = S.user;
  const nav = navDef().map(g => '<div class="nav-label">' + g[0] + '</div>' + g[1].map(it => it.sub
    ? '<button class="nav-item" data-a="navSub" data-id="' + it.id + '" aria-expanded="false">' + ic(it.i) + '<span>' + it.t + '</span>' + ic('down', 's16 chev') + '</button><div class="nav-sub" id="sub-' + it.id + '">' + it.sub.map(s => '<button class="nav-item" data-a="nav" data-r="' + s.r + '" data-tab="' + (s.p ? s.p.tab : '') + '">' + s.t + '</button>').join('') + '</div>'
    : '<button class="nav-item" data-a="nav" data-r="' + it.id + '" data-nav="' + it.id + '">' + ic(it.i) + '<span>' + it.t + '</span></button>').join('')).join('');
  return '<div class="app"><aside class="side" id="side"><div class="side-head">' + brandLogo() + '<div class="grow"><div class="brand-name truncate">' + esc(S.cfg.appName) + '</div><div class="brand-sub truncate">' + esc(S.cfg.school || '') + '</div></div><button class="btn-ic sm only-drawer" data-a="drawer" aria-label="Tutup menu">' + ic('x', 's16') + '</button></div>' +
    '<div class="side-search"><div class="input-ic" style="position:relative">' + ic('search') + '<input class="input" id="gs" data-in="gsearch" placeholder="Cari…" autocomplete="off" style="padding-right:48px" aria-label="Pencarian global"><kbd class="kbd">Ctrl K</kbd></div><div class="search-pop hidden" id="gsr"></div></div>' +
    '<nav class="nav" aria-label="Menu utama">' + nav + '</nav>' +
    '<div class="side-foot" style="position:relative">'+
    '<div class="row g8"><div class="user-card" style="flex:1;min-width:0;cursor:default">' + avatar(u.nama) + '<div class="grow"><div class="semi truncate">' + esc(u.nama) + '</div><div class="muted xs truncate">' + esc(roleLabel(u.role)) + ' · ' + esc(u.email || u.nis) + '</div></div>' + '</div><button class="icon-btn logout-btn" data-a="logout" aria-label="Keluar" title="Keluar" style="flex:none;color:var(--err)">' + ic('logout') + '</button></div></div></aside>' +
    '<div class="drawer-back" id="dback" data-a="drawer"></div><main class="main"><header class="topbar"><div class="row g12 grow"><button class="icon-btn menu-btn" data-a="drawer" aria-label="Buka menu">' + ic('menu') + '</button><div class="greet grow"><b class="truncate" id="tb-greet"></b><span id="tb-sub"></span></div></div>' +
    '<div class="top-actions"><div class="avatars hide-m" id="tb-av"></div>' + themeBtn() + '<div style="position:relative"><button class="icon-btn" data-a="bell" data-pop="bellpop" aria-label="Notifikasi">' + ic('bell') + '<i class="dot-n hidden" id="bdot"></i></button><div class="pop hidden" id="bellpop"></div></div><span id="tb-act"></span><button class="icon-btn logout-top" data-a="logout" aria-label="Keluar" title="Keluar" style="color:var(--err)">' + ic('logout') + '</button></div></header>' +
    '<section class="content" id="view" aria-live="polite"></section></main></div>';
}
ICONS.chev = '<path d="m7 15 5 5 5-5"/><path d="m7 9 5-5 5 5"/>';
function bindShell() {
  if (S.user && S.user.role === 'siswa') { const a = $('.side-search'); a && a.remove(); const b = $('#bdot'); b && b.closest('div[style*="relative"]') && b.closest('div[style*="relative"]').remove(); }
  KEY.push(e => { if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k' && $('#gs')) { e.preventDefault(); $('#gs').focus(); } });
  updateTop();
}
function updateTop() {
  const g = $('#tb-greet'); if (!g) return;
  if (S.user.role === 'siswa') {
    const nx = S.sUjian.filter(u => u.status === 'aktif' && new Date(u.selesai).getTime() > now()).sort((a, b) => new Date(a.mulai) - new Date(b.mulai))[0];
    g.textContent = greet() + ', ' + (S.user.nama || '').split(' ')[0];
    $('#tb-sub').textContent = nx ? 'Ujian terdekat: ' + fDate(nx.mulai) + ', ' + fTime(nx.mulai) : (S.cfg.tahunAjaran ? 'TA ' + S.cfg.tahunAjaran + ' · ' : '') + fDate(new Date().toISOString());
    const av = $('#tb-av'); if (av) av.innerHTML = ''; const ta = $('#tb-act'); if (ta) ta.innerHTML = '';
    return;
  }
  const next = S.ujian.filter(u => u.status === 'aktif' && new Date(u.selesai).getTime() > now()).sort((a, b) => new Date(a.mulai) - new Date(b.mulai))[0];
  g.textContent = greet() + ', ' + (S.user.nama || '').split(' ')[0];
  $('#tb-sub').textContent = next ? 'Ujian terdekat: ' + fDate(next.mulai) + ', ' + fTime(next.mulai) : (S.cfg.tahunAjaran ? 'TA ' + S.cfg.tahunAjaran + ' · ' : '') + fDate(new Date().toISOString());
  const names = (S.dash && S.dash.terbaru ? S.dash.terbaru.map(t => t.siswa) : []).filter((v, i, a) => a.indexOf(v) === i).slice(0, 3);
  const nSiswa = S.users.filter(u => u.role === 'siswa').length;
  $('#tb-av').innerHTML = names.map(n => avatar(n)).join('') + (nSiswa > names.length && names.length ? '<span class="avatar" style="background:var(--surface3);color:var(--muted)">+' + Math.min(nSiswa - names.length, 99) + '</span>' : '');
  const a = cur.def && cur.def.action ? cur.def.action(cur.params) : null;
  $('#tb-act').innerHTML = a ? '<button class="btn btn-primary" data-a="' + a.a + '">' + ic(a.icon || 'plus', 's16') + '<span class="hide-m">' + esc(a.label) + '</span></button>' : '';
  const items = notifItems(); const d = $('#bdot'); if (d) d.classList.toggle('hidden', !items.length);
}
function setNav() {
  updateTop();
  const r = cur.def, navId = r.nav || cur.name;
  $$('.nav-item[data-nav]').forEach(b => b.classList.toggle('active', b.dataset.nav === navId));
  $$('.nav-sub .nav-item').forEach(b => b.classList.toggle('active', navId === 'soal' && ((b.dataset.r === 'soal' && cur.name !== 'impor') ? true : (b.dataset.r === 'impor' && cur.name === 'impor' && b.dataset.tab === (cur.params.tab || 'soal')))));
  const sub = $('#sub-soal'); if (sub) { const open = navId === 'soal' || UI.navOpen; sub.classList.toggle('open', !!open); const p = sub.previousElementSibling; p && p.classList.toggle('open', !!open); }
}
ACT.nav = el => { const tab = el.dataset.tab; go(el.dataset.r, tab ? { tab: tab } : {}); if (el.closest('.pop')) closePops({ target: document.body }); };
ACT.navSub = el => { UI.navOpen = !$('#sub-' + el.dataset.id).classList.contains('open'); $('#sub-' + el.dataset.id).classList.toggle('open', UI.navOpen); el.classList.toggle('open', UI.navOpen); };
ACT.drawer = () => { $('#side').classList.toggle('open'); $('#dback').classList.toggle('open'); };
function closeDrawer() { const s = $('#side'); if (s) { s.classList.remove('open'); $('#dback').classList.remove('open'); } }
ACT.ucard = () => $('#umenu').classList.toggle('hidden');
ACT.topAct = () => { };

/* Notifikasi */
function notifItems() {
  if (!isStaff()) return [];
  const it = [], n = now();
  S.ujian.forEach(u => {
    const st = ujianState(u);
    if (st === 'berlangsung') it.push({ ic: 'activity', t: 'Sedang berlangsung', m: u.nama + ' · ' + u.kelas.split(',').join(', '), r: 'monitor', p: { id: u.id } });
    else if (st === 'terjadwal' && new Date(u.mulai).getTime() - n < 86400000) it.push({ ic: 'calendar', t: 'Segera dimulai', m: u.nama + ' · ' + fDT(u.mulai), r: 'ujian', p: {} });
  });
  if (S.hasil) { const e = S.hasil.filter(h => h.esaiPending > 0).length; if (e && can('admin', 'guru')) it.push({ ic: 'pencil', t: e + ' jawaban esai menunggu nilai', m: 'Buka Database Hasil untuk menilai', r: 'hasil', p: { esai: 1 } }); }
  return it.slice(0, 6);
}
ACT.bell = () => {
  const items = notifItems(), p = $('#bellpop');
  p.innerHTML = '<div class="semi" style="padding:6px 10px 8px">Notifikasi</div>' + (items.length ? items.map((x, i) => '<button class="it nav-item" style="height:auto;padding:10px" data-a="notifGo" data-i="' + i + '"><span class="stat-ico" style="width:34px;height:34px;background:var(--pri-l);color:var(--pri-t)">' + ic(x.ic, 's16') + '</span><span class="grow"><b style="display:block">' + esc(x.t) + '</b><span class="muted small">' + esc(x.m) + '</span></span></button>').join('') : '<div class="muted ta-c" style="padding:18px 10px">Tidak ada notifikasi baru.</div>');
  p.classList.toggle('hidden');
};
ACT.notifGo = el => { const x = notifItems()[+el.dataset.i]; if (x) { if (x.r === 'hasil' && x.p.esai) UI.hasil = Object.assign(UI.hasil || {}, { esai: true }); go(x.r, x.p); } $('#bellpop').classList.add('hidden'); };

/* Pencarian global */
INP.gsearch = debounce(el => {
  const q = el.value.trim().toLowerCase(), box = $('#gsr');
  if (!q) { box.classList.add('hidden'); return; }
  const res = [];
  navDef().forEach(g => g[1].forEach(i => { if (i.t.toLowerCase().indexOf(q) >= 0) res.push({ g: 'Halaman', i: i.i, t: i.t, r: i.id === 'soal' ? 'soal' : i.id }); }));
  S.ujian.filter(u => u.nama.toLowerCase().indexOf(q) >= 0).slice(0, 4).forEach(u => res.push({ g: 'Ujian', i: 'clipboard', t: u.nama, m: mapelName(u.mapelId), r: 'monitor', p: { id: u.id } }));
  if (can('admin', 'guru')) S.soal.filter(s => plainText(s.teks).toLowerCase().indexOf(q) >= 0).slice(0, 4).forEach(s => res.push({ g: 'Bank Soal', i: 'book', t: plainText(s.teks).slice(0, 70), m: mapelName(s.mapelId), r: 'soal', p: { q: plainText(s.teks).slice(0, 30) } }));
  S.users.filter(u => (u.nama + ' ' + u.nis).toLowerCase().indexOf(q) >= 0).slice(0, 4).forEach(u => res.push({ g: 'Pengguna', i: 'user', t: u.nama, m: u.nis + (u.kelas ? ' · ' + u.kelas : ''), r: 'users', p: { q: u.nama } }));
  let last = '';
  box.innerHTML = res.length ? res.map((x, i) => (x.g !== last ? '<div class="grp">' + (last = x.g) + '</div>' : '') + '<button class="it" data-a="sgo" data-i="' + i + '">' + ic(x.i, 's16') + '<span class="grow truncate"><b style="font-weight:600">' + esc(x.t) + '</b>' + (x.m ? '<span class="muted xs" style="display:block">' + esc(x.m) + '</span>' : '') + '</span></button>').join('') : '<div class="muted ta-c" style="padding:14px">Tidak ditemukan.</div>';
  box._res = res; box.classList.remove('hidden');
}, 120);
ACT.sgo = el => { const box = $('#gsr'), x = box._res[+el.dataset.i]; box.classList.add('hidden'); $('#gs').value = ''; if (x.p && x.p.q !== undefined) { UI[x.r] = Object.assign(UI[x.r] || {}, { q: x.p.q }); } go(x.r, x.p || {}); };
document.addEventListener('keydown', e => { if (e.key === 'Enter' && e.target && e.target.id === 'gs') { const b = $('#gsr .it'); if (b) b.click(); } });

/* ---------- Boot ---------- */
function boot() {
  initTheme();
  document.body.insertAdjacentHTML('beforeend', '<div id="topload" class="topload"></div><div id="modals"></div><div id="toasts" class="toasts" aria-live="polite"></div>');
  const t = sess.get('token'), b = sess.get('boot');
  if (t && b && b.user) { S.token = t; applyBoot(b, true); enterApp(true); refreshBoot(true); }
  else if (t) { S.token = t; call('apiBootstrap').then(bb => { applyBoot(bb); enterApp(false); }).catch(() => showLogin()); $('#root').innerHTML = '<div class="login-wrap"><div class="sk" style="width:320px;height:360px;border-radius:24px"></div></div>'; }
  else showLogin();
}
window.addEventListener('beforeunload', e => { if (S.inExam) { e.preventDefault(); e.returnValue = ''; } });

/* ==== 50-staff-a ==== */
/* =====================================================================
 * Halaman staf (1): Dashboard, Ujian, Form Ujian, Monitor
 * ===================================================================== */
const scorePill = s => '<span class="pill ' + (lulusOf(s) ? 'p-ok' : 'p-peach') + ' tnum">' + fScore(s) + '</span>';
const kelasTags = k => csv(k).map(x => '<span class="tag">' + esc(x) + '</span>').join(' ');
const monthKey = iso => { const d = D(iso); return d ? d.getFullYear() + '-' + p2(d.getMonth() + 1) : ''; };

/* ---------- Dashboard ---------- */
function dashModel() {
  const kkm = S.cfg.kkm, h = S.hasil, dd = S.dash || {};
  const months = []; const base = new Date(); base.setDate(1);
  for (let i = 5; i >= 0; i--) { const d = new Date(base); d.setMonth(d.getMonth() - i); months.push({ k: d.getFullYear() + '-' + p2(d.getMonth() + 1), l: BLN[d.getMonth()] + ' ' + String(d.getFullYear()).slice(2) }); }
  const cU = months.map(m => S.ujian.filter(u => monthKey(u.mulai) === m.k).length);
  const cP = months.map(m => h ? h.filter(r => monthKey(r.waktuSelesai) === m.k).length : 0);
  const aktif = S.ujian.filter(u => ujianState(u) === 'berlangsung').length;
  return {
    labels: months.map(m => m.l), cU: cU, cP: h ? cP : (dd.chart ? dd.chart.peserta : cP), hasil: h,
    avg: h ? r1(avg(h.map(r => r.skor))) : (dd.avg || 0), lulus: h ? (h.length ? Math.round(h.filter(r => r.skor >= kkm).length / h.length * 100) : 0) : (dd.lulusPct || 0),
    n: h ? h.length : (dd.peserta || 0), aktif: aktif, siswa: S.users.filter(u => u.role === 'siswa' && u.status === 'aktif').length,
    soal: can('kepsek') ? (dd.soal || 0) : S.soal.length
  };
}
ROUTES.dash = {
  nav: 'dash', action: () => can('admin', 'guru') ? { label: 'Buat Ujian', a: 'newUjian' } : null,
  render() {
    const m = dashModel(), kkm = S.cfg.kkm;
    const live = S.ujian.filter(u => ['berlangsung', 'terjadwal'].indexOf(ujianState(u)) >= 0).sort((a, b) => new Date(a.mulai) - new Date(b.mulai)).slice(0, 5);
    const buckets = S.mapel.map(mp => {
      const rs = (m.hasil || []).filter(r => r.mapelId === mp.id); if (!rs.length) return null;
      return { label: mp.nama, n: rs.length, a: rs.filter(r => r.skor >= 90).length, b: rs.filter(r => r.skor >= 80 && r.skor < 90).length, c: rs.filter(r => r.skor >= kkm && r.skor < 80).length, d: rs.filter(r => r.skor < kkm).length };
    }).filter(Boolean).slice(0, 5);
    return '<div class="grid g3">' +
      statCard('lav', 'Rata-rata Nilai', '<span>' + fScore(m.avg) + '</span><small>/ 100</small>', m.n ? m.lulus + '% lulus KKM ' + kkm + ' · ' + fNum(m.n) + ' hasil' : 'Belum ada hasil ujian', null, '<div style="position:absolute;right:18px;top:16px">' + ring(m.lulus, 78) + '</div>') +
      statCard('peach', 'Ujian Berlangsung', fNum(m.aktif) + '<small>dari ' + fNum(S.ujian.length) + ' ujian</small>', fNum(m.siswa) + ' siswa aktif terdaftar', 'users', '<div style="margin-top:12px">' + miniBars(m.cP.length ? m.cP : [1, 2, 1, 3, 2, 4]) + '</div>') +
      statCard('mint', can('kepsek') ? 'Total Soal Sekolah' : 'Bank Soal', fNum(m.soal) + '<small>butir</small>', S.mapel.length + ' mata pelajaran · ' + S.kelas.length + ' kelas', 'book', '') + '</div>' +
      '<div class="grid g-6535 mt24"><div class="card card-p"><div class="row between wrap"><div><h2>Aktivitas Ujian</h2><div class="muted small">Ujian dibuat &amp; peserta menyelesaikan, 6 bulan terakhir</div></div>' + legend([{ c: CL.pri, t: 'Ujian' }, { c: CL.teal, t: 'Peserta selesai' }]) + '</div><div class="mt16">' +
      lineChart({ labels: m.labels, series: [{ name: 'Ujian', color: CL.pri, data: m.cU }, { name: 'Peserta selesai', color: CL.teal, data: m.cP, area: false }], id: 'd', label: 'Aktivitas ujian 6 bulan' }) + '</div></div>' +
      '<div class="card card-p"><h2>Sebaran Nilai per Mapel</h2><div class="mt8">' + legend([{ c: CL.pri, t: '≥90' }, { c: CL.teal, t: '80–89' }, { c: CL.amber, t: 'KKM–79' }, { c: CL.orange, t: '<KKM' }]) + '</div><div class="mt16">' +
      (buckets.length ? buckets.map(b => '<div class="mb16"><div class="row between"><b>' + esc(b.label) + '</b><span class="muted xs">' + b.n + ' hasil</span></div><div class="mt8">' + stackBar([{ v: b.a, c: CL.pri, t: '≥90: ' + b.a }, { v: b.b, c: CL.teal, t: '80–89: ' + b.b }, { v: b.c, c: CL.amber, t: 'KKM–79: ' + b.c }, { v: b.d, c: CL.orange, t: '<KKM: ' + b.d }]) + '</div></div>').join('') : (m.hasil ? emptyState({ icon: 'chart', title: 'Belum ada hasil', msg: 'Sebaran muncul setelah siswa menyelesaikan ujian.' }) : '<div class="sk" style="height:180px"></div>')) +
      '</div></div></div>' +
      '<div class="card card-p mt24"><div class="row between wrap"><h2>Ujian Berlangsung &amp; Terjadwal</h2><button class="btn btn-ghost btn-sm" data-a="nav" data-r="ujian">Semua ujian ' + ic('arrowr', 's16') + '</button></div><div class="mt12">' +
      (live.length ? live.map(u => '<div class="row g12 wrap" style="padding:12px 0;border-top:1px solid var(--border2)"><div class="stat-ico" style="background:var(--pri-l);color:var(--pri-t)">' + ic('clipboard') + '</div><div class="grow"><b>' + esc(u.nama) + '</b><div class="muted small">' + esc(mapelName(u.mapelId)) + ' · ' + esc(csv(u.kelas).join(', ')) + ' · ' + fDT(u.mulai) + ' – ' + fTime(u.selesai) + '</div></div>' + statePill(ujianState(u)) + '<button class="btn btn-soft btn-sm" data-a="monitor" data-id="' + u.id + '">' + ic('activity', 's16') + 'Pantau</button></div>').join('') : emptyState({ icon: 'calendar', title: 'Tidak ada ujian aktif', msg: can('admin', 'guru') ? 'Buat ujian baru dan terbitkan agar siswa dapat mengerjakannya.' : 'Belum ada ujian yang dijadwalkan.', btn: can('admin', 'guru') ? { t: 'Buat Ujian', a: 'newUjian', icon: 'plus' } : null })) + '</div></div>' +
      '<div class="card card-p mt24"><div class="row between wrap"><div class="row g12"><h2>Hasil Ujian Terbaru</h2><span class="pill p-pri">' + fNum(m.n) + ' total</span></div><button class="btn btn-ghost btn-sm" data-a="nav" data-r="hasil">Database hasil ' + ic('arrowr', 's16') + '</button></div><div class="mt12" id="tbl-dashHasil"></div></div>';
  },
  mount() {
    regTable('dashHasil', {
      per: 5, id: r => r.id, key: 'd', rows: () => (S.hasil || []).slice().sort((a, b) => new Date(b.waktuSelesai) - new Date(a.waktuSelesai)),
      empty: S.hasil ? { icon: 'db', title: 'Belum ada hasil', msg: 'Hasil ujian siswa akan tampil di sini.' } : { icon: 'refresh', title: 'Memuat hasil…', msg: 'Sebentar lagi.' },
      cols: [
        { h: 'Siswa', c: r => '<div class="person">' + avatar(r.siswa) + '<div><b>' + esc(r.siswa) + '</b><span class="muted xs">' + esc(r.nis || '') + ' · ' + esc(r.kelas) + '</span></div></div>' },
        { h: 'Ujian', c: r => '<b>' + esc(r.ujian) + '</b><div class="muted xs">' + esc(r.mapel) + '</div>' },
        { h: 'Nilai', c: r => scorePill(r.skor) },
        { h: 'B / S / K', c: r => '<span class="tnum"><b style="color:var(--ok-t)">' + r.benar + '</b> / <b style="color:var(--err)">' + r.salah + '</b> / ' + r.kosong + '</span>' },
        { h: 'Durasi', c: r => '<span class="tnum">' + fDur(r.durasiDetik) + '</span>' },
        { h: 'Analisis', c: r => '<div class="row g8">' + dashSeg(r.skor) + '<b style="color:var(--pri-t)">' + Math.round(r.skor) + '%</b></div>' },
        { h: 'Selesai', c: r => fDT(r.waktuSelesai) }
      ]
    });
    drawTable('dashHasil'); ensureHasil();
  }
};

/* ---------- Daftar Ujian ---------- */
function ujianRows() {
  const f = UI.ujian = UI.ujian || { q: '', mapel: '', st: '' };
  return S.ujian.filter(u => inTv(u) && (!f.q || (u.nama + ' ' + mapelName(u.mapelId)).toLowerCase().indexOf(f.q.toLowerCase()) >= 0) && (!f.mapel || u.mapelId === f.mapel) && (!f.st || ujianState(u) === f.st))
    .sort((a, b) => new Date(b.mulai) - new Date(a.mulai));
}
ROUTES.ujian = {
  nav: 'ujian', action: () => can('admin', 'guru') ? { label: 'Buat Ujian', a: 'newUjian' } : null,
  render() {
    const f = UI.ujian = UI.ujian || { q: '', mapel: '', st: '' }, UJ = S.ujian.filter(inTv), st = UJ.map(ujianState), A = can('admin', 'guru');
    return pageHead('Daftar Ujian', can('kepsek') ? 'Pantau jadwal dan pelaksanaan ujian (mode baca saja).' : 'Kelola jadwal, token, dan pengaturan ujian.', A ? '<button class="btn btn-primary" data-a="newUjian">' + ic('plus', 's16') + 'Buat Ujian</button>' : '') +
      '<div class="grid g3">' + statCard('lav', 'Total Ujian', fNum(UJ.length), 'Semua status', 'clipboard') + statCard('peach', 'Berlangsung', fNum(st.filter(x => x === 'berlangsung').length), fNum(st.filter(x => x === 'terjadwal').length) + ' terjadwal', 'activity') + statCard('mint', 'Draft / Selesai', fNum(st.filter(x => x === 'draft').length) + '<small>draft</small>', fNum(st.filter(x => x === 'ditutup' || x === 'berakhir').length) + ' ujian selesai', 'checkc') + '</div>' +
      '<div class="filters mt16">' + tvSelect() + '<div class="input-ic grow">' + ic('search') + '<input class="input" data-in="ujFilter" data-f="q" placeholder="Cari nama ujian atau mapel…" value="' + esc(f.q) + '" aria-label="Cari ujian"></div><select class="select" style="width:auto;min-width:170px" data-ch="ujFilter" data-f="mapel" aria-label="Filter mapel">' + mapelOptions(f.mapel, 'Semua Mata Pelajaran') + '</select><select class="select" style="width:auto;min-width:150px" data-ch="ujFilter" data-f="st" aria-label="Filter status">' + [['', 'Semua Status'], ['draft', 'Draft'], ['terjadwal', 'Terjadwal'], ['berlangsung', 'Berlangsung'], ['berakhir', 'Berakhir'], ['ditutup', 'Ditutup']].map(o => '<option value="' + o[0] + '"' + (f.st === o[0] ? ' selected' : '') + '>' + o[1] + '</option>').join('') + '</select></div>' +
      '<div id="bulk-ujian"></div><div id="tbl-ujian"></div>';
  },
  mount() {
    const A = can('admin', 'guru');
    regTable('ujian', {
      per: 10, sel: A, id: r => r.id, rowA: 'monitor', rows: ujianRows, key: JSON.stringify(UI.ujian), onSel: ids => { const b = $('#bulk-ujian'); if (b) b.innerHTML = ids.length ? '<div class="callout" style="margin-bottom:12px;align-items:center"><b class="grow">' + ids.length + ' ujian dipilih</b><button class="btn btn-danger btn-sm" data-a="bulkDelUjian">' + ic('trash', 's16') + 'Hapus</button></div>' : ''; },
      empty: { icon: 'clipboard', title: 'Belum ada ujian', msg: A ? 'Buat ujian pertama Anda: pilih soal dari bank soal, atur jadwal dan token.' : 'Tidak ada ujian yang cocok.', btn: A ? { t: 'Buat Ujian', a: 'newUjian', icon: 'plus' } : null },
      cols: [
        { h: 'Ujian', c: r => '<b>' + esc(r.nama) + '</b><div class="id-code">#' + esc(r.id.slice(0, 8).toUpperCase()) + '</div>' },
        { h: 'Mapel', c: r => '<span class="pill p-pri"><i class="dot"></i>' + esc(mapelName(r.mapelId)) + '</span>' },
        { h: 'Kelas', c: r => kelasTags(r.kelas) + (r.jurusan && r.jurusan.length ? '<div style="margin-top:4px">' + jurTags(r.jurusan) + '</div>' : '') },
        { h: 'Jadwal', c: r => '<div class="semi">' + fDate(r.mulai) + '</div><div class="muted xs">' + fTime(r.mulai) + ' – ' + fTime(r.selesai) + '</div>' },
        { h: 'Durasi/Soal', c: r => '<span class="tnum">' + r.durasi + ' mnt<br><span class="muted xs">' + csv(r.soalIds).length + ' soal</span></span>' },
        { h: 'Token', c: r => r.token ? '<div class="row g8"><span class="token-box" style="font-size:13px;padding:4px 8px;letter-spacing:.12em">' + esc(r.token) + '</span><button class="btn-ic sm" data-a="copyToken" data-t="' + esc(r.token) + '" aria-label="Salin token">' + ic('copy', 's14') + '</button></div>' : '<span class="muted">–</span>' },
        { h: 'Status', c: r => statePill(ujianState(r)) },
        { h: '<div class="ta-r">Aksi</div>', c: r => '<div class="act">' + (A && r.status === 'draft' ? '<button class="btn btn-soft btn-sm" data-a="publishUjian" data-id="' + r.id + '">Terbitkan</button>' : '') + '<button class="btn-ic sm" data-a="monitor" data-id="' + r.id + '" aria-label="Pantau" title="Pantau">' + ic('activity', 's16') + '</button>' + (A ? '<button class="btn-ic sm" data-a="expSoal" data-id="' + r.id + '" aria-label="Unduh soal (Word)" title="Unduh soal (Word)">' + ic('download', 's16') + '</button>' : '') + (A ? '<button class="btn-ic sm" data-a="editUjian" data-id="' + r.id + '" aria-label="Ubah" title="Ubah">' + ic('pencil', 's16') + '</button><button class="btn-ic sm danger" data-a="delUjian" data-id="' + r.id + '" aria-label="Hapus" title="Hapus">' + ic('trash', 's16') + '</button>' : '') + '</div>' }
      ]
    });
    drawTable('ujian');
  }
};
INP.ujFilter = debounce(el => { UI.ujian[el.dataset.f] = el.value; TBL.ujian.key = JSON.stringify(UI.ujian); drawTable('ujian'); }, 120);
CHG.ujFilter = el => { UI.ujian[el.dataset.f] = el.value; TBL.ujian.key = JSON.stringify(UI.ujian); drawTable('ujian'); };
ACT.newUjian = () => { delete UI.uf; go('ujian-form', {}); };
ACT.editUjian = el => { delete UI.uf; go('ujian-form', { id: el.dataset.id }); };
ACT.monitor = el => go('monitor', { id: el.dataset.id });
ACT.copyToken = el => copyText(el.dataset.t);
ACT.delUjian = async el => {
  const u = ujianById(el.dataset.id); if (!u) return;
  if (await confirmBox({ title: 'Hapus ujian?', danger: true, ok: 'Hapus', html: 'Ujian <b>' + esc(u.nama) + '</b> beserta seluruh peserta, jawaban, dan hasilnya akan dihapus permanen.' })) deleteEntity('ujian', [u.id], { after: () => { drawTable('ujian'); } }).catch(() => { });
};
ACT.bulkDelUjian = async () => {
  const ids = tblSel('ujian'); if (!ids.length) return;
  if (await confirmBox({ title: 'Hapus ' + ids.length + ' ujian?', danger: true, ok: 'Hapus semua', msg: 'Seluruh data peserta dan hasil ujian terkait ikut terhapus permanen.' })) { TS.ujian.sel.clear(); deleteEntity('ujian', ids, { after: () => drawTable('ujian') }).catch(() => { }); }
};
ACT.publishUjian = el => {
  const u = ujianById(el.dataset.id); if (!u) return;
  if (!csv(u.soalIds).length) { toast('warn', 'Belum ada soal', 'Ubah ujian dan pilih soal sebelum menerbitkan.'); return; }
  saveEntity('ujian', ujianToRec(u, { status: 'aktif' }), { after: () => drawTable('ujian', true) }).then(s => ok('Ujian diterbitkan', 'Token: ' + s.token)).catch(() => { });
};
const ujianToRec = (u, over) => Object.assign({ id: u.id, nama: u.nama, mapelId: u.mapelId, kelas: csv(u.kelas), jurusan: Array.isArray(u.jurusan) ? u.jurusan.slice() : [], mulai: u.mulai, selesai: u.selesai, durasi: u.durasi, soalIds: csv(u.soalIds), acakSoal: !!u.acakSoal, acakOpsi: !!u.acakOpsi, batasPelanggaran: u.batasPelanggaran, tampilNilai: !!u.tampilNilai, lokasi: u.lokasi ? { on: true, lat: u.lokasi.lat, lng: u.lokasi.lng, r: u.lokasi.r, nama: u.lokasi.nama || '' } : { on: false }, status: u.status }, over || {});

/* ---------- Form Ujian (4 langkah) ---------- */
function newUfDraft() {
  const s = new Date(); s.setMinutes(0, 0, 0); s.setHours(s.getHours() + 1); const e = new Date(s.getTime() + 2 * 3600000);
  return { id: '', nama: '', mapelId: S.guruMapel.length && can('guru') ? S.guruMapel[0] : (S.mapel[0] ? S.mapel[0].id : ''), kelas: [], mulai: toLocalInput(s.toISOString()), selesai: toLocalInput(e.toISOString()), durasi: 90, soalIds: [], acakSoal: true, acakOpsi: true, batasPelanggaran: S.cfg.defaultBatas || 3, tampilNilai: true, lokasi: { on: false, lat: '', lng: '', r: 100, nama: '' }, jurusan: [], status: 'draft', step: 1, q: '', kat: '', page: 1 };
}
const UF_STEPS = ['Informasi Dasar', 'Pilih Soal', 'Pengaturan', 'Tinjau & Terbitkan'];
ROUTES['ujian-form'] = {
  nav: 'ujian', noSoft: true, roles: ['admin', 'guru'],
  render(p) {
    if (!UI.uf) {
      const u = p.id ? ujianById(p.id) : null;
      UI.uf = u ? Object.assign(newUfDraft(), { id: u.id, nama: u.nama, mapelId: u.mapelId, kelas: csv(u.kelas), jurusan: Array.isArray(u.jurusan) ? u.jurusan.slice() : [], mulai: toLocalInput(u.mulai), selesai: toLocalInput(u.selesai), durasi: u.durasi, soalIds: csv(u.soalIds), acakSoal: !!u.acakSoal, acakOpsi: !!u.acakOpsi, batasPelanggaran: u.batasPelanggaran, tampilNilai: !!u.tampilNilai, lokasi: u.lokasi ? { on: true, lat: u.lokasi.lat, lng: u.lokasi.lng, r: u.lokasi.r, nama: u.lokasi.nama || '' } : { on: false, lat: '', lng: '', r: 100, nama: '' }, status: u.status }) : newUfDraft();
    }
    const f = UI.uf;
    return pageHead(f.id ? 'Ubah Ujian' : 'Buat Ujian Baru', 'Ikuti 4 langkah singkat. Perubahan baru tersimpan saat Anda menekan tombol simpan.', '', '<a href="javascript:void(0)" data-a="nav" data-r="ujian">Ujian</a>' + ic('right', 's14') + '<span>' + (f.id ? 'Ubah' : 'Baru') + '</span>') +
      '<div class="stepper" id="uf-steps"></div><div class="card card-p" id="uf-body"></div><div class="sticky-bar" id="uf-nav"></div>';
  },
  mount() { ufPaint(); },
  leave() { }
};
function ufSteps() {
  const f = UI.uf; $('#uf-steps').innerHTML = UF_STEPS.map((t, i) => (i ? '<span class="step-line"></span>' : '') + '<button class="step ' + (f.step === i + 1 ? 'on' : f.step > i + 1 ? 'done' : '') + '" style="border:0;background:none;cursor:pointer" data-a="ufGo" data-s="' + (i + 1) + '"><i>' + (f.step > i + 1 ? ic('check', 's14') : i + 1) + '</i><span class="hide-m">' + t + '</span></button>').join('');
  $('#uf-nav').innerHTML = '<button class="btn btn-outline" data-a="' + (f.step === 1 ? 'ufCancel' : 'ufPrev') + '">' + (f.step === 1 ? 'Batal' : ic('arrowl', 's16') + 'Kembali') + '</button><div class="row g8 wrap">' +
    (f.step === 4 ? '<button class="btn btn-soft" data-a="ufSave" data-st="draft">Simpan sebagai Draft</button><button class="btn btn-primary" data-a="ufSave" data-st="aktif">' + ic('check', 's16') + 'Terbitkan Ujian</button>' : '<button class="btn btn-primary" data-a="ufNext">Lanjut' + ic('arrowr', 's16') + '</button>') + '</div>';
}
function ufPaint() {
  const f = UI.uf, b = $('#uf-body'); if (!b) return; ufSteps();
  const fld = (l, inner, hint, req) => '<div class="field"><label class="label">' + l + (req ? ' <span class="req">*</span>' : '') + '</label>' + inner + (hint ? '<div class="hint">' + hint + '</div>' : '') + '</div>';
  if (f.step === 1) {
    b.innerHTML = '<div class="grid g2">' + fld('Nama Ujian', '<input class="input" name="nama" data-in="ufF" data-f="nama" value="' + esc(f.nama) + '" placeholder="mis. Penilaian Akhir Semester Matematika" maxlength="120">', '', 1) +
      fld('Mata Pelajaran', '<select class="select" name="mapelId" data-ch="ufF" data-f="mapelId">' + mapelOptions(f.mapelId, '', can('guru')) + '</select>', can('guru') && S.guruMapel.length ? 'Hanya mata pelajaran yang Anda ampu.' : '', 1) + '</div>' +
      '<div class="field mt16"><label class="label">Kelas Tujuan <span class="req">*</span></label><div class="chips" id="uf-kelas">' + kelasAllowed(f.mapelId).map(kn => '<label class="chip ' + (f.kelas.indexOf(kn) >= 0 ? 'on' : '') + '"><input type="checkbox" class="sr" data-ch="ufKelas" value="' + esc(kn) + '"' + (f.kelas.indexOf(kn) >= 0 ? ' checked' : '') + '>' + esc(kn) + '</label>').join('') + (S.kelas.length ? '' : '<span class="muted">Belum ada kelas. Admin perlu menambahkannya di menu Kelas &amp; Mapel.</span>') + '</div><div class="hint">Hanya siswa pada kelas terpilih yang melihat ujian ini.</div></div>' + ufJurField(f) +
      '<div class="grid g3 mt16">' + fld('Waktu Mulai', dtField('mulai', f, 'Waktu Mulai Ujian'), 'Siswa dapat memulai sejak waktu ini.', 1) + fld('Waktu Selesai', dtField('selesai', f, 'Waktu Selesai Ujian'), 'Batas akhir siswa dapat memulai.', 1) + fld('Durasi (menit)', '<input class="input" type="number" min="1" max="600" name="durasi" data-in="ufF" data-f="durasi" value="' + esc(f.durasi) + '">', 'Dihitung sejak siswa menekan Mulai.', 1) + '</div>';
  } else if (f.step === 2) {
    b.innerHTML = '<div class="row between wrap g12"><div><h2>Pilih Soal dari Bank Soal</h2><div class="muted small">Mapel: <b>' + esc(mapelName(f.mapelId)) + '</b>. Urutan akan diacak per siswa bila pengacakan diaktifkan.</div></div><div class="row g8 wrap"><span class="pill p-pri" id="uf-cnt"></span><span class="pill p-peach" id="uf-bobot"></span></div></div>' +
      '<div class="filters mt16"><div class="input-ic grow">' + ic('search') + '<input class="input" data-in="ufQ" placeholder="Cari teks soal atau kategori…" value="' + esc(f.q) + '"></div><select class="select" style="width:auto;min-width:130px" data-ch="ufFk" id="uf-fk" aria-label="Filter kelas"></select><select class="select" style="width:auto;min-width:130px" data-ch="ufFj" id="uf-fj" aria-label="Filter jenis soal"><option value="">Semua jenis</option><option value="PG"' + (f.fj === 'PG' ? ' selected' : '') + '>Pilihan Ganda</option><option value="ESAI"' + (f.fj === 'ESAI' ? ' selected' : '') + '>Esai</option></select><select class="select" style="width:auto;min-width:160px" data-ch="ufKat" id="uf-kat"></select><button class="btn btn-soft btn-sm" data-a="ufAll">Pilih semua (terfilter)</button><button class="btn btn-ghost btn-sm" data-a="ufNone">Kosongkan</button></div><div id="uf-soal"></div>';
    ufFkOpts(); ufKat(); ufSoalList();
  } else if (f.step === 3) {
    const sw = (n, l, d) => '<label class="row g12" style="padding:14px;border:1px solid var(--border);border-radius:14px;cursor:pointer"><span class="switch"><input type="checkbox" name="' + n + '" data-ch="ufF" data-f="' + n + '"' + (f[n] ? ' checked' : '') + '><i></i></span><span class="grow"><b>' + l + '</b><span class="muted small" style="display:block">' + d + '</span></span></label>';
    b.innerHTML = '<h2>Pengaturan Ujian &amp; Keamanan</h2><div class="grid g2 mt16">' + sw('acakSoal', 'Acak urutan soal', 'Setiap siswa mendapat urutan berbeda; tersimpan agar tidak berubah saat dimuat ulang.') + sw('acakOpsi', 'Acak urutan opsi jawaban', 'Huruf opsi (A–E) diacak per siswa; kunci tidak pernah dikirim ke browser.') + sw('tampilNilai', 'Tampilkan nilai ke siswa', 'Jika dimatikan, siswa hanya melihat bahwa jawabannya sudah terkirim.') + '</div>' +
      '<div class="grid g2 mt16">' + fld('Batas Pelanggaran Anti-cheat', '<input class="input" type="number" min="0" max="20" name="batasPelanggaran" data-in="ufF" data-f="batasPelanggaran" value="' + esc(f.batasPelanggaran) + '">', 'Setelah mencapai batas, ujian siswa terkunci hingga pengawas membukanya. Isi 0 untuk hanya mencatat tanpa mengunci.') + '</div>' +
      '<div class="mt16" style="padding:14px;border:1px solid var(--border);border-radius:14px"><label class="row g12" style="cursor:pointer"><span class="switch"><input type="checkbox" data-ch="ufGeoOn"' + (f.lokasi.on ? ' checked' : '') + '><i></i></span><span class="grow"><b>Batasi lokasi ujian</b><span class="muted small" style="display:block">Siswa hanya dapat memulai dan melanjutkan ujian bila berada dalam radius lokasi yang Anda tentukan. Nonaktifkan agar ujian bisa dikerjakan dari mana saja.</span></span></label>' +
        '<div id="uf-geo" class="' + (f.lokasi.on ? '' : 'hidden') + '"><div class="grid g2 mt16">' + fld('Nama lokasi', '<input class="input" data-in="ufGeo" data-f="nama" maxlength="80" placeholder="mis. Lab Komputer SMK" value="' + esc(f.lokasi.nama) + '">') + fld('Radius (meter)', '<input class="input" type="number" min="20" max="5000" data-in="ufGeo" data-f="r" value="' + esc(f.lokasi.r) + '">', 'Disarankan 100–200 m agar siswa di dalam gedung tetap terdeteksi.') + fld('Lintang (latitude)', '<input class="input" id="uf-lat" data-in="ufGeo" data-f="lat" inputmode="decimal" placeholder="-6.200000" value="' + esc(f.lokasi.lat) + '">') + fld('Bujur (longitude)', '<input class="input" id="uf-lng" data-in="ufGeo" data-f="lng" inputmode="decimal" placeholder="106.816666" value="' + esc(f.lokasi.lng) + '">') + '</div>' +
        '<div class="row g8 wrap mt12"><button type="button" class="btn btn-soft btn-sm" data-a="ufGeoNow">' + ic('pin', 's16') + 'Gunakan lokasi saya sekarang</button><span class="small muted" id="uf-geo-msg">Buka halaman ini dari lokasi ujian, lalu tekan tombol untuk mengisi koordinat otomatis.</span></div>' +
        '<div id="uf-map" class="uf-map" aria-label="Peta lokasi ujian"><div class="uf-map-ph muted small">Memuat peta…</div></div><div class="small muted mt8">Klik peta atau seret penanda untuk menentukan titik. Lingkaran menunjukkan area siswa boleh mengerjakan ujian (radius ' + esc(f.lokasi.r || 0) + ' m).</div></div></div>' +
      '<div class="callout peach mt16">' + ic('shield', 's24') + '<div><b>Cara kerja anti-cheat</b>Mode layar penuh wajib, perpindahan tab/aplikasi atau split screen dideteksi dan dicatat di server, klik kanan/salin/tempel diblokir. Web tidak dapat mencegah split screen secara mutlak di semua merek HP, jadi pengawasan langsung tetap disarankan.</div></div>' +
      (f.id ? '<div class="callout mt16">' + ic('info') + '<div>Jika sudah ada siswa yang memulai, <b>soal, kelas, dan pengacakan</b> dikunci oleh sistem demi keadilan ujian.</div></div>' : '');
  } else {
    const sl = f.soalIds.map(soalById).filter(Boolean), bob = sum(sl.map(s => s.bobot));
    b.innerHTML = '<h2>Tinjau &amp; Terbitkan</h2><div class="grid g2 mt16"><dl class="kv"><dt>Nama ujian</dt><dd>' + esc(f.nama || '–') + '</dd><dt>Mata pelajaran</dt><dd>' + esc(mapelName(f.mapelId)) + '</dd><dt>Kelas</dt><dd>' + (f.kelas.length ? kelasTags(f.kelas.join(',')) : '–') + '</dd>' + (S.jurusan.length ? '<dt>Jurusan</dt><dd>' + (f.jurusan.length ? jurTags(f.jurusan) : 'Semua jurusan') + '</dd>' : '') + '<dt>Jadwal</dt><dd>' + fDT(fromLocalInput(f.mulai)) + ' → ' + fDT(fromLocalInput(f.selesai)) + '</dd><dt>Durasi</dt><dd>' + esc(f.durasi) + ' menit</dd></dl>' +
      '<dl class="kv"><dt>Jumlah soal</dt><dd>' + sl.length + ' soal (' + sl.filter(s => s.jenis === 'PG').length + ' PG, ' + sl.filter(s => s.jenis === 'ESAI').length + ' esai)</dd><dt>Total bobot</dt><dd>' + fNum(bob) + ' poin</dd><dt>Acak soal / opsi</dt><dd>' + (f.acakSoal ? 'Ya' : 'Tidak') + ' / ' + (f.acakOpsi ? 'Ya' : 'Tidak') + '</dd><dt>Batas pelanggaran</dt><dd>' + (f.batasPelanggaran > 0 ? f.batasPelanggaran + '×' : 'Hanya dicatat') + '</dd><dt>Nilai ke siswa</dt><dd>' + (f.tampilNilai ? 'Ditampilkan' : 'Disembunyikan') + '</dd></dl></div>' +
      '<div class="callout ok mt16">' + ic('key', 's24') + '<div><b>Token ujian dibuat otomatis</b>Setelah disimpan, token 6 karakter muncul di daftar ujian dan halaman pemantauan. Token dapat dibuat ulang kapan saja.</div></div>' +
      (!sl.length ? '<div class="callout warn mt16">' + ic('warn') + '<div><b>Belum ada soal dipilih</b>Anda tetap dapat menyimpan sebagai draft, tetapi belum bisa menerbitkan.</div></div>' : '');
  }
  if (f.step === 3 && f.lokasi.on) ufMapInit();
}
function ufKat() { const f = UI.uf, el = $('#uf-kat'); if (!el) return; const ks = Array.from(new Set(S.soal.filter(s => s.mapelId === f.mapelId && s.kategori).map(s => s.kategori))).sort(); el.innerHTML = '<option value="">Semua kategori</option>' + ks.map(k => '<option' + (k === f.kat ? ' selected' : '') + '>' + esc(k) + '</option>').join(''); }
function ufJurField(f) {
  if (!S.jurusan.length) return '';
  const al = jurAllowed(f.mapelId), restricted = can('guru') && ((S.guruJur || {})[f.mapelId] || []).length;
  f.jurusan = (f.jurusan || []).filter(x => al.indexOf(x) >= 0);
  return '<div class="field mt16"><label class="label">Jurusan Tujuan <span class="muted" style="font-weight:500">(opsional)</span></label><div class="chips" id="uf-jur">' + al.map(j => '<label class="chip ' + (f.jurusan.indexOf(j) >= 0 ? 'on' : '') + '"><input type="checkbox" class="sr" data-ch="ufJur" value="' + esc(j) + '"' + (f.jurusan.indexOf(j) >= 0 ? ' checked' : '') + '>' + esc(j) + '</label>').join('') + '</div><div class="hint">' + (restricted ? 'Kosongkan = semua jurusan yang Anda ajar. ' : 'Kosongkan = semua jurusan. ') + 'Siswa baru melihat ujian ini bila kelas <b>dan</b> jurusannya termasuk yang dipilih.</div></div>';
}
CHG.ufJur = el => { const f = UI.uf, v = el.value; f.jurusan = el.checked ? f.jurusan.concat(v) : f.jurusan.filter(x => x !== v); el.parentElement.classList.toggle('on', el.checked); };
function ufFkOpts() { const f = UI.uf, el = $('#uf-fk'); if (!el) return; const ks = kelasAllowed(f.mapelId); if (f.fk && ks.indexOf(f.fk) < 0) f.fk = ''; el.innerHTML = '<option value="">Semua kelas</option>' + ks.map(k => '<option' + (k === f.fk ? ' selected' : '') + '>' + esc(k) + '</option>').join(''); }
function ufFiltered() { const f = UI.uf, q = f.q.toLowerCase(); return S.soal.filter(s => s.mapelId === f.mapelId && (!f.fk || csv(s.kelas).indexOf(f.fk) >= 0) && (!f.fj || s.jenis === f.fj) && (!f.kelas.length || !csv(s.kelas).length || csv(s.kelas).some(k => f.kelas.indexOf(k) >= 0) || f.soalIds.indexOf(s.id) >= 0) && (!f.kat || s.kategori === f.kat) && (!q || (plainText(s.teks) + ' ' + s.kategori).toLowerCase().indexOf(q) >= 0)); }
function ufSoalList() {
  const f = UI.uf, host = $('#uf-soal'); if (!host) return;
  const rows = ufFiltered(), sel = new Set(f.soalIds), per = 20, pages = Math.max(1, Math.ceil(rows.length / per)); f.page = clamp(f.page, 1, pages);
  const sl = rows.slice((f.page - 1) * per, f.page * per);
  $('#uf-cnt').textContent = f.soalIds.length + ' soal dipilih'; $('#uf-bobot').textContent = 'Bobot ' + fNum(sum(f.soalIds.map(i => (soalById(i) || {}).bobot))) + ' poin';
  host.innerHTML = rows.length ? '<div class="tbl-wrap"><table class="tbl" style="min-width:560px"><thead><tr><th class="w-chk"></th><th>Soal</th><th>Jenis</th><th>Kategori</th><th>Bobot</th></tr></thead><tbody>' + sl.map(s => '<tr class="' + (sel.has(s.id) ? 'sel' : '') + '" style="cursor:pointer" data-a="ufTog" data-id="' + s.id + '"><td class="w-chk"><input type="checkbox" class="cb" tabindex="-1" aria-label="Pilih soal"' + (sel.has(s.id) ? ' checked' : '') + '></td><td><div class="rich" style="display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;max-width:560px">' + rich(flatTeks(s.teks)) + '</div></td><td>' + (s.jenis === 'PG' ? 'Pilihan Ganda' : 'Esai') + '</td><td>' + (s.kategori ? '<span class="tag">' + esc(s.kategori) + '</span>' : '–') + '</td><td>' + s.bobot + '</td></tr>').join('') + '</tbody></table></div><div class="tbl-foot"><span>' + rows.length + ' soal tersedia</span><div class="pager">' + pagerHtml('uf', f.page, pages) + '</div></div>'
    : emptyState({ icon: 'book', title: 'Tidak ada soal untuk mapel ini', msg: 'Tambahkan soal di Bank Soal terlebih dahulu.', btn: { t: 'Ke Bank Soal', a: 'ufToBank' } });
  upgradeMath(host);
}
ACT.tblPg = (orig => el => { if (el.dataset.t === 'uf') { UI.uf.page = +el.dataset.p; ufSoalList(); } else orig(el); })(ACT.tblPg);
INP.ufF = el => { const f = UI.uf; let v = el.value; if (el.dataset.f === 'durasi' || el.dataset.f === 'batasPelanggaran') v = v === '' ? '' : Number(v); f[el.dataset.f] = v; };
CHG.ufF = el => {
  const f = UI.uf, k = el.dataset.f; f[k] = el.type === 'checkbox' ? el.checked : (k === 'durasi' || k === 'batasPelanggaran' ? Number(el.value) : el.value);
  if (k === 'mapelId') { f.soalIds = []; f.kat = ''; f.page = 1; const al = kelasAllowed(f.mapelId); f.kelas = f.kelas.filter(x => al.indexOf(x) >= 0); const aj = jurAllowed(f.mapelId); f.jurusan = (f.jurusan || []).filter(x => aj.indexOf(x) >= 0); ufPaint(); }
  if (k === 'mulai' && fromLocalInput(f.mulai)) { const m = new Date(f.mulai).getTime(), s = new Date(f.selesai).getTime(); if (!(s > m)) { f.selesai = toLocalInput(new Date(m + 2 * 3600000).toISOString()); ufPaint(); } }
};
/* ---------- Pemilih tanggal & jam (pengganti datetime-local; ada tombol Pilih/Batal di semua browser) ---------- */
const BLN_L = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];
const HARI_L = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];
const dtParse = v => { const m = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})/.exec(String(v || '')); return m ? { y: +m[1], mo: +m[2] - 1, d: +m[3], h: +m[4], mi: +m[5] } : null; };
const dtStr = o => o.y + '-' + p2(o.mo + 1) + '-' + p2(o.d) + 'T' + p2(o.h) + ':' + p2(o.mi);
const dtLabel = v => { const o = dtParse(v); if (!o) return 'Pilih tanggal & jam'; const d = new Date(o.y, o.mo, o.d); return HARI_L[d.getDay()] + ', ' + o.d + ' ' + BLN_L[o.mo] + ' ' + o.y + ' · ' + p2(o.h) + '.' + p2(o.mi); };
/** Tombol yang tampil seperti input; nilai disimpan di UI.uf[f] dengan format yyyy-MM-ddTHH:mm. */
const dtField = (name, f, label) => '<button type="button" class="input dt-btn" name="' + name + '" data-a="dtOpen" data-f="' + name + '" data-l="' + esc(label) + '" aria-haspopup="dialog">' + ic('calendar', 's16') + '<span class="grow truncate">' + esc(dtLabel(f[name])) + '</span>' + ic('down', 's16') + '</button>';
const DTP = { f: '', sel: null, vy: 0, vm: 0, h: null };
function dtpCal() {
  const first = new Date(DTP.vy, DTP.vm, 1), start = first.getDay(), days = new Date(DTP.vy, DTP.vm + 1, 0).getDate();
  const t = new Date(), s = DTP.sel; let cells = '';
  for (let i = 0; i < start; i++) cells += '<span></span>';
  for (let d = 1; d <= days; d++) {
    const isSel = s && s.y === DTP.vy && s.mo === DTP.vm && s.d === d, isT = t.getFullYear() === DTP.vy && t.getMonth() === DTP.vm && t.getDate() === d, wd = (start + d - 1) % 7;
    cells += '<button type="button" class="dtp-d' + (isSel ? ' on' : '') + (isT ? ' today' : '') + (wd === 0 ? ' sun' : '') + '" data-a="dtpDay" data-d="' + d + '">' + d + '</button>';
  }
  return cells;
}
function dtpPaint() {
  const b = DTP.h && DTP.h.body; if (!b) return;
  $('#dtp-title', b).textContent = BLN_L[DTP.vm] + ' ' + DTP.vy;
  $('#dtp-grid', b).innerHTML = dtpCal();
  $('#dtp-h', b).value = p2(DTP.sel.h); $('#dtp-m', b).value = p2(DTP.sel.mi);
  $('#dtp-prev', b).textContent = dtLabel(dtStr(DTP.sel));
}
ACT.dtOpen = el => {
  const f = UI.uf; if (!f) return;
  const k = el.dataset.f, cur = dtParse(f[k]) || dtParse(toLocalInput(new Date().toISOString()));
  DTP.f = k; DTP.sel = Object.assign({}, cur); DTP.vy = cur.y; DTP.vm = cur.mo;
  const opt = (n, step) => Array.from({ length: Math.ceil(n / step) }, (_, i) => '<option>' + p2(i * step) + '</option>').join('');
  DTP.h = openModal({
    size: 'sm', icon: 'calendar', title: el.dataset.l || 'Pilih tanggal & jam', sub: 'Pilih tanggal, atur jam, lalu tekan Pilih.', focus: false,
    body: '<div class="dtp"><div class="row between dtp-nav"><button type="button" class="btn-ic sm" data-a="dtpMon" data-d="-1" aria-label="Bulan sebelumnya">' + ic('arrowl', 's16') + '</button><b id="dtp-title"></b><button type="button" class="btn-ic sm" data-a="dtpMon" data-d="1" aria-label="Bulan berikutnya">' + ic('arrowr', 's16') + '</button></div>' +
      '<div class="dtp-wk">' + ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'].map((d, i) => '<span' + (i === 0 ? ' class="sun"' : '') + '>' + d + '</span>').join('') + '</div><div class="dtp-grid" id="dtp-grid"></div>' +
      '<div class="dtp-time"><span class="label" style="margin:0">' + ic('timer', 's16') + 'Jam</span><select class="select" id="dtp-h" data-ch="dtpT" data-k="h" aria-label="Jam">' + opt(24, 1) + '</select><b>:</b><select class="select" id="dtp-m" data-ch="dtpT" data-k="mi" aria-label="Menit">' + opt(60, 1) + '</select><button type="button" class="btn btn-soft btn-sm" data-a="dtpNow">Sekarang</button></div>' +
      '<div class="dtp-sum">' + ic('checkc', 's16') + '<span id="dtp-prev"></span></div></div>',
    foot: '<button class="btn btn-outline" data-a="mClose">Batal</button><button class="btn btn-primary" data-a="dtpOk">' + ic('check', 's16') + 'Pilih</button>'
  });
  dtpPaint();
};
ACT.dtpMon = el => { DTP.vm += +el.dataset.d; if (DTP.vm < 0) { DTP.vm = 11; DTP.vy--; } if (DTP.vm > 11) { DTP.vm = 0; DTP.vy++; } dtpPaint(); };
ACT.dtpDay = el => { DTP.sel.y = DTP.vy; DTP.sel.mo = DTP.vm; DTP.sel.d = +el.dataset.d; dtpPaint(); };
ACT.dtpNow = () => { const o = dtParse(toLocalInput(new Date().toISOString())); DTP.sel = o; DTP.vy = o.y; DTP.vm = o.mo; dtpPaint(); };
CHG.dtpT = el => { DTP.sel[el.dataset.k] = +el.value; dtpPaint(); };
ACT.dtpOk = () => {
  const f = UI.uf, k = DTP.f; if (!f || !k) return;
  const v = dtStr(DTP.sel);
  DTP.h && DTP.h.close(); DTP.h = null;
  CHG.ufF({ dataset: { f: k }, value: v, type: 'text' });   // termasuk penyesuaian otomatis waktu selesai
  ufPaint();
  setErr($('#uf-body'), k, '');
};
CHG.ufKelas = el => { const f = UI.uf, v = el.value; f.kelas = el.checked ? f.kelas.concat(v) : f.kelas.filter(x => x !== v); el.parentElement.classList.toggle('on', el.checked); };
INP.ufQ = debounce(el => { UI.uf.q = el.value; UI.uf.page = 1; ufSoalList(); }, 150);
CHG.ufFk = el => { UI.uf.fk = el.value; UI.uf.page = 1; ufSoalList(); };
CHG.ufFj = el => { UI.uf.fj = el.value; UI.uf.page = 1; ufSoalList(); };
CHG.ufKat = el => { UI.uf.kat = el.value; UI.uf.page = 1; ufSoalList(); };
ACT.ufTog = el => { const f = UI.uf, id = el.dataset.id, i = f.soalIds.indexOf(id); if (i >= 0) f.soalIds.splice(i, 1); else f.soalIds.push(id); ufSoalList(); };
ACT.ufAll = () => { const f = UI.uf; ufFiltered().forEach(s => { if (f.soalIds.indexOf(s.id) < 0) f.soalIds.push(s.id); }); ufSoalList(); };
ACT.ufNone = () => { UI.uf.soalIds = []; ufSoalList(); };
ACT.ufToBank = () => go('soal');
ACT.ufCancel = () => { delete UI.uf; goBack('ujian'); };
ACT.ufPrev = () => { UI.uf.step = Math.max(1, UI.uf.step - 1); ufPaint(); window.scrollTo(0, 0); };
function ufValidate(step, strict) {
  const f = UI.uf, err = [];
  if (step === 1 || strict) {
    if (!f.nama.trim()) err.push(['nama', 'Nama ujian wajib diisi.']);
    if (!f.mapelId) err.push(['mapelId', 'Pilih mata pelajaran.']);
    if (!f.kelas.length) err.push(['kelas', 'Pilih minimal satu kelas.']);
    const m = new Date(f.mulai).getTime(), s = new Date(f.selesai).getTime();
    if (isNaN(m)) err.push(['mulai', 'Waktu mulai tidak valid.']); if (isNaN(s)) err.push(['selesai', 'Waktu selesai tidak valid.']);
    if (!isNaN(m) && !isNaN(s) && s <= m) err.push(['selesai', 'Waktu selesai harus setelah waktu mulai.']);
    if (!(f.durasi >= 1 && f.durasi <= 600)) err.push(['durasi', 'Durasi harus 1–600 menit.']);
  }
  if (step === 3 || strict) { if (!(f.batasPelanggaran >= 0 && f.batasPelanggaran <= 20)) err.push(['batasPelanggaran', 'Batas harus 0–20.']); if (f.lokasi && f.lokasi.on) { const L = f.lokasi; if (!(isFinite(parseFloat(L.lat)) && Math.abs(L.lat) <= 90 && isFinite(parseFloat(L.lng)) && Math.abs(L.lng) <= 180)) err.push(['lokasi', 'Tentukan titik lokasi ujian (gunakan tombol lokasi saya atau isi koordinat).']); if (!(Number(L.r) >= 20 && Number(L.r) <= 5000)) err.push(['lokasi', 'Radius harus 20–5000 meter.']); } }
  return err;
}
ACT.ufNext = () => {
  const err = ufValidate(UI.uf.step);
  if (err.length) { const b = $('#uf-body'); err.forEach(e => e[0] === 'kelas' || e[0] === 'lokasi' ? toast('warn', 'Lengkapi data', e[1]) : setErr(b, e[0], e[1])); const first = err.find(e => e[0] !== 'kelas' && e[0] !== 'lokasi'); if (first) { const el = $('[name="' + first[0] + '"]', b); el && el.focus(); } return; }
  UI.uf.step = Math.min(4, UI.uf.step + 1); ufPaint(); window.scrollTo(0, 0);
};
ACT.ufGo = el => { const s = +el.dataset.s; if (s < UI.uf.step) { UI.uf.step = s; ufPaint(); } else if (s === UI.uf.step + 1) ACT.ufNext(); };
ACT.ufSave = el => {
  const f = UI.uf, status = el.dataset.st, err = ufValidate(0, true);
  if (err.length) { UI.uf.step = err.every(e => e[0] === 'lokasi') ? 3 : 1; ufPaint(); err.forEach(e => e[0] === 'kelas' || e[0] === 'lokasi' ? toast('warn', 'Lengkapi data', e[1]) : setErr($('#uf-body'), e[0], e[1])); return; }
  if (status === 'aktif' && !f.soalIds.length) { toast('warn', 'Belum ada soal', 'Pilih minimal satu soal sebelum menerbitkan.'); f.step = 2; ufPaint(); return; }
  const rec = { id: f.id || uid(), nama: f.nama.trim(), mapelId: f.mapelId, kelas: f.kelas.slice(), jurusan: (f.jurusan || []).slice(), mulai: fromLocalInput(f.mulai), selesai: fromLocalInput(f.selesai), durasi: Math.round(f.durasi), soalIds: f.soalIds.slice(), acakSoal: !!f.acakSoal, acakOpsi: !!f.acakOpsi, batasPelanggaran: Math.round(f.batasPelanggaran), tampilNilai: !!f.tampilNilai, lokasi: f.lokasi && f.lokasi.on ? { on: true, lat: Number(f.lokasi.lat), lng: Number(f.lokasi.lng), r: Math.round(Number(f.lokasi.r)), nama: String(f.lokasi.nama || '').trim() } : { on: false }, status: status };
  const draft = JSON.parse(JSON.stringify(f));
  const isNew = !f.id; delete UI.uf;
  saveEntity('ujian', rec, {
    shape: (r, prev) => Object.assign({}, prev || { token: '', createdBy: S.user.id, createdAt: new Date().toISOString() }, r, { kelas: r.kelas.join(','), soalIds: r.soalIds.join(','), lokasi: r.lokasi && r.lokasi.on ? r.lokasi : null }),
    rollback: () => { UI.uf = draft; go('ujian-form', { id: draft.id }, { noHist: true }); }
  }).then(s => ok(isNew ? 'Ujian dibuat' : 'Ujian disimpan', status === 'aktif' ? 'Token ujian: ' + s.token : 'Tersimpan sebagai draft.')).catch(() => { });
  go('ujian', {}, { noHist: true }); hist.length = 0;
  ok(status === 'aktif' ? 'Menerbitkan ujian…' : 'Menyimpan draft…');
};

/* ---------- Monitor ---------- */
let monTimer = null, monClock = null;
const MON_ST = { belum: ['Belum mulai', ''], berlangsung: ['Mengerjakan', 'p-info'], terkunci: ['Terkunci', 'p-err'], selesai: ['Selesai', 'p-ok'] };
ROUTES.monitor = {
  nav: 'ujian', noSoft: true,
  render(p) {
    const u = ujianById(p.id);
    if (!u) return emptyState({ icon: 'clipboard', title: 'Ujian tidak ditemukan', msg: 'Ujian mungkin sudah dihapus.', btn: { t: 'Kembali', a: 'ufCancel' } });
    UI.mon = UI.mon && UI.mon.id === p.id ? UI.mon : { id: p.id, q: '', kelas: '', st: '', data: null, at: 0 };
    const A = can('admin', 'guru');
    return '<div class="mon-head"><div class="grow"><div class="crumb"><a href="javascript:void(0)" data-a="nav" data-r="ujian">Ujian</a>' + ic('right', 's14') + '<span>Pemantauan</span></div><div class="row g12 wrap"><span id="mon-state">' + statePill(ujianState(u)) + '</span><span class="muted small">' + esc(mapelName(u.mapelId)) + '</span></div><h1 class="mt8">' + esc(u.nama) + '</h1>' +
      '<div class="row g8 wrap mt12"><span class="tag gray">' + ic('users', 's14') + 'Kelas: ' + esc(csv(u.kelas).join(', ')) + '</span><span class="tag gray">' + ic('clock', 's14') + 'Durasi: ' + u.durasi + ' menit</span><span class="tag gray">' + ic('checks', 's14') + csv(u.soalIds).length + ' soal</span>' +
      (can('kepsek') ? '' : '<span class="token-box row g8" style="font-size:15px;letter-spacing:.14em">TOKEN: <b id="mon-token">' + esc(u.token) + '</b><button class="btn-ic sm" data-a="copyToken" data-t="' + esc(u.token) + '" id="mon-copy" aria-label="Salin token">' + ic('copy', 's14') + '</button>' + (A ? '<button class="btn-ic sm" data-a="regenToken" data-id="' + u.id + '" aria-label="Buat token baru" title="Buat token baru">' + ic('refresh', 's14') + '</button>' : '') + (A ? '<button class="btn-ic sm" data-a="prevUjian" data-id="' + u.id + '" aria-label="Pratinjau soal" title="Pratinjau soal (tampilan layar siswa)">' + ic('eye', 's14') + '</button>' : '') + '</span>') + '</div></div>' +
      '<div class="col" style="align-items:flex-end;gap:10px"><div class="countdown">' + ic('timer', 's24') + '<div><div class="xs muted" id="cd-l">Sisa waktu ujian</div><b id="cd-v">--:--:--</b></div></div><div class="row g8"><span class="small muted row g8" id="mon-sync"><i class="dot" style="color:var(--ok)"></i>Menyambungkan…</span><button class="btn-ic sm" data-a="monRefresh" aria-label="Segarkan">' + ic('refresh', 's14') + '</button>' +
      (A ? '<button class="btn btn-outline btn-sm" data-a="expSoal" data-id="' + u.id + '">' + ic('download', 's16') + 'Unduh Soal</button>' : '') + (A ? '<button class="btn btn-outline btn-sm" data-a="editUjian" data-id="' + u.id + '">' + ic('pencil', 's16') + 'Ubah</button>' + (u.status === 'aktif' ? '<button class="btn btn-danger btn-sm" data-a="tutupUjian" data-id="' + u.id + '">' + ic('ban', 's16') + 'Tutup Ujian</button>' : '') : '') + '</div></div></div>' +
      '<div class="grid g4" id="mon-stats"></div>' +
      '<div class="grid g-7030 mt24"><div><div class="filters"><div class="input-ic grow">' + ic('search') + '<input class="input" data-in="monF" data-f="q" placeholder="Cari NIS atau nama siswa…" aria-label="Cari siswa"></div><select class="select" style="width:auto" data-ch="monF" data-f="kelas" aria-label="Filter kelas">' + '<option value="">Semua Kelas</option>' + csv(u.kelas).map(k => '<option>' + esc(k) + '</option>').join('') + '</select><select class="select" style="width:auto" data-ch="monF" data-f="st" aria-label="Filter status"><option value="">Semua Status</option>' + Object.keys(MON_ST).map(k => '<option value="' + k + '">' + MON_ST[k][0] + '</option>').join('') + '</select></div><div id="tbl-mon"></div></div>' +
      '<div class="card card-p" style="align-self:start"><div class="row between"><div class="row g8"><i class="dot" style="color:var(--err)"></i><h3>Log Pelanggaran</h3></div><span class="pill p-pri">Real-time</span></div><div class="callout mt12" style="padding:10px 12px">' + ic('shield') + '<div class="small"><b>Browser lockdown: AKTIF</b>Batas: ' + (u.batasPelanggaran > 0 ? u.batasPelanggaran + '×' : 'hanya dicatat') + '</div></div><div class="mt12" id="mon-log"></div></div></div>';
  },
  mount(p) {
    if (!UI.mon || !ujianById(p.id)) return;
    const A = can('admin', 'guru');
    regTable('mon', {
      per: 10, id: r => r.siswaId, key: 'm', rows: monRows, empty: { icon: 'users', title: UI.mon.data ? 'Tidak ada siswa' : 'Memuat data peserta…', msg: UI.mon.data ? 'Belum ada siswa pada kelas tujuan atau filter tidak cocok.' : '' },
      cols: [
        { h: 'Siswa', c: r => '<div class="person">' + avatar(r.nama) + '<div><b>' + esc(r.nama) + '</b><span class="muted xs">NIS: ' + esc(r.nis) + '</span></div></div>' },
        { h: 'Kelas', c: r => esc(r.kelas) },
        { h: 'Mulai', c: r => r.mulai ? '<span class="tnum">' + fTime(r.mulai) + '</span>' : '<span class="muted">–</span>' },
        { h: 'Progres', c: r => { const pc = r.total ? Math.round(r.answered / r.total * 100) : 0; return '<div style="min-width:130px"><div class="row between xs"><span class="tnum">' + r.answered + '/' + r.total + ' soal</span><b style="color:var(--pri-t)">' + pc + '%</b></div><div class="progress mt8 ' + (r.status === 'selesai' ? 'ok' : '') + '"><i style="width:' + pc + '%"></i></div></div>'; } },
        { h: 'Pelanggaran', c: r => { const b = UI.mon.data ? UI.mon.data.ujian.batas : 0; const cls = r.status === 'terkunci' ? 'p-err' : r.pelanggaran >= 2 ? 'p-peach' : r.pelanggaran ? 'p-warn' : 'p-ok'; return '<span class="pill ' + cls + '">' + (r.status === 'terkunci' ? ic('lock', 's14') : r.pelanggaran ? ic('warn', 's14') : ic('checkc', 's14')) + r.pelanggaran + (b ? '/' + b : '×') + '</span>'; } },
        { h: 'Status', c: r => { const s = MON_ST[r.status] || ['', '']; return '<span class="pill ' + s[1] + '">' + s[0] + '</span>' + (r.status === 'selesai' && r.skor !== null && A ? '<div class="xs muted" style="margin-top:4px">Nilai ' + fScore(r.skor) + '</div>' : ''); } },
        { h: '<div class="ta-r">Aksi</div>', c: r => !A ? '' : '<div class="act">' + (r.status === 'terkunci' ? '<button class="btn btn-soft btn-sm" data-a="monAksi" data-aksi="buka" data-sid="' + r.siswaId + '">' + ic('unlock', 's14') + 'Buka</button>' : '') + (r.status === 'berlangsung' || r.status === 'terkunci' ? '<button class="btn-ic sm" data-a="monAksi" data-aksi="tambahWaktu" data-sid="' + r.siswaId + '" title="Tambah waktu 10 menit" aria-label="Tambah 10 menit">' + ic('clock', 's16') + '</button><button class="btn-ic sm" data-a="monAksi" data-aksi="akhiri" data-sid="' + r.siswaId + '" title="Akhiri & kumpulkan" aria-label="Akhiri">' + ic('check', 's16') + '</button>' : '') + (r.status !== 'belum' ? '<button class="btn-ic sm danger" data-a="monAksi" data-aksi="reset" data-sid="' + r.siswaId + '" title="Reset peserta (izinkan ulang)" aria-label="Reset">' + ic('undo', 's16') + '</button>' : '') + '</div>' }
      ]
    });
    drawTable('mon'); paintMon();
    clearInterval(monTimer); clearInterval(monClock);
    pollMon(true); monTimer = setInterval(() => { if (!document.hidden) pollMon(); }, 4000);
    monClock = setInterval(tickMon, 1000); tickMon();
  },
  leave() { clearInterval(monTimer); clearInterval(monClock); }
};
function monRows() {
  const m = UI.mon, d = m && m.data; if (!d) return [];
  const q = m.q.toLowerCase(); const ord = { terkunci: 0, berlangsung: 1, belum: 2, selesai: 3 };
  return d.rows.filter(r => (!q || (r.nama + ' ' + r.nis).toLowerCase().indexOf(q) >= 0) && (!m.kelas || r.kelas === m.kelas) && (!m.st || r.status === m.st)).sort((a, b) => ord[a.status] - ord[b.status] || a.nama.localeCompare(b.nama));
}
function paintMon() {
  const m = UI.mon, d = m.data; if (!$('#mon-stats')) return;
  const rows = d ? d.rows : [], tot = rows.length || 1, c = s => rows.filter(r => r.status === s).length;
  const pc = n => Math.round(n / tot * 100);
  $('#mon-stats').innerHTML = statCard('lav', 'Belum Mulai', d ? c('belum') + '<small>siswa</small>' : '–', pc(c('belum')) + '% dari total ' + rows.length + ' peserta', 'hourglass', '<div class="progress mt8"><i style="width:' + pc(c('belum')) + '%"></i></div>') +
    statCard('peach', 'Sedang Mengerjakan', d ? c('berlangsung') + '<small>siswa</small>' : '–', pc(c('berlangsung')) + '% aktif mengerjakan online', 'activity', '<div class="progress warn mt8"><i style="width:' + pc(c('berlangsung')) + '%"></i></div>') +
    statCard('mint', 'Sudah Selesai', d ? c('selesai') + '<small>siswa</small>' : '–', pc(c('selesai')) + '% telah submit final', 'checkc', '<div class="progress ok mt8"><i style="width:' + pc(c('selesai')) + '%"></i></div>') +
    statCard('rose', 'Terkunci / Melanggar', d ? c('terkunci') + '<small>siswa</small>' : '–', c('terkunci') ? 'Perlu tindakan pengawas segera' : 'Tidak ada yang terkunci', 'shieldx', '<div class="progress err mt8"><i style="width:' + pc(c('terkunci')) + '%"></i></div>');
  const lg = d ? d.logs : [];
  $('#mon-log').innerHTML = lg.length ? lg.slice(0, 12).map(l => '<div class="log-card ' + (/kunci/i.test(l.jenis) ? 'err' : '') + '"><div class="row between"><span class="tm tnum">' + (D(l.waktu) ? p2(D(l.waktu).getHours()) + ':' + p2(D(l.waktu).getMinutes()) + ':' + p2(D(l.waktu).getSeconds()) : '') + '</span><span class="pill" style="background:var(--surface);color:var(--peach-t)">' + esc(l.jenis) + '</span></div><b style="display:block;margin-top:4px">' + esc(l.siswa) + ' <span class="muted xs">(' + esc(l.kelas) + ')</span></b><div class="small muted">' + esc(l.detail) + '</div></div>').join('') : '<div class="muted small ta-c" style="padding:18px 6px">' + (d ? 'Belum ada pelanggaran tercatat. 🎉'.replace(' 🎉', '') : 'Memuat…') + '</div>';
  drawTable('mon', true);
  const u = d ? d.ujian : ujianById(m.id); if (u) { const st = $('#mon-state'); st && (st.innerHTML = statePill(ujianState(Object.assign({}, ujianById(m.id) || {}, u)))); }
}
let monSeq = 0, monBusy = false;
async function pollMon(force) {
  const m = UI.mon; if (!m || cur.name !== 'monitor') return;
  if (monBusy && !force) return; // jangan menumpuk permintaan bila server lambat
  const seq = ++monSeq; monBusy = true;
  try {
    const d = await call('apiMonitor', m.id);
    if (seq !== monSeq || cur.name !== 'monitor' || UI.mon.id !== d.ujian.id) return; // abaikan respons usang
    const nw = Date.now();
    d.rows.forEach(r => { const p = MONP[r.siswaId]; if (!p) return; if (p.busy) { /* aksi berjalan: pertahankan tampilan lokal */ const old = m.data && m.data.rows.find(x => x.siswaId === r.siswaId); if (old) Object.assign(r, old); } else if (p.until < nw || r.status === p.st) delete MONP[r.siswaId]; else if (p.st) r.status = p.st; });
    syncClock(d.serverNow); m.data = d; m.at = nw;
    const u = ujianById(m.id); if (u) { Object.assign(u, { status: d.ujian.status, token: d.ujian.token || u.token, mulai: d.ujian.mulai, selesai: d.ujian.selesai, durasi: d.ujian.durasi }); const t = $('#mon-token'); if (t) { t.textContent = u.token; $('#mon-copy').dataset.t = u.token; } }
    TBL.mon.empty = { icon: 'users', title: 'Tidak ada siswa', msg: 'Belum ada siswa pada kelas tujuan atau filter tidak cocok.' };
    paintMon(); const sy = $('#mon-sync'); if (sy) sy.innerHTML = '<i class="dot" style="color:var(--ok)"></i>Tersinkronisasi ' + fTime(new Date());
  } catch (e) { const sy = $('#mon-sync'); if (sy) sy.innerHTML = '<i class="dot" style="color:var(--err)"></i>Terputus — mencoba lagi'; }
  finally { if (seq === monSeq) monBusy = false; }
}
function tickMon() {
  const u = UI.mon && ujianById(UI.mon.id); if (!u || !$('#cd-v')) return;
  const n = now(), a = new Date(u.mulai).getTime(), b = new Date(u.selesai).getTime();
  const st = ujianState(u);
  if (st === 'draft' || st === 'ditutup') { $('#cd-l').textContent = st === 'draft' ? 'Status' : 'Status'; $('#cd-v').textContent = st === 'draft' ? 'DRAFT' : 'DITUTUP'; }
  else if (n < a) { $('#cd-l').textContent = 'Dimulai dalam'; $('#cd-v').textContent = fClock((a - n) / 1000); }
  else if (n < b) { $('#cd-l').textContent = 'Jendela mulai tersisa'; $('#cd-v').textContent = fClock((b - n) / 1000); }
  else { $('#cd-l').textContent = 'Status'; $('#cd-v').textContent = 'BERAKHIR'; }
}
INP.monF = debounce(el => { UI.mon[el.dataset.f] = el.value; TBL.mon.key = JSON.stringify([UI.mon.q, UI.mon.kelas, UI.mon.st]); drawTable('mon'); }, 120);
CHG.monF = el => { UI.mon[el.dataset.f] = el.value; TBL.mon.key = JSON.stringify([UI.mon.q, UI.mon.kelas, UI.mon.st]); drawTable('mon'); };
ACT.monRefresh = () => pollMon(true);
/* ---------- Monitoring Live: cuplikan layar ujian siswa (tidak disimpan) ---------- */
const H2C = { state: 0 };
function loadH2C() {
  if (H2C.state || window.html2canvas) { H2C.state = window.html2canvas ? 2 : H2C.state; return; }
  H2C.state = 1;
  const sc = document.createElement('script'); sc.src = 'https://cdnjs.cloudflare.com/ajax/libs/html2canvas/1.4.1/html2canvas.min.js'; sc.async = true;
  sc.onload = () => { H2C.state = 2; }; sc.onerror = () => { H2C.state = 3; };
  document.head.appendChild(sc);
}
let snapBusy = false;
async function snapTick() {
  if (!E || E.locked || document.hidden || snapBusy || !window.html2canvas) return;
  snapBusy = true;
  try {
    const w = window.innerWidth, h = window.innerHeight, sc = Math.min(1, 380 / w);
    const cv = await html2canvas(document.body, { x: window.scrollX, y: window.scrollY, width: w, height: h, windowWidth: w, windowHeight: h, scale: sc, useCORS: true, logging: false, backgroundColor: '#0f1222', imageTimeout: 2500, ignoreElements: el => el.id === 'x-lock' });
    let q = .5, d = cv.toDataURL('image/jpeg', q);
    while (d.length > 90000 && q > .2) { q -= .1; d = cv.toDataURL('image/jpeg', q); }
    if (d.length <= 90000 && E) await call('apiSnap', E.id, d);
  } catch (e) { /* diam: percobaan berikutnya */ }
  finally { snapBusy = false; }
}
function startSnap() {
  loadH2C();
  if (!E) return;
  E.t.snap = setInterval(snapTick, 8000);
  setTimeout(snapTick, 3500);
  if (!sess.get('snapInfo')) { sess.set('snapInfo', 1); toast('info', 'Pemantauan aktif', 'Cuplikan tampilan ujian dikirim ke guru selama ujian berlangsung dan tidak disimpan.'); }
}
const LV = { id: '', rows: {}, known: {}, imgs: {}, q: '', timer: 0, tick: 0, off: 0 };
ROUTES.live = {
  nav: 'live', noSoft: true,
  render(p) {
    const list = S.ujian.filter(u => ujianState(u) === 'berlangsung');
    if (p && p.id) LV.id = p.id; else if (!list.find(u => u.id === LV.id)) LV.id = list[0] ? list[0].id : '';
    const sel = list.length ? '<select class="select" data-ch="lvUjian" style="min-width:240px">' + list.map(u => '<option value="' + u.id + '"' + (u.id === LV.id ? ' selected' : '') + '>' + esc(u.nama) + '</option>').join('') + '</select>' : '';
    return pageHead('Monitoring Live', 'Cuplikan tampilan layar ujian setiap siswa, diperbarui otomatis.', sel + '<span class="small muted" id="lv-sync"></span>') +
      '<div class="callout" style="margin-bottom:14px">' + ic('shield') + '<div class="small">Cuplikan hanya tampil sementara dan <b>tidak disimpan</b>. Cuplikan berhenti ketika siswa meninggalkan halaman ujian, sehingga tanda waktu yang lama berarti siswa tidak berada di halaman ujian.</div></div>' +
      (list.length ? '<div class="row g8 wrap" style="margin-bottom:14px"><input class="input" data-in="lvQ" placeholder="Cari nama siswa…" value="' + esc(LV.q) + '" style="max-width:280px"></div><div class="lv-grid" id="lv-grid"><div class="muted">Memuat…</div></div>' : emptyState({ icon: 'clipboard', title: 'Tidak ada ujian berlangsung', msg: 'Monitoring Live tersedia saat ada ujian yang sedang berlangsung.' }));
  },
  mount() { if (!LV.id) return; clearInterval(LV.timer); clearInterval(LV.tick); LV.rows = {}; LV.known = {}; LV.imgs = {}; lvPoll(); LV.timer = setInterval(() => { if (!document.hidden) lvPoll(); }, 5000); LV.tick = setInterval(lvPaint, 1000); },
  leave() { clearInterval(LV.timer); clearInterval(LV.tick); }
};
let lvBusy = false;
async function lvPoll() {
  if (lvBusy || cur.name !== 'live' || !LV.id) return; lvBusy = true; const id = LV.id;
  try {
    const d = await call('apiLive', id, LV.known);
    if (id !== LV.id || cur.name !== 'live') return;
    LV.off = d.serverNow - Date.now(); LV.rows = {};
    d.rows.forEach(r => { LV.rows[r.siswaId] = r; if (r.img) { LV.imgs[r.siswaId] = r.img; LV.known[r.siswaId] = r.t; } });
    lvPaint(); const sy = $('#lv-sync'); if (sy) sy.textContent = 'Diperbarui ' + fTime(new Date());
  } catch (e) { const sy = $('#lv-sync'); if (sy) sy.textContent = 'Terputus — mencoba lagi'; }
  finally { lvBusy = false; }
}
function lvPaint() {
  const g = $('#lv-grid'); if (!g) return;
  const now = Date.now() + LV.off, q = LV.q.toLowerCase();
  const rows = Object.values(LV.rows).filter(r => !q || r.nama.toLowerCase().indexOf(q) >= 0).sort((a, b) => a.kelas.localeCompare(b.kelas) || a.nama.localeCompare(b.nama));
  if (!rows.length) { g.innerHTML = '<div class="muted">Belum ada siswa yang sedang mengerjakan.</div>'; return; }
  g.innerHTML = rows.map(r => {
    const age = r.t ? Math.max(0, Math.round((now - r.t) / 1000)) : -1, stale = age < 0 || age > 40, img = LV.imgs[r.siswaId];
    return '<div class="lv-tile' + (r.status === 'terkunci' ? ' lock' : '') + '" data-a="lvZoom" data-sid="' + r.siswaId + '"><div class="lv-shot">' + (img ? '<img src="' + img + '" alt="Layar ' + esc(r.nama) + '">' : '<span class="muted small">Belum ada cuplikan</span>') + '</div><div class="lv-meta"><div class="grow"><b class="small">' + esc(r.nama) + '</b><div class="xs muted">' + esc(r.kelas) + ' · ' + (r.pelanggaran || 0) + ' pelanggaran</div></div><span class="pill ' + (r.status === 'terkunci' ? 'p-err' : stale ? 'p-warn' : 'p-ok') + '">' + (r.status === 'terkunci' ? 'Terkunci' : age < 0 ? 'Menunggu' : age > 40 ? 'Tidak aktif ' + age + ' dtk' : age + ' dtk lalu') + '</span></div></div>';
  }).join('');
}
CHG.lvUjian = el => { LV.id = el.value; ROUTES.live.mount(); };
INP.lvQ = el => { LV.q = el.value; lvPaint(); };
ACT.lvZoom = el => { const r = LV.rows[el.dataset.sid], img = LV.imgs[el.dataset.sid]; if (!r) return; openModal({ title: r.nama, sub: r.kelas + ' · cuplikan terakhir', icon: 'eye', size: 'lg', body: img ? '<img src="' + img + '" alt="" style="width:100%;max-width:420px;display:block;margin:0 auto;border-radius:12px">' : '<div class="muted">Belum ada cuplikan.</div>', foot: '<button class="btn btn-primary" data-a="mClose">Tutup</button>' }); };

/* ---------- Pratinjau soal ujian (tampilan layar siswa + kunci jawaban) ---------- */
const PV = { id: '', list: [], i: 0, key: true };
function pvHtml() {
  const n = PV.list.length, q = PV.list[PV.i], pg = q.jenis === 'PG';
  const nav = PV.list.map((x, k) => '<button class="qn' + (k === PV.i ? ' cur' : '') + '" data-a="pvGo" data-i="' + k + '" aria-label="Soal ' + (k + 1) + '">' + (k + 1) + '</button>').join('');
  const keyBox = PV.key ? (pg ? '<div class="callout ok mt12">' + ic('checkc') + '<div class="small"><b>Kunci jawaban: ' + esc(q.kunci || '(belum diisi)') + '</b></div></div>' : '<div class="callout mt12">' + ic('info') + '<div class="small"><b>Pedoman penilaian esai</b><div class="rich mt8">' + (rich(q.kunci) || '<span class="muted">belum diisi</span>') + '</div></div></div>') : '';
  return '<div class="row between wrap g8" style="margin-bottom:12px"><span class="muted small">Tampilan seperti di layar siswa — ' + n + ' soal</span><label class="chk" style="display:flex;gap:8px;align-items:center;cursor:pointer"><input type="checkbox" data-ch="pvKey"' + (PV.key ? ' checked' : '') + '> Tampilkan kunci jawaban</label></div>' +
    '<div class="qnav-row row wrap g8" style="margin-bottom:14px">' + nav + '</div>' +
    '<section class="qcard"><div class="q-meta"><span class="q-no">Soal No. ' + (PV.i + 1) + ' dari ' + n + '</span><span class="muted small">' + (pg ? 'Pilihan Ganda Tunggal' : 'Esai / Uraian') + '</span><span class="tag peach" style="margin-left:auto">' + ic('star', 's14') + 'Bobot ' + (q.bobot || 1) + '</span></div>' +
    qBody(q, (pg ? '<div class="opts">' + LETTERS.filter(L => q['opsi' + L]).map(L => '<div class="opt' + (PV.key && q.kunci === L ? ' sel' : '') + '" style="cursor:default"><span class="let">' + L + '</span><div class="grow rich">' + rich(q['opsi' + L]) + '</div>' + (PV.key && q.kunci === L ? ic('checkc', 's24 okc') : '') + '</div>').join('') + '</div>' : '<textarea class="textarea" disabled rows="5" placeholder="Siswa mengetik jawaban esai di sini…"></textarea>'), 'Gambar soal') + keyBox + '</section>';
}
function pvPaint() {
  const h = topModal(); if (!h || !PV.list.length) return;
  h.set(pvHtml()); upgradeMath && upgradeMath();
  const f = $('#pv-prev'); if (f) { f.disabled = PV.i === 0; $('#pv-next').disabled = PV.i >= PV.list.length - 1; $('#pv-pos').textContent = (PV.i + 1) + ' / ' + PV.list.length; }
}
ACT.prevUjian = async el => {
  const u = ujianById(el.dataset.id); if (!u) return;
  const ids = csv(u.soalIds);
  if (!ids.length) { toast('warn', 'Belum ada soal', 'Ujian ini belum memiliki soal.'); return; }
  let list = ids.map(id => soalById(id)).filter(Boolean);
  const h = openModal({ title: 'Pratinjau Soal', icon: 'eye', size: 'lg', sub: u.nama, body: '<div class="muted ta-c" style="padding:30px">Memuat soal…</div>',
    foot: '<button class="btn btn-outline" id="pv-prev" data-a="pvPrev">' + ic('arrowl', 's16') + 'Sebelumnya</button><span class="muted small grow ta-c" id="pv-pos"></span><button class="btn btn-outline" id="pv-next" data-a="pvNext">Berikutnya' + ic('arrowr', 's16') + '</button><button class="btn btn-primary" data-a="mClose">Tutup</button>' });
  if (list.length < ids.length) { // soal di luar cakupan bank pengguna: ambil dari server
    try { const d = await call('apiExportSoalUjian', u.id); list = ids.map(id => d.soal.find(x => x.id === id)).filter(Boolean); }
    catch (e) { h.close(); fail(e, 'Gagal memuat soal'); return; }
  }
  list = list.filter(x => x.jenis !== 'ESAI').concat(list.filter(x => x.jenis === 'ESAI')); // PG lebih dulu, lalu esai (seperti layar siswa)
  Object.assign(PV, { id: u.id, list, i: 0 }); pvPaint();
};
ACT.pvGo = el => { PV.i = +el.dataset.i; pvPaint(); };
ACT.pvPrev = () => { if (PV.i > 0) { PV.i--; pvPaint(); } };
ACT.pvNext = () => { if (PV.i < PV.list.length - 1) { PV.i++; pvPaint(); } };
CHG.pvKey = el => { PV.key = el.checked; pvPaint(); };
ACT.regenToken = async el => {
  if (!await confirmBox({ title: 'Buat token baru?', msg: 'Token lama tidak berlaku lagi untuk siswa yang belum memulai. Siswa yang sedang mengerjakan tidak terpengaruh.', ok: 'Buat token baru', icon: 'key' })) return;
  try { const r = await call('apiGenerateToken', el.dataset.id), u = ujianById(el.dataset.id); u.token = r.token; persistBoot(); const t = $('#mon-token'); if (t) { t.textContent = r.token; $('#mon-copy').dataset.t = r.token; } ok('Token baru', r.token); } catch (e) { fail(e); }
};
ACT.tutupUjian = async el => {
  if (!await confirmBox({ title: 'Tutup ujian sekarang?', danger: true, ok: 'Tutup & kumpulkan', html: 'Semua siswa yang masih mengerjakan akan <b>dikumpulkan otomatis</b> dan ujian tidak dapat dimulai lagi.' })) return;
  const u = ujianById(el.dataset.id); const prev = u.status; u.status = 'ditutup'; $('#mon-state').innerHTML = statePill('ditutup'); el.remove();
  try { const r = await call('apiTutupUjian', u.id); ok('Ujian ditutup', r.dikumpulkan + ' jawaban peserta dikumpulkan.'); S.hasil && loadHasil(true).catch(() => { }); pollMon(); persistBoot(); } catch (e) { u.status = prev; fail(e); softRefresh(); go('monitor', { id: u.id }, { keep: true }); }
};
const MONP = {}; // aksi yang sedang diproses: siswaId -> {st, until}. Menjaga tampilan agar tidak ditimpa data polling lama.
ACT.monAksi = async el => {
  const aksi = el.dataset.aksi, sid = el.dataset.sid, m = UI.mon, r = m && m.data && m.data.rows.find(x => x.siswaId === sid); if (!r) return;
  if (MONP[sid] && MONP[sid].busy) return; // cegah klik ganda
  if (aksi === 'akhiri' && !await confirmBox({ title: 'Akhiri ujian ' + r.nama + '?', msg: 'Jawaban saat ini akan dikumpulkan dan dinilai. Siswa tidak dapat melanjutkan ujian.', ok: 'Akhiri & kumpulkan', icon: 'check' })) return;
  if (aksi === 'reset' && !await confirmBox({ title: 'Reset peserta ' + r.nama + '?', danger: true, ok: 'Reset', msg: 'Jawaban dan hasil siswa ini dihapus sehingga ia dapat mengerjakan ulang dari awal.' })) return;
  const snap = JSON.stringify(r), target = aksi === 'buka' ? 'berlangsung' : aksi === 'akhiri' ? 'selesai' : aksi === 'reset' ? 'belum' : null;
  MONP[sid] = { busy: true, st: target, until: Date.now() + 60000 };
  if (el.classList) { el.disabled = true; el.classList.add('is-busy'); }
  if (aksi === 'buka') { r.status = 'berlangsung'; r.pelanggaran = 0; } else if (aksi === 'akhiri') r.status = 'selesai'; else if (aksi === 'reset') { r.status = 'belum'; r.answered = 0; r.pelanggaran = 0; r.mulai = ''; r.skor = null; }
  paintMon();
  try {
    const x = await call('apiPesertaAksi', m.id, sid, aksi);
    if (aksi === 'tambahWaktu') ok('Waktu ditambah +10 menit', r.nama);
    else { ok(aksi === 'buka' ? 'Ujian dibuka kembali' : aksi === 'akhiri' ? 'Ujian diakhiri & dikumpulkan' : 'Peserta direset', r.nama); if (aksi === 'akhiri' && x && x.skor !== undefined && x.skor !== null) r.skor = x.skor; }
    if (aksi === 'reset' || aksi === 'akhiri') { S.hasilAt = 0; if (S.hasil) loadHasil(true).catch(() => { }); }
    MONP[sid] = { st: target, until: Date.now() + 6000 }; // lindungi dari satu-dua polling yang masih membawa data lama
    pollMon(true);
  } catch (e) { delete MONP[sid]; Object.assign(r, JSON.parse(snap)); paintMon(); fail(e, 'Aksi gagal — tidak ada perubahan'); pollMon(true); }
};

/* ==== 50-staff-b ==== */
/* =====================================================================
 * Halaman staf (2): Bank Soal, Form Soal, Impor, Pengguna, Kelas & Mapel
 * ===================================================================== */
const LETTERS = ['A', 'B', 'C', 'D', 'E'];
const canEdit = () => can('admin', 'guru');
const soalUsage = id => S.ujian.filter(u => csv(u.soalIds).indexOf(id) >= 0).length;
const creatorName = id => { const u = userById(id); return u ? u.nama : (S.user && S.user.id === id ? S.user.nama : 'Admin'); };
const jenisPill = j => j === 'ESAI' ? '<span class="tag peach">Esai</span>' : '<span class="tag">Pilihan Ganda</span>';

/* ---------- Bank Soal ---------- */
function soalRows() {
  const f = UI.soal = UI.soal || { q: '', mapel: '', jenis: '', kat: '', kelas: '', by: '' };
  const q = f.q.toLowerCase();
  return S.soal.filter(s => (!q || (s.teks + ' ' + s.kategori + ' ' + s.id).toLowerCase().indexOf(q) >= 0) && (!f.mapel || s.mapelId === f.mapel) && (!f.jenis || s.jenis === f.jenis) && (!f.kelas || (f.kelas === '__none' ? !csv(s.kelas).length : csv(s.kelas).indexOf(f.kelas) >= 0)) && (!f.by || s.createdBy === f.by) && (!f.kat || s.kategori === f.kat))
    .sort((a, b) => new Date(b.updatedAt || b.createdAt) - new Date(a.updatedAt || a.createdAt));
}
const soalKey = () => JSON.stringify(UI.soal);
ROUTES.soal = {
  nav: 'soal', roles: ['admin', 'guru'], action: () => ({ label: 'Tambah Soal', a: 'newSoal' }),
  render() {
    const f = UI.soal = UI.soal || { q: '', mapel: '', jenis: '', kat: '', kelas: '', by: '' };
    const used = S.soal.filter(s => soalUsage(s.id) > 0).length, kats = Array.from(new Set(S.soal.map(s => s.kategori).filter(Boolean))).sort();
    return pageHead('Bank Soal', 'Kelola butir soal, rumus LaTeX, dan gambar untuk seluruh ujian.', '') +
      '<div class="grid g3">' + statCard('lav', 'Total Soal', fNum(S.soal.length), 'Pada seluruh kurikulum aktif', 'book') +
      statCard('peach', 'Dipakai di Ujian', fNum(used), S.soal.length ? Math.round(used / S.soal.length * 100) + '% terpakai' : 'Belum ada soal', 'clipboard') +
      statCard('mint', 'Mata Pelajaran', fNum(myMapel().length) + '<small>mapel</small>', fNum(kats.length) + ' kategori materi', 'folder') + '</div>' +
      '<div class="filters mt16"><div class="input-ic grow">' + ic('search') + '<input class="input" data-in="soalF" data-f="q" value="' + esc(f.q) + '" placeholder="Cari teks soal, kategori, atau ID…" aria-label="Cari soal"></div>' +
      '<select class="select" style="width:auto;min-width:180px" data-ch="soalF" data-f="mapel" aria-label="Filter mapel">' + mapelOptions(f.mapel, 'Semua Mata Pelajaran') + '</select>' +
      (can('admin') ? '<select class="select" style="width:auto;min-width:150px" data-ch="soalF" data-f="by" aria-label="Filter pembuat"><option value="">Semua Pembuat</option>' + Array.from(new Set(S.soal.map(x => x.createdBy).filter(Boolean))).sort((a, b) => creatorName(a).localeCompare(creatorName(b))).map(id => '<option value="' + esc(id) + '"' + (f.by === id ? ' selected' : '') + '>' + esc(creatorName(id)) + '</option>').join('') + '</select>' : '') +
      '<select class="select" style="width:auto;min-width:130px" data-ch="soalF" data-f="kelas" aria-label="Filter kelas"><option value="">Semua Kelas</option><option value="__none"' + (f.kelas === '__none' ? ' selected' : '') + '>Tanpa kelas</option>' + myKelas(f.kelas === '__none' ? '' : f.kelas).map(n => ({ nama: n })).map(k => '<option' + (f.kelas === k.nama ? ' selected' : '') + '>' + esc(k.nama) + '</option>').join('') + '</select>' +
      '<select class="select" style="width:auto;min-width:140px" data-ch="soalF" data-f="jenis" aria-label="Filter jenis"><option value="">Semua Tipe</option><option value="PG"' + (f.jenis === 'PG' ? ' selected' : '') + '>Pilihan Ganda</option><option value="ESAI"' + (f.jenis === 'ESAI' ? ' selected' : '') + '>Esai</option></select>' +
      '<select class="select" style="width:auto;min-width:150px" data-ch="soalF" data-f="kat" aria-label="Filter kategori"><option value="">Semua Kategori</option>' + kats.map(k => '<option' + (f.kat === k ? ' selected' : '') + '>' + esc(k) + '</option>').join('') + '</select>' +
      '<div class="row g8 wrap" style="margin-left:auto"><button class="btn btn-outline" data-a="nav" data-r="impor" data-tab="soal">' + ic('upload', 's16') + 'Impor Excel/CSV</button><button class="btn btn-primary" data-a="newSoal">' + ic('plusc', 's16') + 'Tambah Soal</button></div></div>' +
      '<div id="bulk-soal"></div><div id="tbl-soal"></div>';
  },
  mount() {
    regTable('soal', {
      per: 10, sel: true, math: true, id: r => r.id, key: soalKey(), rows: soalRows, unit: 'soal',
      onSel: ids => { const b = $('#bulk-soal'); if (b) b.innerHTML = ids.length ? '<div class="callout" style="margin-bottom:12px;align-items:center"><b class="grow">' + ids.length + ' soal dipilih</b><button class="btn btn-danger btn-sm" data-a="bulkDelSoal">' + ic('trash', 's16') + 'Hapus</button></div>' : ''; },
      empty: { icon: 'book', title: S.soal.length ? 'Tidak ada soal yang cocok' : 'Bank soal masih kosong', msg: S.soal.length ? 'Ubah kata kunci atau filter pencarian.' : 'Tambahkan soal satu per satu atau impor massal dari Excel/CSV.', btn: S.soal.length ? null : { t: 'Tambah Soal', a: 'newSoal', icon: 'plus' } },
      cols: [
        { h: 'Preview Soal &amp; Konten', cls: 'qprev', c: r => {
          const flags = []; if (/\$/.test(r.teks + LETTERS.map(L => r['opsi' + L]).join(''))) flags.push('<span class="tag">' + ic('sigma', 's14') + 'LaTeX Formula</span>'); if (r.gambar || /!\[/.test(r.teks)) flags.push('<span class="tag info">' + ic('image', 's14') + 'Bergambar</span>'); if (r.jenis === 'ESAI') flags.push('<span class="tag peach">Manual Grade</span>');
          const opts = r.jenis === 'PG' ? '<div class="row wrap g8">' + LETTERS.filter(L => r['opsi' + L]).map(L => '<span class="opt-chip' + (r.kunci === L ? ' key' : '') + '">' + (r.kunci === L ? ic('check', 's14') : '') + '<b>' + L + '.</b><span class="rich">' + rich(r['opsi' + L]) + '</span>' + (r.kunci === L ? ' (Kunci)' : '') + '</span>').join('') + '</div>' : '<div><span class="opt-chip">Pedoman: ' + (r.kunci ? '<span class="rich">' + rich(String(r.kunci).slice(0, 300)) + '</span>' : 'belum diisi') + '</span></div>';
          return '<div class="row g8 wrap">' + flags.join('') + '<span class="id-code">ID #' + esc(r.id.slice(0, 8).toUpperCase()) + '</span></div><div class="qt rich">' + rich(flatTeks(r.teks)) + '</div>' + (r.gambar ? '<img class="qthumb" src="' + esc(r.gambar) + '" alt="Gambar soal" loading="lazy" referrerpolicy="no-referrer">' : '') + opts;
        } },
        { h: 'Mapel', c: r => '<span class="pill p-pri"><i class="dot"></i>' + esc(mapelName(r.mapelId)) + '</span>' + (r.kategori ? '<div class="muted xs" style="margin-top:4px">' + esc(r.kategori) + '</div>' : '') + '<div style="margin-top:4px">' + (csv(r.kelas).length ? kelasTags(r.kelas) : '<span class="muted xs">Semua kelas</span>') + '</div>' },
        { h: 'Jenis', c: r => jenisPill(r.jenis) + '<div class="muted xs" style="margin-top:4px">Bobot ' + r.bobot + '</div>' },
        { h: 'Pembuat', c: r => '<div class="person">' + avatar(creatorName(r.createdBy), 'sm') + '<span>' + esc(creatorName(r.createdBy)) + '</span></div>' },
        { h: 'Dibuat', c: r => fDate(r.createdAt) },
        { h: 'Dipakai', c: r => { const n = soalUsage(r.id); return '<span class="pill ' + (n ? 'p-peach' : '') + '">' + ic('clipboard', 's14') + (n ? n + ' Ujian' : 'Belum') + '</span>'; } },
        { h: '<div class="ta-r">Aksi</div>', c: r => '<div class="act"><button class="btn-ic sm" data-a="prevSoal" data-id="' + r.id + '" aria-label="Lihat" title="Lihat">' + ic('eye', 's16') + '</button><button class="btn-ic sm" data-a="editSoal" data-id="' + r.id + '" aria-label="Ubah" title="Ubah">' + ic('pencil', 's16') + '</button><button class="btn-ic sm danger" data-a="delSoal" data-id="' + r.id + '" aria-label="Hapus" title="Hapus">' + ic('trash', 's16') + '</button></div>' }
      ]
    });
    loadKatex(); drawTable('soal'); upgradeMath();
  }
};
const soalRedraw = () => { TBL.soal.key = soalKey(); drawTable('soal'); upgradeMath(); };
INP.soalF = debounce(el => { UI.soal[el.dataset.f] = el.value; soalRedraw(); }, 140);
CHG.soalF = el => { UI.soal[el.dataset.f] = el.value; soalRedraw(); };
ACT.newSoal = () => { delete UI.sf; go('soal-form', {}); };
ACT.editSoal = el => { delete UI.sf; go('soal-form', { id: el.dataset.id }); };
ACT.delSoal = async el => {
  const s = soalById(el.dataset.id); if (!s) return;
  const n = soalUsage(s.id);
  if (await confirmBox({ title: 'Hapus soal ini?', danger: true, ok: 'Hapus', html: esc(plainText(s.teks).slice(0, 120)) + (n ? '<br><br><b>Perhatian:</b> soal dipakai pada ' + n + ' ujian; soal akan dikeluarkan dari ujian tersebut.' : '') }))
    deleteEntity('soal', [s.id], { after: () => { if (cur.name === 'soal') soalRedraw(); } }).catch(() => { });
};
ACT.bulkDelSoal = async () => {
  const ids = tblSel('soal'); if (!ids.length) return;
  if (await confirmBox({ title: 'Hapus ' + ids.length + ' soal?', danger: true, ok: 'Hapus semua', msg: 'Soal yang dihapus tidak dapat dikembalikan.' })) { TS.soal.sel.clear(); deleteEntity('soal', ids, { after: () => soalRedraw() }).catch(() => { }); }
};
function soalPreviewHtml(s) {
  const pg = s.jenis === 'PG';
  return '<div class="q-meta"><span class="q-no">' + (pg ? 'Pilihan Ganda' : 'Esai') + '</span><span class="muted small">' + esc(mapelName(s.mapelId)) + (s.kategori ? ' · ' + esc(s.kategori) : '') + '</span><span class="tag peach" style="margin-left:auto">' + ic('star', 's14') + 'Bobot ' + (s.bobot || 1) + '</span></div>' +
    qBody(s, (pg ? '<div class="opts">' + LETTERS.filter(L => s['opsi' + L]).map(L => '<div class="opt' + (s.kunci === L ? ' sel' : '') + '" style="cursor:default"><span class="let">' + L + '</span><div class="grow rich">' + rich(s['opsi' + L]) + '</div>' + (s.kunci === L ? ic('checkc', 's24 okc') : '') + '</div>').join('') + '</div>' : '<textarea class="textarea" disabled placeholder="Siswa mengetik jawaban esai di sini…"></textarea>' + (s.kunci ? '<div class="callout ok mt12">' + ic('checkc') + '<div><b>Pedoman penilaian</b><div class="rich">' + rich(s.kunci) + '</div>' + '</div></div>' : '')), 'Gambar soal');
}
ACT.prevSoal = el => { const s = soalById(el.dataset.id); if (!s) return; openModal({ title: 'Pratinjau Soal', sub: '#' + s.id.slice(0, 8).toUpperCase(), size: 'lg', icon: 'eye', body: soalPreviewHtml(s), foot: '<button class="btn btn-outline" data-a="mClose">Tutup</button><button class="btn btn-primary" data-a="editSoal" data-id="' + s.id + '">' + ic('pencil', 's16') + 'Ubah Soal</button>', onOpen: () => upgradeMath() }); };

/* ---------- Form Soal ---------- */
const TOOLS = [
  ['I', 'Cetak miring (Ctrl+I)', '*teks*', 'teks'], ['B', 'Cetak tebal (Ctrl+B)', '**teks**', 'teks'],
  ['x²', 'Pangkat', '$x^{2}$', 'x'], ['xₙ', 'Indeks', '$x_{n}$', 'x'], ['√', 'Akar', '$\\sqrt{x}$', 'x'], ['ⁿ√', 'Akar pangkat n', '$\\sqrt[3]{x}$', 'x'], ['a/b', 'Pecahan', '$\\frac{a}{b}$', 'a'],
  ['log', 'Logaritma', '$^{2}\\log x$', 'x'], ['ln', 'Logaritma natural', '$\\ln x$', 'x'], ['[ ]', 'Matriks 2×2', '$\\begin{pmatrix} a & b \\\\ c & d \\end{pmatrix}$', 'a'], ['Σ', 'Sigma', '$\\sum_{i=1}^{n} i$', 'i'], ['∫', 'Integral', '$\\int_{0}^{1} x\\,dx$', 'x'],
  ['≤', 'Kurang dari sama dengan', '$\\leq$', ''], ['≥', 'Lebih dari sama dengan', '$\\geq$', ''], ['π', 'Pi', '$\\pi$', ''], ['°', 'Derajat', '$30^{\\circ}$', '30'], ['×', 'Kali', '$\\times$', '']
];
function sfKelasHtml(f) {
  const al = kelasAllowed(f.mapelId); f.kelas = f.kelas.filter(k => al.indexOf(k) >= 0);
  return al.map(k => '<label class="chip ' + (f.kelas.indexOf(k) >= 0 ? 'on' : '') + '"><input type="checkbox" class="sr" data-ch="sfKelas" value="' + esc(k) + '"' + (f.kelas.indexOf(k) >= 0 ? ' checked' : '') + '>' + esc(k) + '</label>').join('') + (al.length ? '' : '<span class="muted">Belum ada kelas yang Anda ajar. Hubungi administrator.</span>');
}
function sfDraft(s) {
  return s ? { id: s.id, kelas: csv(s.kelas), mapelId: s.mapelId, jenis: s.jenis, kategori: s.kategori, bobot: s.bobot, teks: wacSplit(s.teks).q, wac: wacSplit(s.teks).w, wac0: wacSplit(s.teks).w, applyAll: false, gambar: s.gambar, kunci: s.kunci, opsiA: s.opsiA, opsiB: s.opsiB, opsiC: s.opsiC, opsiD: s.opsiD, opsiE: s.opsiE }
    : { id: '', kelas: UI.soal && UI.soal.kelas ? [UI.soal.kelas] : [], mapelId: UI.soal && UI.soal.mapel ? UI.soal.mapel : (S.guruMapel.length && can('guru') ? S.guruMapel[0] : (S.mapel[0] ? S.mapel[0].id : '')), jenis: 'PG', kategori: '', bobot: 1, teks: '', wac: '', gambar: '', kunci: 'A', opsiA: '', opsiB: '', opsiC: '', opsiD: '', opsiE: '' };
}
ROUTES['soal-form'] = {
  nav: 'soal', noSoft: true, roles: ['admin', 'guru'],
  render(p) {
    const ex = p.id ? soalById(p.id) : null;
    if (p.id && !ex) return emptyState({ icon: 'book', title: 'Soal tidak ditemukan', msg: 'Soal mungkin sudah dihapus.', btn: { t: 'Kembali ke Bank Soal', a: 'sfCancel' } });
    const f = UI.sf = UI.sf && UI.sf.id === (p.id || '') ? UI.sf : sfDraft(ex);
    const M = UI.sfM = sfModel(f), no = ex ? M.no[ex.id] : 0, nextId = ex ? sfNextId(f) : '';
    const tb = [[0, 1], [2, 3, 4, 5, 6], [7, 8, 9, 10, 11], [12, 13, 14, 15, 16]].map(gr => '<div class="sf-tg">' + gr.filter(i => TOOLS[i]).map(i => { const t = TOOLS[i]; return '<button type="button" class="sf-tbtn" data-a="sfTool" data-i="' + i + '" data-tn="' + esc(t[1]) + '" data-tc="' + esc(t[2]) + '" aria-label="' + esc(t[1]) + '">' + (t[0] === 'I' ? '<i>I</i>' : t[0] === 'B' ? '<b>B</b>' : esc(t[0])) + '</button>'; }).join('') + '</div>').join('') +
      '<div class="sf-tg"><button type="button" class="sf-tbtn wide" data-a="sfImg" data-tn="Gambar" data-tx="menyisipkan gambar dari alamat https:// ke kolom yang aktif">' + ic('image', 's14') + 'Gambar</button><button type="button" class="sf-tbtn wide" data-a="sfTable" data-tn="Tabel" data-tx="membuat atau mengubah tabel di kolom yang aktif">' + ic('grid', 's14') + 'Tabel</button></div>';
    return pageHead(ex ? 'Ubah Soal' + (no ? ' Nomor ' + no : '') : 'Tambah Soal', ex ? 'Ubah isi soal di kolom kiri dan pengaturannya di kanan, lalu klik Simpan Perubahan.' : 'Tulis soal di kolom kiri, atur mapel, kelas, dan jenis soal di kanan.', sfActs(), '<a href="javascript:void(0)" data-a="sfCancel">Bank Soal</a>' + ic('right', 's14') + '<span>' + (ex ? 'Ubah' : 'Baru') + '</span>') +
      '<div class="sf-dback" id="sf-dback" data-a="sfDrawer"></div><aside class="sf-drawer" id="sf-side" aria-label="Daftar soal dan wacana"></aside>' +
      sfHelpHtml() +
      '<form data-form="sf" novalidate><div class="sf-ws2">' +
      // ===== kolom kiri: isi soal =====
      '<div class="sf-main">' +
      '<div class="sf-tbar" id="sf-tbar"><div class="sf-tbar-h"><span class="muted xs">Toolbar · sisipkan ke</span><b class="sf-target" id="sf-target">Pertanyaan</b><span class="sf-tiph" id="sf-tiph">Klik kolom yang ingin diisi, lalu klik tombol.</span></div><div class="sf-tools" id="sf-tools">' + tb + '</div></div>' +
      '<div class="card sf-card">' +
      '<div class="sf-wacp" id="sf-wacp"></div>' +
      '<div class="field"><label class="label" for="sf-teks">Pertanyaan <span class="req">*</span>' + tipI('Tulis pertanyaannya di sini. *miring*, **tebal**, rumus $…$ (rumus tengah $$…$$), gambar ![ket](https://…), atau tabel lewat tombol Tabel. Hasilnya langsung terlihat di Pratinjau Siswa.') + '</label><textarea class="textarea sf-q" id="sf-teks" name="teks" data-in="sfF" data-f="teks" rows="4" maxlength="8000" placeholder="Tulis pertanyaan. Contoh rumus: $x^{2}-3x+2=0$">' + esc(f.teks) + '</textarea></div>' +
      '<div class="sf-img' + (f.gambar ? ' open' : '') + '" id="sf-imgbox"><button type="button" class="sf-imgadd" data-a="sfImgBox">' + ic('image', 's16') + '<span>Tambah gambar pendukung</span><span class="muted xs">(opsional · grafik, denah, foto)</span></button>' +
      '<div class="field sf-imgf"><label class="label" for="sf-gambar">Gambar pendukung' + tipI('Gambar besar di bawah pertanyaan. Unggah dari perangkat atau tempel alamat https://. Untuk gambar di tengah kalimat, pakai tombol Gambar di toolbar.') + '</label><div class="row g8 wrap"><input class="input grow" id="sf-gambar" name="gambar" data-in="sfF" data-f="gambar" value="' + esc(f.gambar) + '" placeholder="https://… atau unggah dari perangkat" style="min-width:200px"><label class="btn btn-outline" style="cursor:pointer">' + ic('upload', 's16') + 'Unggah<input type="file" accept="image/png,image/jpeg,image/gif,image/webp" data-ch="sfUpload" class="sr"></label></div><div class="hint" id="sf-up">PNG/JPG/WEBP, maks. ±3 MB. Kosongkan kolom ini untuk menghapus gambar.</div></div></div>' +
      '<div id="sf-opts"></div>' +
      '</div></div>' +
      // ===== kolom kanan: pengaturan + pratinjau =====
      '<aside class="sf-aside">' +
      '<div class="card card-p sf-set"><h3 class="row g8" style="align-items:center">' + ic('sliders', 's16') + 'Pengaturan soal</h3>' +
      '<div class="field mt12"><span class="label">Jenis soal' + tipI('Pilihan Ganda dinilai otomatis dari kunci jawaban. Esai dijawab siswa dengan uraian dan dinilai guru di menu Database Hasil memakai pedoman penilaian.') + '</span><div class="seg sf-seg" role="group" aria-label="Jenis soal"><button type="button" data-a="sfJenis" data-j="PG" class="' + (f.jenis === 'PG' ? 'on' : '') + '">Pilihan Ganda</button><button type="button" data-a="sfJenis" data-j="ESAI" class="' + (f.jenis === 'ESAI' ? 'on' : '') + '">Esai</button></div></div>' +
      '<div class="field mt12"><label class="label" for="sf-mapel">Mata pelajaran <span class="req">*</span></label><select class="select" id="sf-mapel" name="mapelId" data-ch="sfF" data-f="mapelId">' + mapelOptions(f.mapelId, '', true) + '</select></div>' +
      '<div class="field mt12"><label class="label">Kelas <span class="req">*</span>' + tipI('Centang semua kelas yang boleh memakai soal ini. Soal hanya muncul di Daftar Soal dan saat membuat ujian untuk kelas yang dicentang.') + '</label><div class="chips" id="sf-kelas">' + sfKelasHtml(f) + '</div></div>' +
      '<div class="grid g2 mt12" style="gap:12px"><div class="field"><label class="label" for="sf-bobot">Bobot' + tipI('Poin soal ini. Nilai siswa = jumlah poin yang diperoleh ÷ total poin semua soal × 100. Biasanya PG = 1, esai lebih besar, mis. 5.') + '</label><input class="input" id="sf-bobot" name="bobot" type="number" min="0.5" max="100" step="0.5" data-in="sfF" data-f="bobot" value="' + esc(f.bobot) + '"></div>' +
      '<div class="field"><label class="label" for="sf-kat">Materi' + tipI('Opsional. Nama bab atau materi, mis. Logaritma. Dipakai untuk menyaring soal di Bank Soal dan saat memilih soal ujian.') + '</label><input class="input" id="sf-kat" name="kategori" data-in="sfF" data-f="kategori" value="' + esc(f.kategori) + '" placeholder="mis. Logaritma" list="sf-kats" maxlength="60"><datalist id="sf-kats">' + Array.from(new Set(S.soal.map(s => s.kategori).filter(Boolean))).map(k => '<option value="' + esc(k) + '">').join('') + '</datalist></div></div></div>' +
      '<div class="card card-p sf-pvc"><div class="row between"><h3 class="row g8" style="align-items:center">' + ic('eye', 's16') + 'Pratinjau siswa</h3><span class="pill p-pri">Langsung</span></div><div class="muted xs mt4">Berubah otomatis saat Anda mengetik. Tanda kunci jawaban hanya terlihat di sini.</div><div class="mt12" id="sf-prev"></div></div>' +
      '</aside></div>' +
      // ===== bilah simpan =====
      '<div class="sticky-bar sf-bar"><div class="row g8"><button type="button" class="btn btn-outline" data-a="sfCancel" title="Kembali ke Bank Soal">' + ic('arrowl', 's16') + '<span class="hide-m">Bank Soal</span></button><button type="button" class="btn btn-soft" data-a="sfDrawer">' + ic('grid', 's16') + '<span class="hide-m">Daftar Soal</span></button><span class="sf-dirty" id="sf-dirty"></span></div>' +
      '<div class="row g8" style="align-items:center;flex-wrap:wrap;justify-content:flex-end"><button type="button" class="btn btn-ghost" data-a="sfRevert" id="sf-revert" hidden title="Kembalikan isi soal seperti saat terakhir disimpan">' + ic('undo', 's16') + 'Batalkan perubahan</button>' +
      (ex ? (nextId ? '<button type="button" class="btn btn-soft" data-a="sfSave" data-more="next" title="Simpan perubahan lalu buka soal berikutnya">Simpan &amp; Soal Berikutnya ' + ic('arrowr', 's16') + '</button>' : '') : '<button type="button" class="btn btn-soft" data-a="sfSave" data-more="1" title="Simpan soal ini lalu langsung buka soal baru dengan mapel, kelas, jenis, dan wacana yang sama">Simpan &amp; Tambah Lagi</button>') +
      '<button class="btn btn-primary" type="submit" id="sf-save" title="Simpan dan tetap di halaman ini">' + ic('check', 's16') + (ex ? 'Simpan Perubahan' : 'Simpan Soal') + '</button></div></div>' +
      '</form>';
  },
  mount() { if (UI.sfSnap !== UI.sf) { UI.sf0 = JSON.stringify(UI.sf); UI.sfSnap = UI.sf; } sfSide(); sfWacPanel(); sfOpts(); sfPrev(); sfBind(); sfTargetPaint(); }
};
const sfNextId = f => { const M = UI.sfM || sfModel(f), i = M.items.findIndex(x => x.id === f.id); return i >= 0 && M.items[i + 1] ? M.items[i + 1].id : ''; };
const SF_TGT = { 'sf-teks': 'Pertanyaan', 'sf-kunci': 'Pedoman penilaian' };
function sfTargetPaint() {
  const id = UI.sfFocus && $('#' + UI.sfFocus) ? UI.sfFocus : 'sf-teks', b = $('#sf-target'); if (!b) return;
  b.textContent = SF_TGT[id] || (/^sf-o[A-E]$/.test(id) ? 'Opsi ' + id.slice(-1) : 'Pertanyaan');
  $$('#view .is-tgt').forEach(x => x.classList.remove('is-tgt')); const t = $('#' + id); if (t) t.classList.add('is-tgt');
}
/** Status simpan di bilah bawah + tombol batalkan perubahan. */
function sfDirtyPaint() {
  const el = $('#sf-dirty'), rv = $('#sf-revert'), f = UI.sf; if (!el || !f) return;
  const d = sfDirty();
  el.className = 'sf-dirty' + (d ? ' on' : '');
  el.innerHTML = d ? '<i></i>Ada perubahan belum disimpan' : f.id ? ic('checkc', 's14') + 'Tersimpan' : '';
  if (rv) rv.hidden = !(d && f.id);
}
ACT.sfRevert = async () => {
  if (!UI.sf || !sfDirty()) return;
  if (!await confirmBox({ title: 'Batalkan perubahan?', msg: 'Isi soal dikembalikan seperti saat terakhir disimpan.', ok: 'Batalkan perubahan', danger: true })) return;
  const y = window.scrollY; UI.sf = JSON.parse(UI.sf0); UI.sfSnap = null;
  go('soal-form', UI.sf.id ? { id: UI.sf.id } : {}, { noHist: true, keep: true }); window.scrollTo(0, y); toast('info', 'Perubahan dibatalkan');
};
ACT.sfImgBox = () => { const b = $('#sf-imgbox'); if (!b) return; b.classList.add('open'); const i = $('#sf-gambar'); i && i.focus(); };
function sfBind() { $$('#view textarea[data-f]').forEach(el => el.addEventListener('focus', () => { UI.sfFocus = el.id; sfTargetPaint(); })); }
function sfOpts() {
  const f = UI.sf, box = $('#sf-opts'); if (!box) return;
  box.innerHTML = f.jenis === 'PG'
    ? '<div class="field"><div class="row between wrap g8" style="align-items:center;margin-bottom:8px"><span class="label" style="margin:0">Opsi jawaban <span class="req">*</span>' + tipI('Isi minimal 2 opsi (A–D); opsi E boleh kosong. Setiap opsi bisa berisi teks, rumus, gambar (ikon gambar), atau tabel (ikon tabel).') + '</span><span class="sf-keyhint">' + ic('checkc', 's14') + '<span>Klik <b>huruf</b> untuk memilih kunci jawaban</span></span></div><div class="sf-olist">' +
      LETTERS.map(L => '<div class="sf-opt' + (f.kunci === L ? ' key' : '') + '" data-l="' + L + '"><label class="sf-key" title="Jadikan ' + L + ' kunci jawaban"><input type="radio" class="sr" name="kunci" value="' + L + '" data-ch="sfF" data-f="kunci"' + (f.kunci === L ? ' checked' : '') + ' aria-label="Jadikan ' + L + ' kunci jawaban"><span>' + L + '</span></label>' +
        '<textarea class="textarea sf-otx" rows="' + Math.min(8, Math.max(1, String(f['opsi' + L] || '').split('\n').length)) + '" id="sf-o' + L + '" name="opsi' + L + '" data-in="sfF" data-f="opsi' + L + '" placeholder="Opsi ' + L + (L === 'E' ? ' (boleh kosong)' : '') + '" maxlength="3000">' + esc(f['opsi' + L]) + '</textarea>' +
        '<span class="sf-kt">' + ic('check', 's14') + 'Kunci</span><div class="sf-oact"><button type="button" class="btn-ic sm" data-a="sfTable" data-t="sf-o' + L + '" title="Sisipkan / ubah tabel di opsi ' + L + '" aria-label="Tabel opsi ' + L + '">' + ic('grid', 's16') + '</button><label class="btn-ic sm" style="cursor:pointer" title="Unggah gambar sebagai opsi ' + L + '" aria-label="Gambar opsi ' + L + '">' + ic('image', 's16') + '<input type="file" accept="image/png,image/jpeg,image/gif,image/webp" data-ch="sfUploadOpt" data-l="' + L + '" class="sr"></label></div></div>').join('') + '</div></div>'
    : '<div class="field"><label class="label" for="sf-kunci">Pedoman penilaian <span class="muted" style="font-weight:500">(hanya terlihat guru)</span>' + tipI('Tuliskan jawaban yang diharapkan atau rubrik skor. Pedoman ini muncul saat guru menilai jawaban esai di Database Hasil, dan tidak pernah terlihat siswa.') + '</label><textarea class="textarea" id="sf-kunci" name="kunciEsai" data-in="sfF" data-f="kunci" rows="4" maxlength="4000" placeholder="Kriteria jawaban benar / rubrik penilaian">' + esc(f.kunci) + '</textarea></div>';
  sfBind(); sfTargetPaint();
}
/** Daftar wacana yang sudah ada di bank soal (mapel sama) → bisa dipakai ulang untuk beberapa soal berurutan. */
function sfWacList(f) {
  const m = {}; S.soal.forEach(x => { if (x.mapelId !== f.mapelId || x.id === f.id) return; const w = wacSplit(x.teks).w; if (w) { (m[w] = m[w] || { w: w, n: 0 }).n++; } });
  return Object.keys(m).map(k => m[k]);
}
function sfSharedCount(f) { if (!f.id || !f.wac0) return 0; return S.soal.filter(x => x.id !== f.id && wacSplit(x.teks).w === f.wac0).length; }
function sfWacPick(f) {
  const L = UI.wacList = sfWacList(f), sh = sfSharedCount(f);
  return (L.length ? '<div class="row g8 wrap mt8"><select class="select grow" id="sf-wacpick" data-ch="sfWacPick" style="min-width:220px;max-width:100%"><option value="">— Pakai wacana yang sudah ada —</option>' + L.map((x, i) => '<option value="' + i + '">' + esc(plainText(x.w).slice(0, 70)) + '… (dipakai ' + x.n + ' soal)</option>').join('') + '</select></div>' : '') +
    (sh ? '<label class="chk mt8" style="display:flex;gap:8px;align-items:center;cursor:pointer"><input type="checkbox" data-ch="sfApplyAll"' + (f.applyAll ? ' checked' : '') + '> Terapkan perubahan wacana ke ' + sh + ' soal lain yang memakai wacana ini</label>' : '');
}
CHG.sfWacPick = el => { const w = UI.wacList && UI.wacList[+el.value]; if (!w) return; UI.sf.wac = w.w; const t = $('#sf-wac'); if (t) t.value = w.w; sfPrev(); };
CHG.sfApplyAll = el => { UI.sf.applyAll = el.checked; };
function sfPrev() { const el = $('#sf-prev'); if (!el) return; el.innerHTML = soalPreviewHtml(Object.assign({}, UI.sf, { teks: wacJoin(UI.sf.wac, UI.sf.teks) })); upgradeMath(el); sfDirtyPaint(); }
const sfPrevDeb = debounce(sfPrev, 160);
INP.sfF = el => { const f = UI.sf, k = el.dataset.f; f[k] = k === 'bobot' ? el.value : el.value; el.classList.remove('bad'); sfPrevDeb(); };
CHG.sfKelas = el => { const f = UI.sf, v = el.value; f.kelas = el.checked ? f.kelas.concat(v) : f.kelas.filter(x => x !== v); el.parentElement.classList.toggle('on', el.checked); sfHeadRefresh(); sfSide(); sfWacPanel(); sfDirtyPaint(); };
CHG.sfF = el => { const f = UI.sf, k = el.dataset.f; f[k] = el.value; if (k === 'mapelId') { const h = $('#sf-kelas'); if (h) h.innerHTML = sfKelasHtml(f); if (f.wac && !S.soal.some(x => x.mapelId === f.mapelId && wacSplit(x.teks).w === String(f.wac).trim())) f.wac0 = ''; sfHeadRefresh(); sfSide(); sfWacPanel(); } if (k === 'kunci') { $$('.sf-opt').forEach(r => r.classList.toggle('key', r.dataset.l === f.kunci)); } sfPrev(); };
ACT.sfJenis = el => { UI.sf.jenis = el.dataset.j; if (UI.sf.jenis === 'PG' && !/^[A-E]$/.test(UI.sf.kunci)) UI.sf.kunci = 'A'; if (UI.sf.jenis === 'ESAI' && /^[A-E]$/.test(UI.sf.kunci)) UI.sf.kunci = ''; $$('[data-a=sfJenis]').forEach(b => b.classList.toggle('on', b.dataset.j === UI.sf.jenis)); sfOpts(); sfPrev(); };
/* Toolbar rumus: tampilkan fungsi tombol yang sedang disorot */
document.addEventListener('mouseover', e => {
  const b = e.target.closest && e.target.closest('#sf-tools [data-tn]'), box = $('#sf-tiph'); if (!b || !box) return;
  box.innerHTML = '<b>' + esc(b.dataset.tn) + '</b> · ' + (b.dataset.tc ? 'menyisipkan <code>' + esc(b.dataset.tc) + '</code>' : esc(b.dataset.tx || ''));
});
/** Bungkus teks terpilih dengan penanda (spasi di tepi dikeluarkan agar tetap terbaca sebagai miring/tebal). */
function wrapMark(t, mk) {
  const a = t.selectionStart || 0, b = t.selectionEnd || 0, v = t.value, raw = v.slice(a, b), core = raw.trim() || 'teks';
  const lead = raw.trim() ? raw.slice(0, raw.length - raw.trimStart().length) : '', trail = raw.trim() ? raw.slice(raw.trimEnd().length) : '';
  t.value = v.slice(0, a) + lead + mk + core + mk + trail + v.slice(b);
  const s0 = a + lead.length + mk.length; try { t.setSelectionRange(s0, s0 + core.length); } catch (x) { /* abaikan */ } t.focus();
}
/* Ctrl+I / Ctrl+B pada kolom soal: bungkus teks terpilih dengan penanda miring / tebal */
document.addEventListener('keydown', e => {
  if (!(e.ctrlKey || e.metaKey) || e.altKey || e.shiftKey) return;
  const k = String(e.key).toLowerCase(), t = e.target;
  if ((k !== 'i' && k !== 'b') || !t || t.tagName !== 'TEXTAREA' || !t.dataset || !t.dataset.f || !UI.sf) return;
  e.preventDefault();
  wrapMark(t, k === 'i' ? '*' : '**'); UI.sf[t.dataset.f] = t.value; sfPrev();
});
ACT.sfTool = el => {
  const t = TOOLS[+el.dataset.i], target = $('#' + (UI.sfFocus || 'sf-teks')) || $('#sf-teks'); if (!target) return;
  if (t[0] === 'I' || t[0] === 'B') { wrapMark(target, t[0] === 'I' ? '*' : '**'); const k0 = target.dataset.f; if (k0) UI.sf[k0] = target.value; sfPrev(); return; }
  const a = target.selectionStart || 0, b = target.selectionEnd || 0, v = target.value, sel = v.slice(a, b);
  let ins = t[2]; if (sel && t[3]) ins = ins.replace(t[3], sel);
  target.value = v.slice(0, a) + ins + v.slice(b); target.focus();
  const k = target.dataset.f; if (k) UI.sf[k] = target.value;
  const pos = a + ins.length; try { target.setSelectionRange(pos, pos); } catch (e) { /* abaikan */ } sfPrev();
};
ACT.sfTable = el => {
  const t = $('#' + ((el && el.dataset && el.dataset.t) || UI.sfFocus || 'sf-teks')) || $('#sf-teks'); if (!t) return;
  const val = t.value, pos = t.selectionStart || 0;
  // cari tabel di sekitar kursor (baris berurutan berformat |…|)
  const lines = val.split('\n'); let off = 0, li = 0;
  for (; li < lines.length; li++) { if (pos <= off + lines[li].length) break; off += lines[li].length + 1; }
  li = Math.min(li, lines.length - 1);
  let s0 = -1, e0 = -1, st = { head: true, align: [], rows: [['Judul 1', 'Judul 2', 'Judul 3'], ['', '', ''], ['', '', '']] };
  if (QT.isRow(lines[li] || '')) {
    let a = li, b = li; while (a > 0 && QT.isRow(lines[a - 1])) a--; while (b < lines.length - 1 && QT.isRow(lines[b + 1])) b++;
    const blk = QT.split(lines.slice(a, b + 1).join('\n')).find(x => x.t === 'tbl');
    if (blk) { s0 = a; e0 = b; st = { head: blk.head, align: blk.align.slice(), rows: blk.rows.map(r => r.slice()) }; }
  }
  const editing = s0 >= 0;
  const grab = h => { $$('input.tb-c', h.el).forEach(i => { st.rows[+i.dataset.r][+i.dataset.c] = i.value; }); const hd = $('#tb-head', h.el); if (hd) st.head = hd.checked; };
  const draw = h => {
    const nc = st.rows[0].length; while (st.align.length < nc) st.align.push('');
    h.set('<div class="row g8 wrap between"><label class="chk" style="flex:none"><input type="checkbox" id="tb-head"' + (st.head ? ' checked' : '') + '><span>Baris pertama = judul kolom</span></label><div class="row g8 wrap"><button type="button" class="btn btn-soft btn-sm" data-tb="ar">+ Baris</button><button type="button" class="btn btn-soft btn-sm" data-tb="ac">+ Kolom</button><button type="button" class="btn btn-outline btn-sm" data-tb="dr">− Baris</button><button type="button" class="btn btn-outline btn-sm" data-tb="dc">− Kolom</button></div></div>' +
      '<div class="q-table mt12" style="max-height:48vh;overflow:auto"><table><thead><tr>' + st.align.slice(0, nc).map((a, c) => '<th style="padding:4px"><select class="select" data-al="' + c + '" aria-label="Rata kolom ' + (c + 1) + '" style="min-height:32px;padding:2px 6px"><option value=""' + (a === '' ? ' selected' : '') + '>Rata: otomatis</option><option value="left"' + (a === 'left' ? ' selected' : '') + '>Kiri</option><option value="center"' + (a === 'center' ? ' selected' : '') + '>Tengah</option><option value="right"' + (a === 'right' ? ' selected' : '') + '>Kanan</option></select></th>').join('') + '</tr></thead><tbody>' +
      st.rows.map((r, ri) => '<tr>' + r.map((v, c) => '<td style="padding:3px"><input class="input tb-c" data-r="' + ri + '" data-c="' + c + '" value="' + esc(v) + '" aria-label="Baris ' + (ri + 1) + ' kolom ' + (c + 1) + '" style="min-height:34px;padding:4px 8px;min-width:96px' + (ri === 0 && st.head ? ';font-weight:700' : '') + '"></td>').join('') + '</tr>').join('') + '</tbody></table></div>' +
      '<div class="hint mt8">Sel boleh berisi rumus <code>$x^2$</code>, gambar <code>![ket](https://…)</code>, <code>**tebal**</code>, atau <code>&lt;br&gt;</code> untuk baris baru. Maksimal 15 baris × 8 kolom.</div>');
  };
  const h = openModal({ title: editing ? 'Ubah tabel' : 'Sisipkan tabel', size: 'lg', icon: 'grid', body: '', foot: (editing ? '<button class="btn btn-outline" id="tb-del" style="margin-right:auto;color:var(--danger,#b91c1c)">Hapus tabel</button>' : '') + '<button class="btn btn-outline" data-a="mClose">Batal</button><button class="btn btn-primary" id="tb-ok">' + (editing ? 'Simpan tabel' : 'Sisipkan') + '</button>', focus: false });
  draw(h);
  h.el.addEventListener('click', e => {
    const b = e.target.closest('[data-tb]'); if (!b) return; grab(h); const k = b.dataset.tb, nc = st.rows[0].length;
    if (k === 'ar') { if (st.rows.length >= 15) { toast('warn', 'Batas baris', 'Maksimal 15 baris.'); return; } st.rows.push(new Array(nc).fill('')); }
    if (k === 'dr') { if (st.rows.length <= (st.head ? 1 : 2)) { toast('warn', 'Tabel terlalu kecil', 'Minimal ' + (st.head ? '1 baris isi' : '2 baris') + '.'); return; } st.rows.pop(); }
    if (k === 'ac') { if (nc >= 8) { toast('warn', 'Batas kolom', 'Maksimal 8 kolom.'); return; } st.rows.forEach(r => r.push('')); st.align.push(''); }
    if (k === 'dc') { if (nc <= 1) return; st.rows.forEach(r => r.pop()); st.align.pop(); }
    draw(h);
  });
  h.el.addEventListener('change', e => { const a = e.target.closest('[data-al]'); if (a) st.align[+a.dataset.al] = a.value; if (e.target.id === 'tb-head') { grab(h); draw(h); } });
  const put = md => {
    let nv, np;
    if (editing) { const L = lines.slice(); L.splice(s0, e0 - s0 + 1, md === null ? '' : md); nv = L.join('\n'); np = L.slice(0, s0).join('\n').length + (s0 ? 1 : 0) + (md || '').length; }
    else { const a = t.selectionStart || val.length, pre = val.slice(0, a), post = val.slice(a); const ins = (pre && !/\n$/.test(pre) ? '\n' : '') + md + (post && !/^\n/.test(post) ? '\n' : ''); nv = pre + ins + post; np = pre.length + ins.length; }
    t.value = nv; if (/^sf-o/.test(t.id)) t.rows = Math.min(8, nv.split('\n').length); const k = t.dataset.f; if (k) UI.sf[k] = nv; h.close(); t.focus(); try { t.setSelectionRange(np, np); } catch (e) { /* abaikan */ } sfPrev();
  };
  $('#tb-ok', h.el).onclick = () => {
    grab(h); const hasData = st.rows.some((r, i) => (!st.head || i > 0) && r.some(c => String(c).trim()));
    if (!hasData && !st.rows.some(r => r.some(c => String(c).trim()))) { toast('warn', 'Tabel masih kosong', 'Isi minimal satu sel.'); return; }
    if (st.rows.length < 2 && !st.head) { toast('warn', 'Tabel terlalu kecil', 'Minimal 2 baris.'); return; }
    put(QT.md(st.rows, st.head, st.align));
  };
  const d = $('#tb-del', h.el); if (d) d.onclick = () => put(null);
};
ACT.sfImg = () => {
  const h = openModal({ title: 'Sisipkan gambar', size: 'sm', icon: 'image', body: '<div class="field"><label class="label" for="im-u">URL gambar (https://…)</label><input class="input" id="im-u" placeholder="https://…"></div><div class="field mt12"><label class="label" for="im-a">Keterangan gambar</label><input class="input" id="im-a" placeholder="mis. Grafik fungsi"></div>', foot: '<button class="btn btn-outline" data-a="mClose">Batal</button><button class="btn btn-primary" id="im-ok">Sisipkan</button>' });
  $('#im-ok', h.el).onclick = () => { const u = $('#im-u', h.el).value.trim(); if (!/^https:\/\//i.test(u)) { toast('warn', 'URL tidak valid', 'URL harus diawali https://'); return; } const t = $('#' + (UI.sfFocus || 'sf-teks')) || $('#sf-teks'); const ins = '![' + $('#im-a', h.el).value.trim() + '](' + u + ')'; const a = t.selectionStart || t.value.length; t.value = t.value.slice(0, a) + ins + t.value.slice(a); const k = t.dataset.f; if (k) UI.sf[k] = t.value; h.close(); sfPrev(); };
};
CHG.sfUploadOpt = async el => {
  const file = el.files[0], L = el.dataset.l; el.value = ''; if (!file) return;
  if (file.size > 3e6) { toast('warn', 'Gambar terlalu besar', 'Maksimal ±3 MB.'); return; }
  const lab = el.parentElement; lab.classList.add('disabled'); toast('info', 'Mengunggah gambar opsi ' + L + '…', file.name);
  try {
    const b64 = await new Promise((res, rej) => { const fr = new FileReader(); fr.onload = () => res(fr.result); fr.onerror = rej; fr.readAsDataURL(file); });
    const r = await call('apiUploadGambar', b64, file.name, file.type);
    const v = '![Opsi ' + L + '](' + r.url + ')'; UI.sf['opsi' + L] = v; const i = $('#sf-o' + L); if (i) i.value = v;
    ok('Gambar opsi ' + L + ' terunggah'); sfPrev();
  } catch (e) { fail(e, 'Unggah gambar gagal'); }
  lab.classList.remove('disabled');
};
CHG.sfUpload = async el => {
  const file = el.files[0]; el.value = ''; if (!file) return;
  if (file.size > 3e6) { toast('warn', 'Gambar terlalu besar', 'Maksimal ±3 MB.'); return; }
  const info = $('#sf-up'); info.textContent = 'Mengunggah ' + file.name + '…';
  try {
    const b64 = await new Promise((res, rej) => { const fr = new FileReader(); fr.onload = () => res(fr.result); fr.onerror = rej; fr.readAsDataURL(file); });
    const r = await call('apiUploadGambar', b64, file.name, file.type);
    UI.sf.gambar = r.url; const g = $('#sf-gambar'); if (g) g.value = r.url; info.textContent = 'Gambar berhasil diunggah.'; sfPrev();
  } catch (e) { info.textContent = 'Gagal mengunggah.'; fail(e, 'Unggah gambar gagal'); }
};
ACT.sfCancel = async () => { if (!(await sfLeave())) return; delete UI.sf; go('soal', {}, { noHist: true }); };
function sfValidate() {
  const f = UI.sf, root = $('#view'); let bad = null;
  const chk = (name, msg, cond) => { setErr(root, name, cond ? '' : msg); if (!cond && !bad) bad = name; };
  chk('mapelId', 'Pilih mata pelajaran.', !!f.mapelId);
  if (!f.kelas.length) { toast('warn', 'Kelas belum dipilih', 'Pilih minimal satu kelas untuk soal ini.'); bad = bad || 'kelas'; }
  chk('teks', 'Pertanyaan wajib diisi (teks atau gambar).', !!(f.teks.trim() || f.gambar.trim()));
  if (f.gambar.trim()) chk('gambar', 'URL gambar harus diawali https://', /^https:\/\//i.test(f.gambar.trim()));
  if (f.jenis === 'PG') {
    const filled = LETTERS.filter(L => String(f['opsi' + L]).trim());
    if (filled.length < 2) { toast('warn', 'Opsi kurang', 'Soal pilihan ganda minimal memiliki 2 opsi.'); bad = bad || 'opsiA'; }
    else if (filled.indexOf(f.kunci) < 0) { toast('warn', 'Kunci belum valid', 'Pilih kunci jawaban pada opsi yang terisi.'); bad = bad || 'kunci'; }
  }
  if (bad) { const el = $('[name="' + bad + '"]', root); el && el.focus(); }
  return !bad;
}
/* ---------- Ruang kerja soal: daftar soal + kelompok wacana (A, B, C …) ---------- */
/** Susun soal sesuai mapel & kelas yang dipilih di editor: urut waktu dibuat, soal berwacana sama dikelompokkan berurutan. */
function sfModel(f, ov) {   // ov: { idSoal: teksWacana } untuk memperkirakan susunan sebelum disimpan
  const kel = f.kelas || [];
  const okK = s => !kel.length || csv(s.kelas).some(k => kel.indexOf(k) >= 0);   // ketat: soal tanpa kelas tidak ikut tampil di kelas mana pun
  const list = S.soal.filter(s => s.mapelId === f.mapelId && (okK(s) || s.id === f.id)).slice().sort((a, b) => String(a.createdAt || '').localeCompare(String(b.createdAt || '')) || String(a.id).localeCompare(String(b.id)));
  const groups = [], gi = {}, order = [];
  list.forEach(s => { const w = ov && s.id in ov ? ov[s.id] : wacSplit(s.teks).w; if (!w) { order.push([s]); return; } if (gi[w] === undefined) { gi[w] = groups.length; groups.push({ w: w, soal: [] }); order.push(groups[gi[w]].soal); } groups[gi[w]].soal.push(s); });
  const items = []; order.forEach(g => g.forEach(s => items.push(s)));
  const no = {}; items.forEach((s, i) => { no[s.id] = i + 1; });
  groups.forEach((g, i) => { g.i = i; g.code = wacCode(i); g.color = WAC_COL[i % WAC_COL.length]; g.nos = g.soal.map(s => no[s.id]); });
  const byW = {}; groups.forEach(g => { byW[g.w] = g; });
  return { items: items, groups: groups, no: no, byW: byW };
}
/** Ikon "?" kecil: keterangan muncul saat disorot / difokus. */
const tipI = t => '<span class="tipi" tabindex="0" role="note" aria-label="' + esc(t) + '" data-tip="' + esc(t) + '">?</span>';
/** Panduan singkat di atas form soal (bisa disembunyikan; pilihan diingat). */
function sfHelpHtml() {
  let open = true; try { open = localStorage.getItem('cbt.sfHelp') !== '0'; } catch (e) { }
  const st = [
    ['Pengaturan (kanan)', 'Pilih <b>jenis soal</b>, mata pelajaran, kelas, dan bobot di kartu <b>Pengaturan soal</b> di sebelah kanan.'],
    ['Wacana (opsional)', 'Untuk teks bacaan yang dipakai beberapa soal, klik <b>Pakai wacana</b>. Mis. <b>Wacana A</b> untuk soal 1–5.'],
    ['Tulis pertanyaan', 'Ketik di kolom <b>Pertanyaan</b>. Toolbar di atas menyisipkan rumus, gambar, atau tabel ke kolom yang sedang diklik.'],
    ['Opsi & kunci', 'Isi opsi A–E (minimal 2), lalu klik <b>huruf</b> opsi yang benar. Baris kunci berubah hijau.'],
    ['Periksa', 'Lihat <b>Pratinjau siswa</b> di kanan. Status di bilah bawah menunjukkan apakah ada perubahan yang belum disimpan.'],
    ['Simpan', '<b>Simpan Perubahan</b> / <b>Simpan Soal</b> tetap di halaman ini. Saat mengubah soal, <b>Simpan &amp; Soal Berikutnya</b> langsung membuka nomor berikutnya.']
  ];
  return '<div class="sf-help' + (open ? ' open' : '') + '" id="sf-help"><button type="button" class="sf-help-h" data-a="sfHelp" aria-expanded="' + open + '">' + ic('info', 's16') + '<b>Cara membuat soal</b><span class="muted xs grow">6 langkah singkat · pindah soal dengan tombol ‹ › atau Daftar Soal di kanan atas</span><span class="sf-help-t">' + (open ? 'Sembunyikan' : 'Tampilkan') + '</span></button>' +
    '<ol class="sf-steps">' + st.map((x, i) => '<li><span class="step-n">' + (i + 1) + '</span><div><b>' + x[0] + '</b><p>' + x[1] + '</p></div></li>').join('') + '</ol></div>';
}
/* ---------- Wacana: kode huruf (A, B, C …) + warna ---------- */
const WAC_COL = ['#7C3AED', '#2563EB', '#0D9488', '#D97706', '#DB2777', '#16A34A', '#EA580C', '#0891B2'];
const wacCode = i => String.fromCharCode(65 + i % 26) + (i >= 26 ? Math.floor(i / 26) + 1 : '');
const wacBadge = g => '<span class="wb" style="--wc:' + g.color + '">' + g.code + '</span>';
/** [1,2,3,5,7,8] → "1–3, 5, 7–8" */
const nosRange = a => { const r = []; a.slice().sort((x, y) => x - y).forEach(n => { const l = r[r.length - 1]; if (l && n === l[1] + 1) l[1] = n; else r.push([n, n]); }); return r.map(x => x[0] === x[1] ? String(x[0]) : x[0] + (x[1] === x[0] + 1 ? ', ' : '–') + x[1]).join(', '); };
const nosText = a => !a.length ? 'belum ada soal' : 'Soal ' + nosRange(a);
/** Wacana yang sedang dipakai soal di editor (kelompok yang sudah ada, atau wacana baru yang belum tersimpan). */
function sfCurG(f, M) {
  const w = String(f.wac || '').trim(); if (!w) return null;
  return M.byW[w] || { w: w, code: wacCode(M.groups.length), color: WAC_COL[M.groups.length % WAC_COL.length], nos: [], soal: [], pending: true };
}
/** Teks "1-5, 8, 20–23" → daftar nomor (1..max). */
function parseNos(t, max) {
  const out = new Set();
  String(t || '').replace(/\s*(?:[-–—]|s\.?\s*d\.?|sampai)\s*/gi, '-').split(/[,;\s]+/).forEach(part => {
    const m = /^(\d{1,4})(?:-(\d{1,4}))?$/.exec(part); if (!m) return;
    let a = +m[1], b = m[2] ? +m[2] : a; if (b < a) { const x = a; a = b; b = x; }
    for (let n = Math.max(1, a); n <= Math.min(max, b); n++) out.add(n);
  });
  return Array.from(out).sort((x, y) => x - y);
}
/** Pasang/lepas wacana pada banyak soal: satu panggilan server (cadangan: simpan satu per satu bila server versi lama). */
async function wacApply(text, setIds, unsetIds) {
  const want = {};
  setIds.forEach(id => { const x = soalById(id); if (x) want[id] = wacJoin(text, wacSplit(x.teks).q); });
  unsetIds.forEach(id => { const x = soalById(id); if (x && !(id in want)) want[id] = wacSplit(x.teks).q; });
  const ids = Object.keys(want).filter(id => String(soalById(id).teks || '') !== want[id]);
  if (!ids.length) return true;
  const prev = {}, now = new Date().toISOString(), at = id => S.soal.findIndex(x => x.id === id);
  ids.forEach(id => { const i = at(id); prev[id] = S.soal[i]; S.soal[i] = Object.assign({}, S.soal[i], { teks: want[id], updatedAt: now }); });
  try { await call('apiWacanaSoal', text, setIds, unsetIds); persistBoot(); return true; }
  catch (e) {
    ids.forEach(id => { const i = at(id); if (i >= 0) S.soal[i] = prev[id]; });
    if (!/endpoint tidak dikenal/i.test(e.message || '')) { fail(e, 'Wacana gagal disimpan'); return false; }
    let gagal = 0;   // Kode.gs belum diperbarui: simpan per soal
    for (const id of ids) {
      const x = prev[id], r = { id: id, kelas: csv(x.kelas), mapelId: x.mapelId, jenis: x.jenis, kategori: x.kategori || '', teks: want[id], gambar: x.gambar || '', bobot: x.bobot || 1, kunci: x.kunci || '' };
      LETTERS.forEach(L => r['opsi' + L] = x['opsi' + L] || '');
      try { await saveEntity('soal', r, { shape: (rr, pv) => Object.assign({}, pv, rr, { kelas: rr.kelas.join(','), updatedAt: new Date().toISOString() }) }); } catch (e2) { gagal++; }
    }
    return !gagal;
  }
}
/** Soal pada mapel terpilih yang belum diberi kelas (dan boleh diubah pengguna ini). */
const sfNoKelas = f => S.soal.filter(s => s.mapelId === f.mapelId && !csv(s.kelas).length && (!can('guru') || s.createdBy === S.user.id));
const wacTitle = w => { const t = plainText0(String(w || '')).replace(/\s+/g, ' ').trim(); return t.length > 42 ? t.slice(0, 42) + '…' : (t || '(wacana kosong)'); };
const nosLabel = a => !a.length ? 'belum ada soal' : a.length === 1 ? 'soal ' + a[0] : a.every((x, i) => !i || x === a[i - 1] + 1) && a.length > 2 ? 'soal ' + a[0] + '–' + a[a.length - 1] : 'soal ' + a.slice(0, -1).join(', ') + ' dan ' + a[a.length - 1];
const sfScope = f => esc(mapelName(f.mapelId)) + ' · ' + (f.kelas.length ? 'Kelas ' + esc(f.kelas.join(', ')) : 'semua kelas');
/** Tombol di kanan atas: navigasi soal (‹ Soal n / N ›) + Soal baru. */
function sfActs() {
  const f = UI.sf, M = UI.sfM = sfModel(f), i = f.id ? M.items.findIndex(x => x.id === f.id) : -1, n = M.items.length;
  const g = sfCurG(f, M);
  return '<button type="button" class="btn btn-ghost sf-helpbtn" data-a="sfHelp" title="Tampilkan / sembunyikan panduan">' + ic('info', 's16') + '<span class="hide-m">Panduan</span></button><div class="sf-pager" id="sf-pager"><button type="button" class="btn-ic" data-a="sfStep" data-d="-1"' + ((i > 0 || (i < 0 && n)) ? '' : ' disabled') + ' aria-label="Soal sebelumnya" title="Soal sebelumnya">' + ic('arrowl', 's16') + '</button>' +
    '<button type="button" class="sf-pg" data-a="sfDrawer" title="Buka daftar soal">' + ic('grid', 's16') + '<span><b>' + (i >= 0 ? 'Soal ' + (i + 1) : 'Soal baru') + '</b><span class="muted"> / ' + n + '</span>' + (g ? ' ' + wacBadge(g) : '') + '</span><small class="muted">Daftar soal</small></button>' +
    '<button type="button" class="btn-ic" data-a="sfStep" data-d="1"' + (i >= 0 && i < n - 1 ? '' : ' disabled') + ' aria-label="Soal berikutnya" title="Soal berikutnya">' + ic('arrowr', 's16') + '</button></div>' +
    '<button type="button" class="btn btn-primary" data-a="sfNew">' + ic('plus', 's16') + 'Soal baru</button>';
}
function sfHeadRefresh() { const p = $('#sf-pager'); if (!p) return; const w = document.createElement('div'); w.innerHTML = sfActs(); const n = $('#sf-pager', w); if (n) p.replaceWith(n); }
/** Isi panel Daftar Soal (laci dari kiri). */
function sfSide() {
  const box = $('#sf-side'), f = UI.sf; if (!box || !f) return;
  const M = UI.sfM = sfModel(f), curW = String(f.wac || '').trim(), q = (UI.sfQ || '').toLowerCase().trim();
  const match = s => !q || plainText(wacSplit(s.teks).q).toLowerCase().indexOf(q) >= 0 || String(M.no[s.id]) === q;
  const row = s => '<button type="button" class="sf-it' + (s.id === f.id ? ' on' : '') + '" data-a="sfGoto" data-id="' + s.id + '"><b class="tnum">' + M.no[s.id] + '</b><span class="tag ' + (s.jenis === 'ESAI' ? 'peach' : 'gray') + '">' + (s.jenis === 'ESAI' ? 'Esai' : 'PG') + '</span><span class="grow sf-txt">' + esc(plainText(wacSplit(s.teks).q).slice(0, 90) || '(tanpa teks)') + '</span><span class="xs muted nowrap">' + fNum(s.bobot || 1) + ' poin</span></button>';
  const cg = sfCurG(f, M);
  const newRow = !f.id ? '<div class="sf-it on new"><b>+</b><span class="tag">Baru</span>' + (cg ? wacBadge(cg) : '') + '<span class="grow sf-txt">' + esc(plainText(f.teks).slice(0, 60) || 'Soal baru (belum disimpan)') + '</span></div>' : '';
  let html = ''; const seen = {};
  M.items.forEach(s => {
    const g = M.byW[wacSplit(s.teks).w];
    if (!g) { if (match(s)) html += row(s); return; }
    if (seen[g.i]) return; seen[g.i] = 1;
    const ms = g.soal.filter(match); if (q && !ms.length && wacTitle(g.w).toLowerCase().indexOf(q) < 0) return;
    html += '<div class="sf-grp' + (g.w === curW ? ' on' : '') + '" data-g="' + g.i + '" style="--wc:' + g.color + '"><div class="sf-gh">' + wacBadge(g) + '<div class="grow" style="min-width:0"><div class="row g8" style="align-items:baseline"><b>Wacana ' + g.code + '</b><span class="xs sf-gn">' + nosText(g.nos) + '</span></div><div class="sf-gt">' + esc(wacTitle(g.w)) + '</div></div>' +
      '<button type="button" class="btn-ic sm" data-a="sfWacEditG" data-w="' + g.i + '" title="Ubah teks &amp; nomor soal Wacana ' + g.code + '" aria-label="Ubah Wacana ' + g.code + '">' + ic('pencil', 's14') + '</button><button type="button" class="btn-ic sm" data-a="sfWacAdd" data-w="' + g.i + '" title="Tambah pertanyaan untuk Wacana ' + g.code + '" aria-label="Tambah pertanyaan Wacana ' + g.code + '">' + ic('plus', 's14') + '</button></div>' +
      '<div class="sf-gl">' + (q ? ms : g.soal).map(row).join('') + '</div></div>';
  });
  const pg = M.items.filter(x => x.jenis !== 'ESAI').length;
  box.innerHTML = '<div class="sf-dh"><div class="grow"><h3>Daftar Soal</h3><div class="muted xs">' + sfScope(f) + '</div></div><button type="button" class="btn-ic sm" data-a="sfDrawer" aria-label="Tutup daftar soal">' + ic('x', 's16') + '</button></div>' +
    '<div class="sf-dact"><button type="button" class="btn btn-primary btn-sm" data-a="sfNew">' + ic('plus', 's14') + 'Soal baru</button><button type="button" class="btn btn-soft btn-sm" data-a="sfWacNew">' + ic('book', 's14') + 'Wacana baru</button></div>' +
    '<div class="sf-dstat"><span><b>' + M.items.length + '</b> soal</span><span><b>' + pg + '</b> PG</span><span><b>' + (M.items.length - pg) + '</b> esai</span><span><b>' + M.groups.length + '</b> wacana</span></div>' +
    (M.groups.length ? '<div class="sf-legend">' + M.groups.map(g => '<button type="button" class="sf-lg" style="--wc:' + g.color + '" data-a="sfLegend" data-w="' + g.i + '" title="Lihat Wacana ' + g.code + ' di daftar">' + wacBadge(g) + '<span>' + nosRange(g.nos) + '</span></button>').join('') + '</div>' : '') +
    '<div class="input-ic sf-dq">' + ic('search') + '<input class="input" data-in="sfQ" placeholder="Cari isi soal atau nomor…" value="' + esc(UI.sfQ || '') + '" aria-label="Cari soal"></div>' +
    sfNoKelasNote(f) +
    '<div class="sf-dbody"><div class="sf-list">' + (html || '<div class="muted small" style="padding:10px 2px">' + (q ? 'Tidak ada soal yang cocok.' : 'Belum ada soal untuk mapel dan kelas ini.') + '</div>') + newRow + '</div>' +
    '<div class="sf-dtip">' + ic('info', 's14') + '<span>Klik nomor untuk membuka soal. Soal yang memakai wacana yang sama dikelompokkan dalam satu kotak berwarna; tombol ' + ic('pencil', 's14') + ' mengubah teks dan nomor soalnya, tombol ' + ic('plus', 's14') + ' menambah pertanyaan baru untuk wacana itu.</span></div></div>';
  if (UI.sfSideY) { const bd = $('.sf-dbody', box); if (bd) bd.scrollTop = UI.sfSideY; }
}
function sfNoKelasNote(f) {
  const un = sfNoKelas(f); if (!un.length) return '';
  return '<div class="callout warn sf-nok">' + ic('info') + '<div class="grow small"><b>' + un.length + ' soal ' + esc(mapelName(f.mapelId)) + ' belum diberi kelas</b>Soal ini tidak tampil di daftar kelas mana pun sampai kelasnya ditetapkan.' +
    (f.kelas.length ? '<div class="row g8 wrap mt8"><button type="button" class="btn btn-soft btn-sm" data-a="sfSetKelas">' + ic('check', 's14') + 'Tetapkan ke kelas ' + esc(f.kelas.join(', ')) + '</button><button type="button" class="btn btn-ghost btn-sm" data-a="sfNoKelasLihat">Lihat di Bank Soal</button></div>' : '<div class="mt8">Pilih kelas di formulir untuk menetapkannya.</div>') + '</div></div>';
}
ACT.sfNoKelasLihat = () => { const f = UI.sf; UI.soal = Object.assign({ q: '', mapel: '', jenis: '', kat: '', kelas: '', by: '' }, UI.soal || {}, { mapel: f.mapelId, kelas: '__none', page: 1 }); go('soal'); };
ACT.sfSetKelas = async el => {
  const f = UI.sf, un = sfNoKelas(f), kel = f.kelas.slice(); if (!un.length || !kel.length) return;
  if (!await confirmBox({ title: 'Tetapkan ' + un.length + ' soal ke kelas ' + kel.join(', ') + '?', ok: 'Tetapkan', msg: 'Semua soal ' + mapelName(f.mapelId) + ' yang belum punya kelas akan masuk bank soal kelas ' + kel.join(', ') + '. Isi soal tidak berubah, dan kelasnya tetap bisa diubah per soal nanti.' })) return;
  el && (el.disabled = true);
  let n = 0, gagal = 0;
  for (const x of un) {
    const r = { id: x.id, kelas: kel, mapelId: x.mapelId, jenis: x.jenis, kategori: x.kategori || '', teks: x.teks, gambar: x.gambar || '', bobot: x.bobot || 1, kunci: x.kunci || '' };
    LETTERS.forEach(L => r['opsi' + L] = x['opsi' + L] || '');
    try { await saveEntity('soal', r, { shape: (rr, prev) => Object.assign({}, prev, rr, { kelas: rr.kelas.join(','), updatedAt: new Date().toISOString() }) }); n++; } catch (e) { gagal++; }
    const b = $('#sf-side [data-a=sfSetKelas]'); if (b) b.lastChild.textContent = 'Menyimpan ' + (n + gagal) + ' / ' + un.length + '…';
  }
  if (n) ok('Kelas ditetapkan', n + ' soal kini masuk kelas ' + kel.join(', ') + (gagal ? '; ' + gagal + ' gagal.' : '.'));
  if (cur.name === 'soal-form') { sfHeadRefresh(); sfSide(); sfWacPanel(); }
};
INP.sfQ = el => { UI.sfQ = el.value; const pos = el.selectionStart; sfSide(); const n = $('#sf-side [data-in=sfQ]'); if (n) { n.focus(); try { n.setSelectionRange(pos, pos); } catch (e) { } } };
ACT.sfDrawer = () => {
  const d = $('#sf-side'), bk = $('#sf-dback'); if (!d) return;
  const open = !d.classList.contains('open');
  if (open) { UI.sfSideY = 0; sfSide(); }
  d.classList.toggle('open', open); bk && bk.classList.toggle('open', open);
  if (open) { const on = $('.sf-it.on', d), bd = $('.sf-dbody', d); if (on && bd) bd.scrollTop = Math.max(0, on.offsetTop - bd.offsetTop - bd.clientHeight / 2 + on.offsetHeight / 2); }   // hanya gulir isi laci, bukan halaman
};
/** Panel wacana di editor: baris ringkas (wacana terpilih) + kartu pilihan yang bisa dibuka/ditutup. */
function sfWacPanel() {
  const box = $('#sf-wacp'), f = UI.sf; if (!box || !f) return;
  const M = UI.sfM || sfModel(f), curW = String(f.wac || '').trim(), g = sfCurG(f, M), open = !!UI.sfWacOpen;
  const card = (o) => '<button type="button" class="wcard' + (o.cls ? ' ' + o.cls : '') + (o.on ? ' on' : '') + '"' + (o.color ? ' style="--wc:' + o.color + '"' : '') + ' data-a="' + (o.a || 'sfWacUse') + '" data-w="' + o.w + '" aria-pressed="' + (o.on ? 'true' : 'false') + '"><span class="wcard-h">' + o.badge + '<b>' + o.title + '</b></span>' + (o.n ? '<span class="wcard-n">' + o.n + '</span>' : '') + '<span class="wcard-t">' + o.t + '</span>' + (o.on && !o.cls ? '<span class="wcard-ck">' + ic('check', 's14') + '</span>' : '') + '</button>';
  const cards = card({ cls: 'none', w: -1, on: !curW, badge: '<span class="wb wb-none">–</span>', title: 'Tanpa wacana', t: 'Soal biasa, tampil satu layar penuh' }) +
    M.groups.map(x => card({ w: x.i, on: x.w === curW, color: x.color, badge: wacBadge(x), title: 'Wacana ' + x.code, n: nosText(x.nos) + ' · ' + x.soal.length + ' soal', t: esc(wacTitle(x.w)) })).join('') +
    (g && g.pending ? card({ w: 'cur', on: true, color: g.color, badge: wacBadge(g), title: 'Wacana ' + g.code, n: 'Baru, belum disimpan', t: esc(wacTitle(g.w)) }) : '') +
    card({ cls: 'add', a: 'sfWacNew', w: '', badge: '<span class="wb wb-add">' + ic('plus', 's14') + '</span>', title: 'Wacana baru', t: 'Tulis teks bacaan, lalu tentukan nomor soalnya' });
  box.innerHTML = '<div class="sf-wbar' + (g ? ' has' : '') + '"' + (g ? ' style="--wc:' + g.color + '"' : '') + '>' +
      (g ? wacBadge(g) + '<div class="grow" style="min-width:0"><div class="row g8" style="align-items:baseline;flex-wrap:wrap"><b>Wacana ' + g.code + '</b><span class="xs sf-gn">' + (g.pending ? 'baru, tersimpan bersama soal ini' : nosText(g.nos)) + '</span></div><div class="sf-gt">' + esc(wacTitle(g.w)) + '</div></div>'
        : '<span class="wb wb-none">–</span><div class="grow" style="min-width:0"><b>Tanpa wacana</b>' + tipI('Wacana adalah teks bacaan, data, atau tabel yang dipakai beberapa soal sekaligus, mis. Wacana A untuk soal 1–5 dan Wacana B untuk soal 20–23.') + '<div class="xs muted">Soal biasa. Pakai wacana bila beberapa soal membaca teks yang sama.</div></div>') +
      (g ? '<button type="button" class="btn btn-ghost btn-sm" data-a="sfWacEdit" title="Ubah teks dan nomor soal wacana ini">' + ic('pencil', 's14') + '<span class="hide-m">Ubah wacana</span></button>' : '') +
      '<button type="button" class="btn btn-outline btn-sm sf-wtg' + (open ? ' open' : '') + '" data-a="sfWacToggle" aria-expanded="' + open + '">' + ic('book', 's14') + (g ? 'Ganti' : 'Pakai wacana') + ic('down', 's14') + '</button></div>' +
    (open ? '<div class="sf-wpick"><div class="muted small">Pilih wacana untuk soal ini. Contoh: <b>Wacana A</b> untuk soal 1–5, <b>Wacana B</b> untuk soal 20–23.</div><div class="wcards mt8">' + cards + '</div></div>' : '') +
    (g ? '<details class="sf-wtext"' + (UI.sfWacTxt ? ' open' : '') + ' data-tg="sfWacTxt"><summary>Lihat teks wacana</summary><div class="rich">' + rich(curW) + '</div></details>' : '');
  const d = $('details.sf-wtext', box); if (d) d.addEventListener('toggle', () => { UI.sfWacTxt = d.open; });
  upgradeMath(box);
}
ACT.sfWacToggle = () => { UI.sfWacOpen = !UI.sfWacOpen; sfWacPanel(); };
function sfDirty() { return UI.sf && UI.sf0 !== undefined && JSON.stringify(UI.sf) !== UI.sf0; }
async function sfLeave() { return !sfDirty() || await confirmBox({ title: 'Perubahan belum disimpan', msg: 'Soal yang sedang diedit belum disimpan. Tinggalkan tanpa menyimpan?', ok: 'Tinggalkan', danger: true }); }
/** Buka editor: id soal, atau draft baru (opsional dengan wacana). Tanpa memuat ulang data & tanpa melompat ke atas. */
function sfOpen(id, wac) {
  const f = UI.sf, base = f ? { mapelId: f.mapelId, kelas: f.kelas.slice(), kategori: f.kategori, jenis: f.jenis } : null;
  const d = $('#sf-side .sf-dbody'); if (d) UI.sfSideY = d.scrollTop;
  delete UI.sf;
  if (!id) { UI.sf = sfDraft(null); if (base) Object.assign(UI.sf, base); if (UI.sf.jenis === 'ESAI') UI.sf.kunci = ''; UI.sf.wac = wac || ''; UI.sf.wac0 = wac || ''; }
  const y = window.scrollY;
  go('soal-form', id ? { id: id } : {}, { noHist: true, keep: true });
  window.scrollTo(0, y);
}
ACT.sfStep = async el => {
  const M = UI.sfM, f = UI.sf; if (!M || !f) return;
  const i = f.id ? M.items.findIndex(x => x.id === f.id) : M.items.length, t = M.items[i + Number(el.dataset.d)];
  if (t && await sfLeave()) sfOpen(t.id);
};
const sfDrawerClose = () => { const d = $('#sf-side'); if (d && d.classList.contains('open')) ACT.sfDrawer(); };
KEY.push(e => { if (e.key === 'Escape' && !MODALS.length && cur.name === 'soal-form') sfDrawerClose(); });
ACT.sfGoto = async el => { if (UI.sf && el.dataset.id === UI.sf.id) { sfDrawerClose(); return; } if (await sfLeave()) sfOpen(el.dataset.id); };
ACT.sfNew = async () => { if (await sfLeave()) sfOpen('', ''); };
ACT.sfWacAdd = async el => { const g = UI.sfM && UI.sfM.groups[+el.dataset.w]; if (!g) return; if (await sfLeave()) { sfDrawerClose(); sfOpen('', g.w); setTimeout(() => { const t = $('#sf-teks'); t && t.focus(); }, 60); toast('info', 'Pertanyaan baru untuk Wacana ' + g.code, 'Tulis pertanyaannya lalu simpan. Pakai "Simpan & Tambah Lagi" untuk pertanyaan berikutnya.'); } };
/** Pilih kartu wacana untuk soal yang sedang dibuka (tersimpan bersama soal). */
ACT.sfWacUse = el => {
  const f = UI.sf, M = UI.sfM || sfModel(f), v = el.dataset.w; if (!f || v === 'cur') return;
  const g = v === '-1' ? null : M.groups[+v];
  f.wac = g ? g.w : ''; f.wac0 = g ? g.w : ''; f.applyAll = false; UI.sfWacOpen = false;
  sfHeadRefresh(); sfWacPanel(); sfSide(); sfPrev();
};
/** Setelah wacana disimpan: samakan isian soal yang sedang dibuka tanpa menandainya "belum disimpan". */
function sfSyncWac(id, w) {
  const f = UI.sf; if (!f || f.id !== id) return;
  f.wac = w; f.wac0 = w;
  try { const o = JSON.parse(UI.sf0); o.wac = w; o.wac0 = w; UI.sf0 = JSON.stringify(o); } catch (e) { }
}
/** Modal wacana: teks + pratinjau + pilihan nomor soal (ketik "1-5" atau klik nomor). g = kelompok yang ada, atau null untuk wacana baru. */
function sfWacModal(g) {
  const f = UI.sf, M = UI.sfM || sfModel(f), N = M.items.length, isNew = !g || g.pending;
  const code = g ? g.code : wacCode(M.groups.length), color = g ? g.color : WAC_COL[M.groups.length % WAC_COL.length];
  const members = g && !g.pending ? g.soal.map(x => x.id) : [];
  const sel = new Set(members);
  const draft = !f.id;                                   // soal baru (belum tersimpan) yang sedang dibuka
  let selDraft = draft && (isNew || String(f.wac || '').trim() === g.w);
  if (isNew && f.id && M.no[f.id]) sel.add(f.id);         // wacana baru saat mengubah soal: langsung pilih soal ini
  const grpOf = {}; M.groups.forEach(x => x.soal.forEach(s => { grpOf[s.id] = x; }));
  const chip = s => { const n = M.no[s.id], og = grpOf[s.id], other = og && (!g || og.w !== g.w); return '<button type="button" class="nchip' + (sel.has(s.id) ? ' on' : '') + (s.id === f.id ? ' cur' : '') + (other ? ' oth' : '') + '" data-id="' + s.id + '"' + (other ? ' style="--oc:' + og.color + '"' : '') + ' title="' + esc('Soal ' + n + (other ? ' · sekarang di Wacana ' + og.code : '') + ': ' + plainText(wacSplit(s.teks).q).slice(0, 90)) + '">' + n + (other ? '<i>' + og.code + '</i>' : '') + '</button>'; };
  const h = openModal({
    size: 'xl', icon: 'book', sticky: true,
    title: (isNew ? 'Wacana baru · ' : 'Ubah ') + 'Wacana ' + code,
    sub: mapelName(f.mapelId) + ' · ' + (f.kelas.length ? 'Kelas ' + f.kelas.join(', ') : 'semua kelas'),
    body: '<div class="wm-steps"><span><i>1</i>Tulis teks bacaan</span><span><i>2</i>Pilih nomor soal yang memakainya</span><span><i>3</i>Simpan</span></div>' +
      '<div class="wm-grid"><div class="field"><label class="label" for="wac-txt"><span class="wb" id="wac-badge" style="--wc:' + color + '">' + code + '</span> Teks wacana</label><textarea class="textarea" id="wac-txt" rows="11" maxlength="12000" placeholder="Tulis teks bacaan, data, atau tabel yang dipakai beberapa soal.">' + esc(g ? g.w : '') + '</textarea><div class="hint">Bisa memakai <code>**tebal**</code>, <code>*miring*</code>, rumus <code>$…$</code>, gambar <code>![ket](https://…)</code>, dan tabel <code>| a | b |</code>.</div></div>' +
      '<div class="field"><span class="label">Pratinjau di layar siswa</span><div class="panel rich wm-prev" id="wac-prev">' + rich(g ? g.w : '') + '</div></div></div>' +
      '<div class="field mt16"><label class="label" for="wac-nos">Dipakai untuk soal nomor</label>' +
      '<div class="row g8 wrap"><input class="input" id="wac-nos" style="max-width:260px" placeholder="mis. 1-5 atau 20-23, 25" autocomplete="off"><span class="muted small" id="wac-sum"></span></div>' +
      '<div class="hint">Ketik nomor atau rentang (pisahkan dengan koma), atau klik nomor di bawah. Nomor mengikuti Daftar Soal untuk mapel dan kelas ini.</div>' +
      '<div class="nchips mt8" id="wac-chips">' + (N ? M.items.map(chip).join('') : '<span class="muted small">Belum ada soal tersimpan untuk mapel dan kelas ini.</span>') + (draft ? '<button type="button" class="nchip draft' + (selDraft ? ' on' : '') + '" data-id="__draft" title="Soal baru yang sedang Anda tulis">Soal baru</button>' : '') + '</div>' +
      '<div class="wm-legend xs muted mt8"><span><i class="nchip on sm"></i>dipilih</span><span><i class="nchip oth sm" style="--oc:#94A3B8"></i>sudah memakai wacana lain (akan dipindah)</span><span><i class="nchip cur sm"></i>soal yang sedang dibuka</span></div>' +
      '<div class="callout mt12 small" id="wac-warn" style="display:none"></div></div>',
    foot: (members.length ? '<button class="btn btn-ghost danger" id="wac-del" style="margin-right:auto">' + ic('trash', 's16') + 'Hapus wacana</button>' : '') + '<button class="btn btn-outline" data-a="mClose">Batal</button><button class="btn btn-primary" data-a="mOk" id="wac-ok">' + ic('check', 's16') + (isNew ? 'Buat Wacana ' : 'Simpan Wacana ') + code + '</button>'
  });
  const ta = $('#wac-txt', h.el), pv = $('#wac-prev', h.el), inp = $('#wac-nos', h.el), chips = $('#wac-chips', h.el);
  const idByNo = {}; M.items.forEach(s => { idByNo[M.no[s.id]] = s.id; });
  const KEY = '\u0001wacana';   // perkirakan huruf wacana setelah disimpan (huruf mengikuti urutan nomor soal)
  const predict = () => { const ov = {}; members.forEach(id => { ov[id] = ''; }); sel.forEach(id => { ov[id] = KEY; }); const P = sfModel(f, ov), pg = P.byW[KEY]; return pg ? { code: pg.code, color: pg.color } : { code: wacCode(P.groups.length), color: WAC_COL[P.groups.length % WAC_COL.length] }; };
  const paint = fromInput => {
    $$('.nchip[data-id]', chips).forEach(b => b.classList.toggle('on', b.dataset.id === '__draft' ? selDraft : sel.has(b.dataset.id)));
    const nos = M.items.filter(s => sel.has(s.id)).map(s => M.no[s.id]);
    if (!fromInput) inp.value = nosRange(nos);
    const cnt = nos.length + (selDraft ? 1 : 0), pc = predict();
    $('#wac-sum', h.el).innerHTML = cnt ? '<b>' + cnt + '</b> soal dipilih' + (nos.length ? ' · ' + nosText(nos) : '') + (selDraft ? (nos.length ? ' + soal baru' : ' (soal baru)') : '') + (!isNew && pc.code !== code ? ' · label menjadi <b>Wacana ' + pc.code + '</b>' : '') + (isNew && pc.code !== code ? ' · huruf wacana sesudahnya ikut bergeser' : '') : 'Belum ada soal dipilih';
    const bd = $('#wac-badge', h.el); bd.textContent = pc.code; bd.style.setProperty('--wc', pc.color);
    $('#wac-ok', h.el).innerHTML = ic('check', 's16') + (isNew ? 'Buat Wacana ' : 'Simpan Wacana ') + pc.code;
    if (isNew) $('.modal-head h2', h.el).textContent = 'Wacana baru · Wacana ' + pc.code;
    const moved = {}; M.items.forEach(s => { const og = grpOf[s.id]; if (sel.has(s.id) && og && (!g || og.w !== g.w)) (moved[og.code] = moved[og.code] || []).push(M.no[s.id]); });
    const dropped = members.filter(id => !sel.has(id)).map(id => M.no[id]).filter(Boolean);
    const ms = Object.keys(moved).map(c => 'soal ' + nosRange(moved[c]) + ' dipindah dari Wacana ' + c);
    if (dropped.length) ms.push('soal ' + nosRange(dropped) + ' dilepas dan menjadi soal biasa');
    const w = $('#wac-warn', h.el); w.style.display = ms.length ? '' : 'none';
    w.innerHTML = ms.length ? ic('info') + '<div>Saat disimpan: ' + ms.join('; ') + '. Soal yang memakai wacana yang sama selalu ditampilkan berurutan.</div>' : '';
  };
  chips.addEventListener('click', e => { const b = e.target.closest('.nchip[data-id]'); if (!b) return; if (b.dataset.id === '__draft') selDraft = !selDraft; else if (sel.has(b.dataset.id)) sel.delete(b.dataset.id); else sel.add(b.dataset.id); paint(false); });
  inp.addEventListener('input', () => { const keep = Array.from(sel).filter(id => !M.no[id]); sel.clear(); keep.forEach(id => sel.add(id)); parseNos(inp.value, N).forEach(n => { if (idByNo[n]) sel.add(idByNo[n]); }); paint(true); });
  ta.addEventListener('input', debounce(() => { pv.innerHTML = rich(ta.value); upgradeMath(pv); }, 180));
  paint(false); upgradeMath(pv); setTimeout(() => ta.focus(), 40);
  const after = (txt, setIds, unsetIds) => {
    setIds.forEach(id => sfSyncWac(id, txt)); unsetIds.forEach(id => sfSyncWac(id, ''));
    if (cur.name === 'soal') soalRedraw();
    if (cur.name === 'soal-form') { sfHeadRefresh(); sfSide(); sfWacPanel(); sfPrev(); }
  };
  const del = $('#wac-del', h.el);
  if (del) del.onclick = async () => {
    if (!await confirmBox({ title: 'Hapus Wacana ' + code + '?', danger: true, ok: 'Hapus wacana', msg: 'Teks wacana dilepas dari ' + members.length + ' soal (' + nosText(members.map(id => M.no[id]).filter(Boolean)) + '). Pertanyaan, opsi, dan kunci jawaban soal-soal itu tetap ada sebagai soal biasa.' })) return;
    h.close();
    if (draft && String(f.wac || '').trim() === g.w) f.wac = '';
    const okk = await wacApply('', [], members); after('', [], members);
    if (okk) ok('Wacana ' + code + ' dihapus', members.length + ' soal kini menjadi soal biasa.');
  };
  h._ok = async () => {
    const v = ta.value.trim();
    if (!v) { ta.classList.add('bad'); ta.focus(); toast('warn', 'Teks wacana masih kosong', 'Tulis teks bacaannya terlebih dahulu.'); return; }
    if (v.indexOf(WAC_MARK) >= 0) { toast('warn', 'Teks tidak valid', 'Teks wacana tidak boleh memuat ' + WAC_MARK + '.'); return; }
    const setIds = M.items.filter(s => sel.has(s.id)).map(s => s.id), unsetIds = members.filter(id => !sel.has(id));
    if (!setIds.length && !selDraft) { toast('warn', 'Pilih nomor soal', 'Pilih minimal satu soal' + (draft ? ', atau soal baru yang sedang Anda tulis,' : '') + ' yang memakai wacana ini.'); inp.focus(); return; }
    h.close();
    if (draft) { if (selDraft) { f.wac = v; f.wac0 = ''; } else if (g && String(f.wac || '').trim() === g.w) f.wac = ''; }
    sfDrawerClose();
    const okk = await wacApply(v, setIds, unsetIds); after(v, okk ? setIds : [], okk ? unsetIds : []);
    if (!okk) return;
    const M2 = UI.sfM || sfModel(f), g2 = M2.byW[v], nos = setIds.map(id => M2.no[id]).filter(Boolean), c2 = g2 ? g2.code : predict().code;
    ok((isNew ? 'Wacana ' + c2 + ' dibuat' : 'Wacana ' + c2 + ' disimpan'), (setIds.length ? 'Dipakai ' + nosText(nos).toLowerCase() : '') + (selDraft ? (setIds.length ? ' dan soal baru ini.' : 'Tulis pertanyaannya lalu klik Simpan Soal.') : '.'));
    if (selDraft) { const t = $('#sf-teks'); t && t.focus(); }
  };
  return h;
}
ACT.sfWacNew = () => { sfWacModal(null); };
ACT.sfLegend = el => { const g = $('#sf-side .sf-grp[data-g="' + el.dataset.w + '"]'), bd = $('#sf-side .sf-dbody'); if (!g || !bd) return; bd.scrollTo({ top: Math.max(0, g.offsetTop - bd.offsetTop - 6), behavior: 'smooth' }); g.classList.remove('flash'); void g.offsetWidth; g.classList.add('flash'); };
ACT.sfWacEdit = () => { const f = UI.sf; if (!f || !f.wac) return; sfWacModal(sfCurG(f, UI.sfM || sfModel(f))); };
ACT.sfWacEditG = el => { const g = UI.sfM && UI.sfM.groups[+el.dataset.w]; if (g) sfWacModal(g); };
ACT.sfHelp = () => { const b = $('#sf-help'); if (!b) return; const open = !b.classList.contains('open'); b.classList.toggle('open', open); try { localStorage.setItem('cbt.sfHelp', open ? '1' : '0'); } catch (e) { } const t = $('.sf-help-t', b); if (t) t.textContent = open ? 'Sembunyikan' : 'Tampilkan'; if (open) b.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); };
async function sfSubmit(more) {
  if (!sfValidate()) return;
  const f = UI.sf, rec = { id: f.id || uid(), kelas: f.kelas.slice(), mapelId: f.mapelId, jenis: f.jenis, kategori: f.kategori.trim(), teks: wacJoin(f.wac, f.teks), gambar: f.gambar.trim(), bobot: Number(f.bobot) || 1, kunci: f.jenis === 'PG' ? f.kunci : f.kunci.trim() };
  LETTERS.forEach(L => rec['opsi' + L] = f.jenis === 'PG' ? String(f['opsi' + L]).trim() : '');
  const isNew = !f.id, nowIso = new Date().toISOString(), nextId = more === 'next' ? sfNextId(f) : '';
  if (more === 'next' && !nextId) more = false;
  const btn = $('#sf-save'); btn.disabled = true;
  delete UI.sf;
  if (more === true) { UI.sf = sfDraft(null); UI.sf.mapelId = rec.mapelId; UI.sf.kelas = rec.kelas.slice(); UI.sf.kategori = rec.kategori; UI.sf.jenis = rec.jenis; UI.sf.wac = f.wac || ''; UI.sf.wac0 = f.wac || ''; UI.sf.gambar = f.wac && f.gambar ? f.gambar.trim() : ''; go('soal-form', {}, { keep: true }); toast('ok', 'Soal disimpan', 'Lanjutkan menambah soal berikutnya.'); }
  try {
    const pr = saveEntity('soal', rec, { shape: (r, prev) => Object.assign({}, prev || { createdBy: S.user.id, createdAt: nowIso }, r, { kelas: r.kelas.join(','), updatedAt: nowIso }) });   // perubahan lokal langsung, kirim ke server di belakang
    if (!more) { const y = window.scrollY; go('soal-form', { id: rec.id }, { noHist: true, keep: true }); window.scrollTo(0, y); }   // tetap di ruang kerja; soal tersimpan tersorot di daftar kiri
    if (more === 'next') { go('soal-form', { id: nextId }, { noHist: true, keep: true }); const w = $('.sf-ws2'); window.scrollTo(0, w ? Math.max(0, w.getBoundingClientRect().top + window.scrollY - 90) : 0); }
    await pr; if (!more) ok(isNew ? 'Soal ditambahkan' : 'Soal diperbarui'); if (more === 'next') ok('Perubahan disimpan', 'Sekarang membuka soal berikutnya.'); if (cur.name === 'soal') soalRedraw(); if (cur.name === 'soal-form') { sfHeadRefresh(); sfSide(); } }
  catch (e) { /* toast sudah ditampilkan; data dikembalikan */ if (cur.name === 'soal') soalRedraw(); if (more !== true && cur.name === 'soal-form') { UI.sf = f; go('soal-form', isNew ? {} : { id: f.id }, { noHist: true, keep: true }); } return; }
  if (f.applyAll && f.wac0 && String(f.wac).trim() !== f.wac0) {            // samakan wacana pada soal lain dalam kelompok yang sama
    const others = S.soal.filter(x => x.id !== rec.id && wacSplit(x.teks).w === f.wac0);
    for (const x of others) {
      const r2 = { id: x.id, kelas: csv(x.kelas), mapelId: x.mapelId, jenis: x.jenis, kategori: x.kategori || '', teks: wacJoin(f.wac, wacSplit(x.teks).q), gambar: x.gambar || '', bobot: x.bobot || 1, kunci: x.kunci || '' };
      LETTERS.forEach(L => r2['opsi' + L] = x['opsi' + L] || '');
      try { await saveEntity('soal', r2, { shape: (r, prev) => Object.assign({}, prev, r, { kelas: r.kelas.join(','), updatedAt: new Date().toISOString() }) }); } catch (e) { }
    }
    if (others.length) ok('Wacana diperbarui pada ' + (others.length + 1) + ' soal');
    if (cur.name === 'soal') soalRedraw();
    if (cur.name === 'soal-form') { sfHeadRefresh(); sfSide(); sfWacPanel(); }
  }
}
SUB.sf = () => sfSubmit(false);
ACT.sfSave = el => sfSubmit(el && el.dataset && el.dataset.more === 'next' ? 'next' : true);

/* ---------- Impor ---------- */
const SOAL_ALIAS = { wacanasoal: 'wacana', teksbacaan: 'wacana', bacaan: 'wacana', kodewacana: 'wacana', a: 'A', b: 'B', c: 'C', d: 'D', e: 'E', opsia: 'A', opsib: 'B', opsic: 'C', opsid: 'D', opsie: 'E', pertanyaan: 'teks', soal: 'teks', isisoal: 'teks', jawaban: 'kunci', kuncijawaban: 'kunci', matapelajaran: 'mapel', subjek: 'mapel', tipe: 'jenis', jenissoal: 'jenis', materi: 'kategori', url: 'gambar', urlgambar: 'gambar', poin: 'bobot', skor: 'bobot' };
const USER_ALIAS = { namalengkap: 'nama', username: 'nis', nisusername: 'nis', peran: 'role', rombel: 'kelas', password: 'pin', prodi: 'jurusan', programkeahlian: 'jurusan', kompetensikeahlian: 'jurusan' };
ROUTES.impor = {
  nav: 'soal', roles: ['admin', 'guru'],
  render(p) {
    const tab = p.tab === 'riwayat' ? 'riwayat' : 'soal'; UI.imp = UI.imp && UI.imp.tab === tab ? UI.imp : { tab: tab, rows: null, name: '', res: null, busy: false };
    return pageHead('Impor Soal', 'Unggah banyak soal sekaligus dari Word (.docx), Excel (.xlsx), atau CSV.', '<div class="row g8 wrap"><button class="btn btn-outline" data-a="tplSoalDoc">' + ic('download', 's16') + 'Templat Word</button><button class="btn btn-outline" data-a="tplSoal">' + ic('download', 's16') + 'Templat Excel</button></div>', '<a href="javascript:void(0)" data-a="nav" data-r="soal">Bank Soal</a>' + ic('right', 's14') + '<span>Impor</span>') +
      '<div class="tabs" role="tablist"><button class="tab' + (tab === 'soal' ? ' on' : '') + '" data-a="impTab" data-t="soal" role="tab">Impor Soal</button><button class="tab' + (tab === 'riwayat' ? ' on' : '') + '" data-a="impTab" data-t="riwayat" role="tab">Riwayat Impor</button></div><div id="imp-body">' + impBody() + '</div>';
  }
};
ACT.impTab = el => go('impor', { tab: el.dataset.t }, { noHist: true });
ACT.clearRiwayat = async () => {
  if (!await confirmBox({ title: 'Bersihkan riwayat impor?', msg: 'Seluruh catatan riwayat impor akan dihapus. Data soal dan pengguna yang sudah diimpor tidak terpengaruh.', ok: 'Ya, bersihkan', danger: true })) return;
  const bak = S.riwayat; S.riwayat = []; persistBoot(); impPaint();
  try { await call('apiClearRiwayat'); ok('Riwayat impor dibersihkan'); } catch (e) { S.riwayat = bak; impPaint(); fail(e, 'Gagal membersihkan riwayat'); }
};
ACT.tplSoal = () => downloadBlob(templateSoalBlob(), 'templat-impor-soal.xlsx');
function impBody() {
  const m = UI.imp;
  if (m.tab === 'riwayat') {
    return S.riwayat.length ? '<div class="row" style="justify-content:space-between;align-items:center;margin-bottom:12px"><div class="muted small">' + S.riwayat.length + ' catatan impor</div><button class="btn btn-outline btn-sm danger" data-a="clearRiwayat">' + ic('trash', 's16') + 'Bersihkan Riwayat</button></div><div class="tbl-wrap"><table class="tbl"><thead><tr><th>Waktu</th><th>Jenis</th><th>Berkas</th><th>Oleh</th><th>Berhasil</th><th>Gagal</th></tr></thead><tbody>' + S.riwayat.map(r => '<tr><td>' + fDT(r.waktu) + '</td><td><span class="tag ' + (r.tipe === 'pengguna' ? 'info' : '') + '">' + esc(r.tipe) + '</span></td><td>' + esc(r.namaFile) + '</td><td>' + esc(r.oleh) + '</td><td><span class="pill p-ok">' + r.jumlah + '</span></td><td>' + (r.gagal ? '<span class="pill p-err">' + r.gagal + '</span>' : '<span class="muted">0</span>') + '</td></tr>').join('') + '</tbody></table></div>' : emptyState({ icon: 'history', title: 'Belum ada riwayat impor', msg: 'Riwayat tercatat setelah Anda mengimpor berkas.' });
  }
  if (m.res) {
    const r = m.res;
    return '<div class="card card-p ta-c"><div class="check-ring">' + ic('check', 's32') + '</div><h2 class="mt16">' + r.ok + ' soal berhasil diimpor</h2><p class="muted mt8">' + (r.gagal ? r.gagal + ' baris dilewati karena bermasalah.' : 'Semua baris valid.') + '</p>' +
      (r.errors.length ? '<div class="tbl-wrap mt16" style="text-align:left;max-height:260px"><table class="tbl" style="min-width:0"><thead><tr><th style="width:80px">Baris</th><th>Masalah</th></tr></thead><tbody>' + r.errors.map(e => '<tr><td>' + e.no + '</td><td>' + esc(e.msg) + '</td></tr>').join('') + '</tbody></table></div>' : '') +
      '<div class="row g8 center mt24 wrap"><button class="btn btn-outline" data-a="impReset">Impor Berkas Lain</button><button class="btn btn-primary" data-a="nav" data-r="soal">Lihat Bank Soal</button></div></div>';
  }
  if (m.rows) {
    const mp = new Set(S.mapel.map(x => x.nama.toLowerCase())), bad = m.rows.filter(r => r._err || !mp.has(String(r.mapel || '').toLowerCase()) || !String(r.teks || r.gambar || '').trim()).length;
    const wc = {}; m.rows.forEach(r => { const w = wacSplit(r.teks).w; if (w && !wc[w]) wc[w] = wacCode(Object.keys(wc).length); });
    const nW = Object.keys(wc).length, nWs = m.rows.filter(r => wacSplit(r.teks).w).length;
    return '<div class="card card-p"><div class="row between wrap"><div class="row g12"><div class="stat-ico" style="background:var(--mint);color:var(--mint-t)">' + ic('sheet') + '</div><div><b>' + esc(m.name) + '</b><div class="muted small">' + m.rows.length + ' baris terbaca' + (nW ? ' · ' + nW + ' wacana untuk ' + nWs + ' soal' : '') + (bad ? ' · <span style="color:var(--err)">' + bad + ' baris tampak bermasalah</span>' : '') + '</div></div></div><div class="row g8"><button class="btn btn-outline" data-a="impReset">Ganti Berkas</button><button class="btn btn-primary" data-a="impGo"' + (m.busy ? ' disabled' : '') + '>' + ic('upload', 's16') + (m.busy ? 'Mengimpor…' : 'Impor ' + m.rows.length + ' Soal') + '</button></div></div>' +
      (m.busy ? '<div class="progress mt16"><i style="width:' + m.pct + '%"></i></div>' : '') +
      '<div class="tbl-wrap mt16" style="max-height:380px"><table class="tbl"><thead><tr><th>#</th><th>Mapel</th><th>Jenis</th><th>Soal</th><th>Opsi</th><th>Kunci</th><th>Bobot</th></tr></thead><tbody>' + m.rows.map(r => { const okm = mp.has(String(r.mapel || '').toLowerCase()); return '<tr><td>' + r._no + '</td><td>' + (okm ? esc(r.mapel) : '<span class="pill p-err">' + esc(r.mapel || '(kosong)') + '</span>') + '</td><td>' + esc(r.jenis || 'PG') + '</td><td class="qprev">' + (r._err ? '<span class="pill p-err">' + esc(r._err) + '</span> ' : '') + (wacSplit(r.teks).w ? '<span class="wb" title="' + esc(plainText(wacSplit(r.teks).w).slice(0, 200)) + '">' + wc[wacSplit(r.teks).w] + '</span> ' : '') + '<div class="qt">' + esc(plainText(wacSplit(r.teks).q)) + '</div></td><td class="muted xs">' + LETTERS.filter(L => r[L]).length + ' opsi</td><td><b>' + esc(r.kunci ? String(r.kunci).slice(0, 12) : '–') + '</b></td><td>' + esc(r.bobot || 1) + '</td></tr>'; }).join('') + '</tbody></table></div>' + (m.rows.length > 30 ? '<div class="muted small mt8">Menampilkan 30 baris pertama dari ' + m.rows.length + '.</div>' : '') + '</div>';
  }
  return '<div class="grid g-7030"><div><label class="dropzone" id="imp-dz" style="display:block" data-dz="soal"><div class="stat-ico" style="margin:0 auto 10px;width:56px;height:56px;background:var(--pri-l);color:var(--pri-t)">' + ic('upload', 's24') + '</div><b style="color:var(--text);font-size:15px">Tarik berkas ke sini atau klik untuk memilih</b><div class="small mt8">Format .docx (Word), .xlsx, atau .csv · maks. 500 soal per impor</div><input type="file" class="sr" accept=".docx,.xlsx,.csv,.txt" data-ch="impFile"></label></div>' +
    '<div class="card card-p"><h3>Panduan singkat</h3><ol class="muted small" style="padding-left:18px;margin:10px 0 0;line-height:1.8"><li>Unduh <b>templat Word</b> atau Excel.</li><li>Word: tulis <b>1.</b> soal, pilihan <b>A.–E.</b>, lalu <b>Kunci: B</b>. Excel: isi kolom <b>mapel, jenis, teks, A–E, kunci, bobot, kelas</b>.</li><li><b>Wacana</b> (satu bacaan untuk beberapa soal): Word: baris <b>Wacana:</b> + teks bacaan, soal-soalnya, lalu <b>Akhir wacana</b>. Excel: tulis bacaan di lembar <b>Wacana</b> (kode A, B, C…), lalu isi kolom <b>wacana</b> dengan kodenya.</li><li>Rumus: Persamaan Word atau <code>$…$</code>.</li><li>Unggah dan periksa pratinjau sebelum impor.</li></ol></div></div>';
}
/** Kolom "wacana" (kode A, B… dari lembar Wacana, atau teks langsung) → digabung ke teks soal. */
function impWacana(objs, sheet) {
  const map = {};
  (sheet || []).slice(1).forEach(r => { const k = String(r[0] || '').trim().toUpperCase(), t = String(r[1] || '').trim(); if (k && t) map[k] = t; });
  objs.forEach(o => {
    const v = String(o.wacana || '').trim(); delete o.wacana; if (!v) return;
    const code = v.toUpperCase();
    if (map[code]) { o.teks = wacJoin(map[code], o.teks); o._w = code; }
    else if (/^(?:W\d{1,3}|[A-Z]\d?)$/.test(code)) o._err = 'Wacana ' + code + ' tidak ditemukan di lembar Wacana';
    else { o.teks = wacJoin(v, o.teks); o._w = 'W'; }
  });
}
function impPaint() { const b = $('#imp-body'); if (b) b.innerHTML = impBody(); upgradeMath(); }
async function impLoad(file, kind) {
  try {
    if (kind === 'soal' && /\.docx$/i.test(file.name)) { const dr = await DI.read(file); if (dr.imgs) toast('warn', 'Gambar tidak ikut diimpor', dr.imgs + ' gambar di dokumen dilewati. Tambahkan lewat Ubah Soal setelah impor.'); return dr; }
    if (/\.docx?$/i.test(file.name) && kind !== 'soal') throw new Error('Untuk pengguna gunakan .xlsx atau .csv.');
    const rows = await readFileTable(file); const objs = tableToObjects(rows, kind === 'users' ? USER_ALIAS : SOAL_ALIAS);
    if (!objs.length) throw new Error('Berkas kosong atau baris judul tidak ditemukan.');
    if (kind === 'soal') impWacana(objs, rows.sheets && (rows.sheets.wacana || rows.sheets['teks bacaan']));
    return objs;
  } catch (e) { fail(e, 'Berkas tidak dapat dibaca'); return null; }
}
CHG.impFile = async el => { const f = el.files[0]; el.value = ''; if (!f) return; const o = await impLoad(f, 'soal'); if (o) { UI.imp.rows = o; UI.imp.name = f.name; UI.imp.res = null; impPaint(); } };
document.addEventListener('dragover', e => { const z = e.target.closest && e.target.closest('[data-dz]'); if (z) { e.preventDefault(); z.classList.add('over'); } });
document.addEventListener('dragleave', e => { const z = e.target.closest && e.target.closest('[data-dz]'); if (z) z.classList.remove('over'); });
document.addEventListener('drop', async e => {
  const z = e.target.closest && e.target.closest('[data-dz]'); if (!z) return; e.preventDefault(); z.classList.remove('over');
  const f = e.dataTransfer.files[0]; if (!f) return;
  if (z.dataset.dz === 'soal') { const o = await impLoad(f, 'soal'); if (o) { UI.imp.rows = o; UI.imp.name = f.name; UI.imp.res = null; impPaint(); } }
  else if (z.dataset.dz === 'users') { const o = await impLoad(f, 'users'); if (o) usrImpPreview(o, f.name); }
});
ACT.impReset = () => { UI.imp.rows = null; UI.imp.res = null; UI.imp.busy = false; impPaint(); };
ACT.impGo = async () => {
  const m = UI.imp; if (m.busy || !m.rows) return; m.busy = true; m.pct = 5; impPaint();
  const bads = m.rows.filter(r => r._err), good = m.rows.filter(r => !r._err).map(r => { const o = Object.assign({}, r); delete o._err; delete o._w; return o; });
  const agg = { ok: 0, gagal: bads.length, errors: bads.map(r => ({ no: r._no, msg: r._err })) };
  try {
    for (let i = 0; i < good.length; i += 150) {
      const part = good.slice(i, i + 150), r = await call('apiImporSoal', part);
      agg.ok += r.ok; agg.gagal += r.gagal; agg.errors = agg.errors.concat(r.errors); m.pct = Math.round(Math.min(i + 150, good.length) / good.length * 100);
      const bar = $('#imp-body .progress > i'); if (bar) bar.style.width = m.pct + '%';
    }
    call('apiCatatImpor', 'soal', m.name, agg.ok, agg.gagal).catch(() => { });
    m.res = agg; m.busy = false; impPaint(); refreshBoot(true); ok('Impor selesai', agg.ok + ' soal ditambahkan.');
  } catch (e) { m.busy = false; impPaint(); fail(e, 'Impor gagal'); if (agg.ok) { refreshBoot(true); toast('warn', 'Sebagian soal sudah masuk', agg.ok + ' soal sempat tersimpan sebelum gagal.'); } }
};

/* ---------- Pengguna ---------- */
const ROLE_PILL = { admin: 'p-pri', guru: 'p-info', siswa: '', kepsek: 'p-peach' };
function userRows() {
  const f = UI.users = UI.users || { q: '', role: '', kelas: '', st: '' }, q = f.q.toLowerCase();
  return S.users.filter(u => (!q || (u.nama + ' ' + u.nis + ' ' + (u.email || '')).toLowerCase().indexOf(q) >= 0) && (!f.role || u.role === f.role) && (!f.kelas || u.kelas === f.kelas) && (!f.jur || (f.jur === '__none' ? !u.jurusan : u.jurusan === f.jur)) && (!f.st || u.status === f.st) && (u.role !== 'siswa' || inTv(u))).sort((a, b) => a.nama.localeCompare(b.nama));
}
ROUTES.users = {
  nav: 'users', action: () => can('admin') ? { label: 'Tambah Pengguna', a: 'newUser', icon: 'userplus' } : null,
  render() {
    const f = UI.users = UI.users || { q: '', role: '', kelas: '', st: '' }, A = can('admin');
    const sis = S.users.filter(u => u.role === 'siswa' && inTv(u)), gur = S.users.filter(u => u.role === 'guru'), kosong = !sis.length && S.users.some(u => u.role === 'siswa');
    return pageHead(A ? 'Manajemen Pengguna' : 'Daftar Siswa', A ? 'Kelola akun admin, guru, siswa, dan kepala sekolah.' : 'Daftar siswa terdaftar (mode baca saja).',
      A ? '<button class="btn btn-outline" data-a="usrCopy">' + ic('layers', 's16') + 'Salin ke Tahun Baru</button><button class="btn btn-outline" data-a="usrImport">' + ic('upload', 's16') + 'Impor Excel/CSV</button><button class="btn btn-outline" data-a="usrExport">' + ic('download', 's16') + 'Ekspor</button><button class="btn btn-primary" data-a="newUser">' + ic('userplus', 's16') + 'Tambah Pengguna</button>' : '<button class="btn btn-outline" data-a="usrExport">' + ic('download', 's16') + 'Ekspor</button>') +
      '<div class="grid g3">' + statCard('lav', 'Total Siswa', fNum(sis.length), fNum(sis.filter(u => u.status === 'aktif').length) + ' aktif', 'users') + statCard('peach', A ? 'Guru' : 'Kelas', A ? fNum(gur.length) : fNum(S.kelas.length), A ? 'Pengampu mata pelajaran' : 'Rombongan belajar', 'cap') + statCard('mint', 'Kelas', fNum(S.kelas.length) + '<small>rombel</small>', S.kelas.slice(0, 4).map(k => k.nama).join(', ') || 'Belum ada kelas', 'folder') + '</div>' +
      (kosong && A ? '<div class="callout warn mt16" style="align-items:center">' + ic('info') + '<div class="grow"><b>Belum ada siswa pada ' + (tv() ? 'tahun pelajaran ' + esc(tv()) : 'tahun ini') + '</b>Salin siswa dari tahun sebelumnya (naik kelas) atau impor siswa baru.</div><button class="btn btn-primary btn-sm" data-a="usrCopy" style="flex:none">' + ic('layers', 's16') + 'Salin dari Tahun Lain</button></div>' : '') +
      '<div class="filters mt16">' + tvSelect() + '<div class="input-ic grow">' + ic('search') + '<input class="input" data-in="usrF" data-f="q" value="' + esc(f.q) + '" placeholder="Cari nama, NIS/username, atau email…" aria-label="Cari pengguna"></div>' +
      (A ? '<select class="select" style="width:auto" data-ch="usrF" data-f="role" aria-label="Filter peran"><option value="">Semua Peran</option>' + ['admin', 'guru', 'siswa', 'kepsek'].map(r => '<option value="' + r + '"' + (f.role === r ? ' selected' : '') + '>' + roleLabel(r) + '</option>').join('') + '</select>' : '') +
      '<select class="select" style="width:auto" data-ch="usrF" data-f="kelas" aria-label="Filter kelas">' + kelasOptions(f.kelas, 'Semua Kelas') + '</select>' + (S.jurusan.length ? '<select class="select" style="width:auto" data-ch="usrF" data-f="jur" aria-label="Filter jurusan"><option value="">Semua Jurusan</option><option value="__none"' + (f.jur === '__none' ? ' selected' : '') + '>Tanpa Jurusan</option>' + S.jurusan.map(j => '<option' + (f.jur === j.nama ? ' selected' : '') + '>' + esc(j.nama) + '</option>').join('') + '</select>' : '') + '<select class="select" style="width:auto" data-ch="usrF" data-f="st" aria-label="Filter status"><option value="">Semua Status</option><option value="aktif"' + (f.st === 'aktif' ? ' selected' : '') + '>Aktif</option><option value="nonaktif"' + (f.st === 'nonaktif' ? ' selected' : '') + '>Nonaktif</option></select></div><div id="bulk-users"></div><div id="tbl-users"></div>';
  },
  mount() {
    const A = can('admin');
    regTable('users', {
      per: 10, sel: A, id: r => r.id, key: JSON.stringify(UI.users), rows: userRows, unit: 'pengguna',
      onSel: ids => { const b = $('#bulk-users'); if (b) b.innerHTML = ids.length ? '<div class="callout" style="margin-bottom:12px;align-items:center"><b class="grow">' + ids.length + ' pengguna dipilih</b><button class="btn btn-danger btn-sm" data-a="bulkDelUser">' + ic('trash', 's16') + 'Hapus</button></div>' : ''; },
      empty: { icon: 'users', title: 'Tidak ada pengguna', msg: 'Ubah filter, atau tambahkan pengguna baru.', btn: A ? { t: 'Tambah Pengguna', a: 'newUser', icon: 'userplus' } : null },
      cols: [
        { h: 'Pengguna', c: r => '<div class="person">' + avatar(r.nama) + '<div><b>' + esc(r.nama) + '</b><span class="muted xs">' + esc(r.email || '—') + '</span></div></div>' },
        { h: 'NIS / Username', c: r => '<span class="tnum semi">' + esc(r.nis) + '</span>' },
        { h: 'Peran', c: r => '<span class="pill ' + (ROLE_PILL[r.role] || '') + '">' + roleLabel(r.role) + '</span>' },
        { h: 'Kelas', c: r => r.kelas ? '<span class="tag">' + esc(r.kelas) + '</span>' : '<span class="muted">–</span>' },
        { h: 'Jurusan', c: r => r.jurusan ? '<span class="tag gray">' + esc(r.jurusan) + '</span>' : '<span class="muted">–</span>' },
        { h: 'Tahun Pelajaran', c: r => r.role === 'siswa' && r.tahun ? '<span class="tag gray">' + esc(r.tahun) + '</span>' : '<span class="muted">–</span>' },
        { h: 'Status', c: r => '<span class="pill ' + (r.status === 'aktif' ? 'p-ok' : '') + '"><i class="dot"></i>' + (r.status === 'aktif' ? 'Aktif' : 'Nonaktif') + '</span>' },
        A ? { h: '<div class="ta-r">Aksi</div>', c: r => '<div class="act"><button class="btn-ic sm" data-a="resetPin" data-id="' + r.id + '" title="Reset PIN" aria-label="Reset PIN">' + ic('key', 's16') + '</button><button class="btn-ic sm" data-a="editUser" data-id="' + r.id + '" title="Ubah" aria-label="Ubah">' + ic('pencil', 's16') + '</button><button class="btn-ic sm danger" data-a="delUser" data-id="' + r.id + '" title="Hapus" aria-label="Hapus">' + ic('trash', 's16') + '</button></div>' } : null
      ].filter(Boolean)
    });
    drawTable('users');
  }
};
const usrRedraw = () => { if (cur.name === 'users') { TBL.users.key = JSON.stringify(UI.users); drawTable('users', true); } };
INP.usrF = debounce(el => { UI.users[el.dataset.f] = el.value; usrRedraw(); TBL.users.key = JSON.stringify(UI.users); drawTable('users'); }, 140);
CHG.usrF = el => { UI.users[el.dataset.f] = el.value; TBL.users.key = JSON.stringify(UI.users); drawTable('users'); };
ACT.usrExport = () => {
  const rows = userRows(); const A = can('admin');
  downloadBlob(xlsxBlob([{ name: 'Pengguna', freeze: 1, widths: [30, 18, 28, 16, 12, 20, 10], rows: [['Nama', 'NIS/Username', 'Email', 'Peran', 'Kelas', 'Jurusan', 'Status'].map(H1)].concat(rows.map(u => [u.nama, u.nis, u.email || '', roleLabel(u.role), u.kelas || '', u.jurusan || '', u.status].map(TD))) }]), 'daftar-pengguna.xlsx');
};
function userForm(u) {
  const x = u || { nama: '', nis: '', email: '', role: 'siswa', kelas: S.kelas[0] ? S.kelas[0].nama : '', status: 'aktif' };
  return '<form data-form="usr" class="col" style="gap:14px" novalidate><div class="field"><label class="label" for="u-nama">Nama lengkap <span class="req">*</span></label><input class="input" id="u-nama" name="nama" value="' + esc(x.nama) + '" maxlength="80"></div>' +
    '<div class="grid g2"><div class="field"><label class="label" for="u-nis">NIS / Username <span class="req">*</span></label><input class="input" id="u-nis" name="nis" value="' + esc(x.nis) + '" maxlength="40" autocapitalize="none"></div><div class="field"><label class="label" for="u-email">Email Google (opsional)</label><input class="input" id="u-email" name="email" type="email" value="' + esc(x.email || '') + '" maxlength="100" autocapitalize="none"></div></div>' +
    '<div class="grid g2"><div class="field"><label class="label" for="u-role">Peran</label><select class="select" id="u-role" name="role" data-ch="usrRole">' + ['siswa', 'guru', 'kepsek', 'admin'].map(r => '<option value="' + r + '"' + (x.role === r ? ' selected' : '') + '>' + roleLabel(r) + '</option>').join('') + '</select></div><div class="field" id="u-kelas-f"' + (x.role === 'siswa' ? '' : ' style="display:none"') + '><label class="label" for="u-kelas">Kelas <span class="req">*</span></label><select class="select" id="u-kelas" name="kelas">' + kelasOptions(x.kelas) + '</select></div></div>' +
    '<div class="field" id="u-jur-f"' + (x.role === 'siswa' ? '' : ' style="display:none"') + '><label class="label" for="u-jur">Jurusan <span class="muted" style="font-weight:500">(opsional)</span></label><select class="select" id="u-jur" name="jurusan"><option value="">— Tanpa jurusan —</option>' + jurNames().concat(x.jurusan && jurNames().indexOf(x.jurusan) < 0 ? [x.jurusan] : []).map(j => '<option' + (j === x.jurusan ? ' selected' : '') + '>' + esc(j) + '</option>').join('') + '</select>' + (S.jurusan.length ? '' : '<div class="hint">Belum ada jurusan. Admin dapat menambahkannya di menu Kelas, Mapel &amp; Jurusan.</div>') + '</div>' +
    '<div class="field" id="u-th-f"' + (x.role === 'siswa' ? '' : ' style="display:none"') + '><label class="label" for="u-th">Tahun pelajaran</label><select class="select" id="u-th" name="tahun">' + taAll().map(t => '<option value="' + esc(t) + '"' + (t === (x.tahun || tv() || S.cfg.tahunAjaran) ? ' selected' : '') + '>' + esc(t) + '</option>').join('') + '</select></div>' +
    '<div class="grid g2"><div class="field"><label class="label" for="u-pin">' + (u ? 'PIN baru (kosongkan jika tidak diubah)' : 'PIN (kosongkan = dibuat otomatis)') + '</label><input class="input" id="u-pin" name="pin" maxlength="20" autocomplete="off" placeholder="Minimal 4 karakter"></div><div class="field"><span class="label">Status akun</span><label class="row g12" style="height:42px"><span class="switch"><input type="checkbox" name="aktif"' + (x.status === 'aktif' ? ' checked' : '') + ' aria-label="Akun aktif"><i></i></span><span>Akun aktif</span></label></div></div><button class="sr" type="submit">Simpan</button></form>';
}
CHG.usrRole = el => { ['#u-kelas-f', '#u-jur-f', '#u-th-f'].forEach(i => { const f = $(i); if (f) f.style.display = el.value === 'siswa' ? '' : 'none'; }); };
function openUser(u) {
  if (!S.kelas.length && !u) { toast('warn', 'Belum ada kelas', 'Tambahkan kelas di menu Kelas & Mapel terlebih dahulu.'); }
  const h = openModal({ title: u ? 'Ubah Pengguna' : 'Tambah Pengguna', icon: 'userplus', body: userForm(u), foot: '<button class="btn btn-outline" data-a="mClose">Batal</button><button class="btn btn-primary" data-a="usrSave" data-id="' + (u ? u.id : '') + '">' + ic('check', 's16') + 'Simpan</button>' });
}
ACT.newUser = () => openUser(null);
ACT.editUser = el => openUser(userById(el.dataset.id));
SUB.usr = () => { const b = $('[data-a=usrSave]'); b && b.click(); };
ACT.usrSave = async el => {
  const m = el.closest('.modal-back'), v = formVals(m), id = el.dataset.id; let bad = false;
  setErr(m, 'nama', v.nama.trim() ? '' : 'Nama wajib diisi.'); setErr(m, 'nis', v.nis.trim() ? '' : 'NIS / Username wajib diisi.');
  if (!v.nama.trim() || !v.nis.trim()) bad = true;
  if (v.role === 'siswa' && !v.kelas) { setErr(m, 'kelas', 'Pilih kelas.'); bad = true; }
  if (v.pin && v.pin.length < 4) { setErr(m, 'pin', 'PIN minimal 4 karakter.'); bad = true; }
  if (bad) return;
  const rec = { id: id || uid(), nama: v.nama.trim(), nis: v.nis.trim(), email: v.email.trim(), role: v.role, kelas: v.role === 'siswa' ? v.kelas : '', jurusan: v.role === 'siswa' ? (v.jurusan || '') : '', tahun: v.role === 'siswa' ? (v.tahun || tv() || S.cfg.tahunAjaran) : '', status: v.aktif ? 'aktif' : 'nonaktif', pin: v.pin };
  const h = m._h; el.disabled = true;
  const view = { id: rec.id, nama: rec.nama, nis: rec.nis, email: rec.email.toLowerCase(), role: rec.role, kelas: rec.kelas, jurusan: rec.jurusan, tahun: rec.tahun, status: rec.status };
  h.close(); usrRedraw();
  try {
    const s = await saveEntity('users', rec, { shape: () => view, after: () => usrRedraw() });
    if (s.generatedPin) showPins([{ nama: rec.nama, nis: rec.nis, kelas: rec.kelas, role: rec.role, pin: s.generatedPin }], 'Akun dibuat'); else ok(id ? 'Pengguna diperbarui' : 'Pengguna ditambahkan', rec.nama);
  } catch (e) { /* sudah ditangani */ }
};
function showPins(akun, title) {
  openModal({ title: title || 'PIN akun', icon: 'key', size: akun.length > 1 ? 'lg' : '', sticky: true, body: '<div class="callout warn" style="margin-bottom:12px">' + ic('warn') + '<div><b>Catat atau unduh PIN sekarang</b>PIN disimpan terenkripsi dan tidak dapat ditampilkan lagi.</div></div><div class="tbl-wrap" style="max-height:320px"><table class="tbl" style="min-width:0"><thead><tr><th>Nama</th><th>NIS/Username</th><th>Kelas</th><th>PIN</th></tr></thead><tbody>' + akun.map(a => '<tr><td>' + esc(a.nama) + '</td><td>' + esc(a.nis) + '</td><td>' + esc(a.kelas || '–') + '</td><td><span class="token-box" style="font-size:14px;letter-spacing:.12em">' + esc(a.pin) + '</span></td></tr>').join('') + '</tbody></table></div>', foot: (akun.length > 1 ? '<button class="btn btn-outline" id="pin-x">' + ic('download', 's16') + 'Unduh Excel</button>' : '<button class="btn btn-outline" data-a="copyPin" data-t="' + esc(akun[0].pin) + '">' + ic('copy', 's16') + 'Salin PIN</button>') + '<button class="btn btn-primary" data-a="mClose">Selesai</button>', onOpen: h => { const b = $('#pin-x', h.el); if (b) b.onclick = () => downloadBlob(xlsxBlob([{ name: 'Akun', freeze: 1, widths: [30, 18, 12, 12, 12], rows: [['Nama', 'NIS/Username', 'Kelas', 'Peran', 'PIN'].map(H1)].concat(akun.map(a => [a.nama, a.nis, a.kelas || '', roleLabel(a.role), a.pin].map(TD))) }]), 'akun-baru.xlsx'); } });
}
ACT.copyPin = el => copyText(el.dataset.t);
ACT.resetPin = async el => {
  const u = userById(el.dataset.id); if (!u) return;
  if (!await confirmBox({ title: 'Reset PIN?', icon: 'key', html: 'PIN baru untuk <b>' + esc(u.nama) + '</b> dibuat acak dan PIN lama tidak berlaku.', ok: 'Reset PIN' })) return;
  try { const r = await call('apiResetPin', u.id); showPins([{ nama: u.nama, nis: u.nis, kelas: u.kelas, role: u.role, pin: r.pin }], 'PIN baru'); } catch (e) { fail(e, 'Gagal reset PIN'); }
};
ACT.delUser = async el => {
  const u = userById(el.dataset.id); if (!u) return;
  if (await confirmBox({ title: 'Hapus pengguna?', danger: true, ok: 'Hapus', html: 'Akun <b>' + esc(u.nama) + '</b> akan dihapus permanen.' })) deleteEntity('users', [u.id], { after: usrRedraw }).catch(() => { });
};
ACT.bulkDelUser = async () => {
  const ids = tblSel('users'); if (!ids.length) return;
  if (await confirmBox({ title: 'Hapus ' + ids.length + ' pengguna?', danger: true, ok: 'Hapus semua', msg: 'Akun yang dihapus tidak dapat dikembalikan.' })) { TS.users.sel.clear(); deleteEntity('users', ids, { after: usrRedraw }).catch(() => { }); }
};
ACT.usrImport = () => {
  openModal({ title: 'Impor Pengguna', icon: 'upload', size: 'lg', sticky: true, body: '<div id="ui-body"><label class="dropzone" style="display:block" data-dz="users"><div class="stat-ico" style="margin:0 auto 10px;width:56px;height:56px;background:var(--pri-l);color:var(--pri-t)">' + ic('upload', 's24') + '</div><b style="color:var(--text)">Tarik berkas ke sini atau klik untuk memilih</b><div class="small mt8">Kolom: nama, nis, email, role, kelas, pin (opsional) · maks. 400 baris</div><input type="file" class="sr" accept=".xlsx,.csv,.txt" data-ch="usrFile"></label></div>', foot: '<button class="btn btn-outline" data-a="tplUsers">' + ic('download', 's16') + 'Unduh Templat</button><button class="btn btn-outline" data-a="mClose">Tutup</button>' });
};
ACT.tplUsers = () => downloadBlob(templateUsersBlob(), 'templat-impor-pengguna.xlsx');
CHG.usrFile = async el => { const f = el.files[0]; el.value = ''; if (!f) return; const o = await impLoad(f, 'users'); if (o) usrImpPreview(o, f.name); };
function usrImpPreview(rows, name) {
  const m = topModal(); if (!m) return; m._rows = rows; m._name = name;
  const ks = new Set(S.kelas.map(k => k.nama));
  m.set('<div class="row between wrap"><div><b>' + esc(name) + '</b><div class="muted small">' + rows.length + ' baris terbaca</div><div class="muted small">Siswa masuk ke tahun pelajaran <b>' + esc(tv() || S.cfg.tahunAjaran) + '</b></div></div><button class="btn btn-primary" id="ui-go">' + ic('upload', 's16') + 'Impor ' + rows.length + ' Pengguna</button></div><div class="progress mt16 hidden" id="ui-pg"><i style="width:0"></i></div><div class="tbl-wrap mt16" style="max-height:340px"><table class="tbl" style="min-width:0"><thead><tr><th>#</th><th>Nama</th><th>NIS</th><th>Peran</th><th>Kelas</th></tr></thead><tbody>' + rows.map(r => { const role = (r.role || 'siswa').toLowerCase(); const badK = role === 'siswa' && !ks.has(r.kelas); return '<tr><td>' + r._no + '</td><td>' + esc(r.nama) + '</td><td>' + esc(r.nis) + '</td><td>' + esc(role) + '</td><td>' + (badK ? '<span class="pill p-err">' + esc(r.kelas || '(kosong)') + '</span>' : esc(r.kelas || '–')) + '</td></tr>'; }).join('') + '</tbody></table></div>');
  $('#ui-go', m.el).onclick = async () => {
    const b = $('#ui-go', m.el); b.disabled = true; b.textContent = 'Mengimpor…'; $('#ui-pg', m.el).classList.remove('hidden');
    const agg = { ok: 0, gagal: 0, errors: [], akun: [] };
    try {
      for (let i = 0; i < rows.length; i += 100) { const r = await call('apiImporUsers', rows.slice(i, i + 100), tv() || S.cfg.tahunAjaran); agg.ok += r.ok; agg.gagal += r.gagal; agg.errors = agg.errors.concat(r.errors); agg.akun = agg.akun.concat(r.akun); const bar = $('#ui-pg > i', m.el); if (bar) bar.style.width = Math.round(Math.min(i + 100, rows.length) / rows.length * 100) + '%'; }
      call('apiCatatImpor', 'pengguna', name, agg.ok, agg.gagal).catch(() => { });
    } catch (e) { fail(e, 'Impor pengguna gagal'); }
    refreshBoot(true);
    m.set('<div class="ta-c"><div class="check-ring">' + ic('check', 's32') + '</div><h2 class="mt16">' + agg.ok + ' pengguna diimpor</h2><p class="muted mt8">' + (agg.gagal ? agg.gagal + ' baris dilewati.' : 'Semua baris valid.') + '</p></div>' + (agg.errors.length ? '<div class="tbl-wrap mt16" style="max-height:200px"><table class="tbl" style="min-width:0"><thead><tr><th style="width:70px">Baris</th><th>Masalah</th></tr></thead><tbody>' + agg.errors.map(e => '<tr><td>' + e.no + '</td><td>' + esc(e.msg) + '</td></tr>').join('') + '</tbody></table></div>' : ''));
    m.el.querySelector('.modal-foot').innerHTML = (agg.akun.length ? '<button class="btn btn-outline" id="ui-pin">' + ic('download', 's16') + 'Unduh Daftar PIN (Excel)</button>' : '') + '<button class="btn btn-primary" data-a="mClose">Selesai</button>';
    const pb = $('#ui-pin', m.el); if (pb) pb.onclick = () => downloadBlob(xlsxBlob([{ name: 'Akun', freeze: 1, widths: [30, 18, 12, 12, 12], rows: [['Nama', 'NIS/Username', 'Kelas', 'Peran', 'PIN'].map(H1)].concat(agg.akun.map(a => [a.nama, a.nis, a.kelas || '', roleLabel(a.role), a.pin].map(TD))) }]), 'akun-impor.xlsx');
  };
}

/* ---------- Kelas & Mapel ---------- */
ROUTES.master = {
  nav: 'master', roles: ['admin'], action: () => ({ label: masterLbl(UI.masterTab), a: 'newMaster' }),
  render() {
    const tab = UI.masterTab = UI.masterTab || 'kelas', guru = S.users.filter(u => u.role === 'guru');
    return pageHead('Kelas, Mapel & Jurusan', 'Data master untuk siswa, soal, dan ujian.', '<button class="btn btn-primary" data-a="newMaster">' + ic('plus', 's16') + masterLbl(tab) + '</button>') +
      '<div class="tabs"><button class="tab' + (tab === 'kelas' ? ' on' : '') + '" data-a="masterTab" data-t="kelas">Kelas (' + S.kelas.length + ')</button><button class="tab' + (tab === 'mapel' ? ' on' : '') + '" data-a="masterTab" data-t="mapel">Mata Pelajaran (' + S.mapel.length + ')</button><button class="tab' + (tab === 'jurusan' ? ' on' : '') + '" data-a="masterTab" data-t="jurusan">Jurusan (' + S.jurusan.length + ')</button></div>' +
      (tab === 'kelas'
        ? (S.kelas.length ? '<div class="tbl-wrap"><table class="tbl" style="min-width:560px"><thead><tr><th>Nama kelas</th><th>Wali kelas</th><th>Jumlah siswa</th><th class="ta-r">Aksi</th></tr></thead><tbody>' + S.kelas.map(k => '<tr><td><b>' + esc(k.nama) + '</b></td><td>' + esc(k.waliKelas || '–') + '</td><td><span class="pill p-pri">' + S.users.filter(u => u.kelas === k.nama && u.role === 'siswa').length + ' siswa</span></td><td><div class="act"><button class="btn-ic sm" data-a="editMaster" data-k="kelas" data-id="' + k.id + '" aria-label="Ubah">' + ic('pencil', 's16') + '</button><button class="btn-ic sm danger" data-a="delMaster" data-k="kelas" data-id="' + k.id + '" aria-label="Hapus">' + ic('trash', 's16') + '</button></div></td></tr>').join('') + '</tbody></table></div>' : emptyState({ icon: 'cap', title: 'Belum ada kelas', msg: 'Tambahkan kelas terlebih dahulu sebelum menambah siswa.', btn: { t: 'Tambah Kelas', a: 'newMaster', icon: 'plus' } }))
        : tab === 'jurusan' ? (S.jurusan.length ? '<div class="tbl-wrap"><table class="tbl" style="min-width:480px"><thead><tr><th>Nama jurusan</th><th>Jumlah siswa</th><th class="ta-r">Aksi</th></tr></thead><tbody>' + S.jurusan.map(j => '<tr><td><b>' + esc(j.nama) + '</b></td><td><span class="pill p-pri">' + S.users.filter(u => u.role === 'siswa' && u.jurusan === j.nama).length + ' siswa</span></td><td><div class="act"><button class="btn-ic sm" data-a="editMaster" data-k="jurusan" data-id="' + j.id + '" aria-label="Ubah">' + ic('pencil', 's16') + '</button><button class="btn-ic sm danger" data-a="delMaster" data-k="jurusan" data-id="' + j.id + '" aria-label="Hapus">' + ic('trash', 's16') + '</button></div></td></tr>').join('') + '</tbody></table></div><div class="hint mt8">Jurusan bersifat opsional: siswa tanpa jurusan tetap dapat dibuat. Ujian dengan jurusan tujuan hanya terlihat oleh siswa pada jurusan tersebut.</div>' : emptyState({ icon: 'cap', title: 'Belum ada jurusan', msg: 'Tambahkan jurusan (mis. TKJ, DKV) agar dapat dipilih pada data siswa, penugasan guru, dan ujian.', btn: { t: 'Tambah Jurusan', a: 'newMaster', icon: 'plus' } }))
        : (S.mapel.length ? '<div class="tbl-wrap"><table class="tbl" style="min-width:600px"><thead><tr><th>Mata pelajaran</th><th>Guru pengampu</th><th>Jumlah soal</th><th class="ta-r">Aksi</th></tr></thead><tbody>' + S.mapel.map(m => '<tr><td><b>' + esc(m.nama) + '</b></td><td>' + (csv(m.guruIds).map(g => { const u = userById(g); const gk = gkRule(gkOf(m)[g]); return u ? '<span class="tag info">' + esc(u.nama) + (gk.k.length ? ' · ' + esc(gk.k.join(', ')) : ' · semua kelas') + (gk.j.length ? ' · ' + esc(gk.j.join(', ')) : (S.jurusan.length ? ' · semua jurusan' : '')) + '</span>' : ''; }).join(' ') || '<span class="muted">Belum ditugaskan</span>') + '</td><td><span class="pill">' + S.soal.filter(s => s.mapelId === m.id).length + ' soal</span></td><td><div class="act"><button class="btn-ic sm" data-a="editMaster" data-k="mapel" data-id="' + m.id + '" aria-label="Ubah">' + ic('pencil', 's16') + '</button><button class="btn-ic sm danger" data-a="delMaster" data-k="mapel" data-id="' + m.id + '" aria-label="Hapus">' + ic('trash', 's16') + '</button></div></td></tr>').join('') + '</tbody></table></div>' : emptyState({ icon: 'book', title: 'Belum ada mata pelajaran', msg: 'Tambahkan mata pelajaran dan tugaskan guru pengampu.', btn: { t: 'Tambah Mapel', a: 'newMaster', icon: 'plus' } })));
  }
};
ACT.masterTab = el => { UI.masterTab = el.dataset.t; go('master', {}, { keep: true }); };
const masterLbl = t => t === 'mapel' ? 'Tambah Mapel' : t === 'jurusan' ? 'Tambah Jurusan' : 'Tambah Kelas';
const masterArr = k => k === 'kelas' ? S.kelas : k === 'jurusan' ? S.jurusan : S.mapel;
const masterNoun = k => k === 'kelas' ? 'kelas' : k === 'jurusan' ? 'jurusan' : 'mata pelajaran';
ACT.newMaster = () => openMaster(['mapel', 'jurusan'].indexOf(UI.masterTab) >= 0 ? UI.masterTab : 'kelas', null);
ACT.editMaster = el => openMaster(el.dataset.k, masterArr(el.dataset.k).find(x => x.id === el.dataset.id));
const gkOf = m => { try { const o = JSON.parse(m.guruKelas || '{}'); return o && typeof o === 'object' ? o : {}; } catch (e) { return {}; } };
function gkBlock(g, x) {
  const sel = x && csv(x.guruIds).indexOf(g.id) >= 0, cur = x ? gkRule(gkOf(x)[g.id]) : gkRule(null);
  const chips = (attr, list, on) => list.map(n => '<label class="chip' + (on.indexOf(n) >= 0 ? ' on' : '') + '"><input type="checkbox" class="sr" data-ch="chipTog" ' + attr + '="' + g.id + '" value="' + esc(n) + '"' + (on.indexOf(n) >= 0 ? ' checked' : '') + '>' + esc(n) + '</label>').join('');
  return '<div class="gk-box" data-g="' + g.id + '" style="' + (sel ? '' : 'display:none') + '"><div class="xs muted semi" style="margin:8px 0 4px">Kelas yang diajar ' + esc(g.nama) + ' <span style="font-weight:500">(kosongkan = semua kelas)</span></div><div class="chips">' + chips('data-gk', S.kelas.map(k => k.nama), cur.k) + '</div>' +
    (S.jurusan.length ? '<div class="xs muted semi" style="margin:10px 0 4px">Jurusan yang diajar <span style="font-weight:500">(kosongkan = semua jurusan)</span></div><div class="chips">' + chips('data-gj', jurNames(), cur.j) + '</div>' : '') + '</div>';
}
function openMaster(k, x) {
  const guru = S.users.filter(u => u.role === 'guru' && u.status === 'aktif');
  const body = k === 'kelas'
    ? '<form data-form="master" class="col" style="gap:14px"><div class="field"><label class="label" for="m-nama">Nama kelas <span class="req">*</span></label><input class="input" id="m-nama" name="nama" value="' + esc(x ? x.nama : '') + '" maxlength="40" placeholder="mis. X-1"><div class="hint">Nama tidak boleh mengandung koma. Mengganti nama otomatis memperbarui siswa &amp; ujian terkait.</div></div><div class="field"><label class="label" for="m-wali">Wali kelas</label><input class="input" id="m-wali" name="waliKelas" value="' + esc(x ? x.waliKelas : '') + '" maxlength="80"></div><button class="sr" type="submit">Simpan</button></form>'
    : k === 'jurusan' ? '<form data-form="master" class="col" style="gap:14px"><div class="field"><label class="label" for="m-nama">Nama jurusan <span class="req">*</span></label><input class="input" id="m-nama" name="nama" value="' + esc(x ? x.nama : '') + '" maxlength="60" placeholder="mis. Teknik Komputer dan Jaringan"><div class="hint">Nama tidak boleh mengandung koma. Mengganti nama otomatis memperbarui siswa, penugasan guru &amp; ujian terkait.</div></div><button class="sr" type="submit">Simpan</button></form>'
    : '<form data-form="master" class="col" style="gap:14px"><div class="field"><label class="label" for="m-nama">Nama mata pelajaran <span class="req">*</span></label><input class="input" id="m-nama" name="nama" value="' + esc(x ? x.nama : '') + '" maxlength="80" placeholder="mis. IPAS"></div><div class="field"><span class="label">Guru pengampu</span>' + (guru.length ? '<div class="chips">' + guru.map(g => '<label class="chip' + (x && csv(x.guruIds).indexOf(g.id) >= 0 ? ' on' : '') + '"><input type="checkbox" class="multi sr" name="guruIds" value="' + g.id + '" data-ch="chipTog"' + (x && csv(x.guruIds).indexOf(g.id) >= 0 ? ' checked' : '') + '>' + esc(g.nama) + '</label>').join('') + '</div>' + guru.map(g => gkBlock(g, x)).join('') : '<div class="muted small">Belum ada guru aktif. Tambahkan guru di menu Pengguna.</div>') + '<div class="hint">Guru hanya dapat mengelola soal &amp; ujian pada mapel yang ditugaskan.</div></div><button class="sr" type="submit">Simpan</button></form>';
  openModal({ title: (x ? 'Ubah ' : 'Tambah ') + (k === 'kelas' ? 'Kelas' : k === 'jurusan' ? 'Jurusan' : 'Mata Pelajaran'), icon: k === 'mapel' ? 'book' : 'cap', size: 'sm', body: body, foot: '<button class="btn btn-outline" data-a="mClose">Batal</button><button class="btn btn-primary" data-a="masterSave" data-k="' + k + '" data-id="' + (x ? x.id : '') + '">' + ic('check', 's16') + 'Simpan</button>' });
}
CHG.chipTog = el => { el.parentElement.classList.toggle('on', el.checked); if (el.name === 'guruIds') { const b = el.closest('.modal-back').querySelector('.gk-box[data-g="' + el.value + '"]'); if (b) b.style.display = el.checked ? '' : 'none'; } };
SUB.master = () => { const b = $('[data-a=masterSave]'); b && b.click(); };
function gkCollect(m, gids) { const o = {}; gids.forEach(g => { const pick = a => Array.from(m.querySelectorAll('input[' + a + '="' + g + '"]:checked')).map(i => i.value); const k = pick('data-gk'), jr = pick('data-gj'); if (k.length || jr.length) o[g] = { k: k, j: jr }; }); return o; }
ACT.masterSave = async el => {
  const m = el.closest('.modal-back'), v = formVals(m), k = el.dataset.k, id = el.dataset.id;
  if (!v.nama.trim()) { setErr(m, 'nama', 'Nama wajib diisi.'); return; }
  const rec = k === 'kelas' ? { id: id || uid(), nama: v.nama.trim(), waliKelas: (v.waliKelas || '').trim() } : k === 'jurusan' ? { id: id || uid(), nama: v.nama.trim() } : { id: id || uid(), nama: v.nama.trim(), guruIds: (v.guruIds || []).join(','), guruKelas: JSON.stringify(gkCollect(m, v.guruIds || [])) };
  if (k !== 'mapel' && rec.nama.indexOf(',') >= 0) { setErr(m, 'nama', 'Nama ' + masterNoun(k) + ' tidak boleh mengandung koma.'); return; }
  const dup = masterArr(k).some(x => x.id !== rec.id && x.nama.toLowerCase() === rec.nama.toLowerCase());
  if (dup) { setErr(m, 'nama', 'Nama sudah ada.'); return; }
  const oldName = (k === 'kelas' || k === 'jurusan') && id ? (masterArr(k).find(x => x.id === id) || {}).nama : null;
  const oldJur = k === 'jurusan' ? oldName : null;
  m._h.close();
  const repaint = () => { if (cur.name === 'master') go('master', {}, { keep: true }); };
  try {
    await saveEntity(k, rec, { after: repaint });
    if (oldJur && oldJur !== rec.nama) { await refreshBoot(true, ['users', 'ujian', 'mapel', 'jurusan', 'guru']); repaint(); }
    else if (oldName && k === 'kelas' && oldName !== rec.nama) { S.users.forEach(u => { if (u.kelas === oldName) u.kelas = rec.nama; }); S.ujian.forEach(u => { u.kelas = csv(u.kelas).map(x => x === oldName ? rec.nama : x).join(','); }); repaint(); }
    ok('Tersimpan', rec.nama);
  } catch (e) { /* sudah ditangani */ }
};
ACT.delMaster = async el => {
  const k = el.dataset.k, x = masterArr(k).find(y => y.id === el.dataset.id); if (!x) return;
  if (await confirmBox({ title: 'Hapus ' + masterNoun(k) + '?', danger: true, ok: 'Hapus', html: '<b>' + esc(x.nama) + '</b> akan dihapus. Data yang masih memakainya akan menolak penghapusan.' }))
    deleteEntity(k, [x.id], { after: () => { if (cur.name === 'master') go('master', {}, { keep: true }); } }).catch(() => { });
};

/* ---------- Salin siswa ke tahun pelajaran baru ---------- */
const naikKelas = n => { const m = /^(XII|XI|X)(.*)$/.exec(n); if (!m) return ''; const nx = { X: 'XI', XI: 'XII', XII: '' }[m[1]]; if (!nx) return ''; const t = nx + m[2]; return S.kelas.some(k => k.nama === t) ? t : ''; };
function cpMap(dari) {
  const sis = S.users.filter(u => u.role === 'siswa' && u.tahun === dari && u.status === 'aktif'), ks = Array.from(new Set(sis.map(u => u.kelas))).sort();
  if (!ks.length) return '<div class="muted small">Tidak ada siswa aktif pada tahun ' + esc(dari) + '.</div>';
  return '<div class="small muted mb8">Pilih kelas tujuan untuk tiap kelas asal. Biarkan kosong jika tidak dibawa (lulus/keluar).</div><div class="col" style="gap:8px">' + ks.map(k => '<div class="row g12"><span class="tag" style="min-width:64px;justify-content:center">' + esc(k) + '</span>' + ic('arrowr', 's16') + '<select class="select grow" data-cpk="' + esc(k) + '" aria-label="Kelas tujuan ' + esc(k) + '"><option value="">— tidak dibawa (lulus/keluar) —</option>' + S.kelas.map(c => '<option' + (c.nama === naikKelas(k) ? ' selected' : '') + '>' + esc(c.nama) + '</option>').join('') + '</select><span class="muted xs" style="min-width:60px">' + sis.filter(u => u.kelas === k).length + ' siswa</span></div>').join('') + '</div>';
}
ACT.usrCopy = () => {
  const yrs = taAll(), withS = Array.from(new Set(S.users.filter(u => u.role === 'siswa' && u.tahun).map(u => u.tahun))).sort().reverse();
  if (yrs.length < 2 || !withS.length) { toast('warn', 'Belum bisa menyalin', 'Tambahkan tahun pelajaran baru di menu Pengaturan, dan pastikan ada siswa di tahun sebelumnya.'); return; }
  const ke = tv() || S.cfg.tahunAjaran, dari = withS.filter(t => t !== ke)[0] || withS[0];
  openModal({
    title: 'Salin Siswa ke Tahun Pelajaran Baru', icon: 'layers', size: 'md', sticky: true,
    body: '<div class="grid g2"><div class="field"><label class="label" for="cp-from">Dari tahun pelajaran</label><select class="select" id="cp-from" data-ch="cpFrom">' + withS.map(t => '<option' + (t === dari ? ' selected' : '') + '>' + esc(t) + '</option>').join('') + '</select></div><div class="field"><label class="label" for="cp-to">Ke tahun pelajaran</label><select class="select" id="cp-to">' + yrs.map(t => '<option' + (t === ke ? ' selected' : '') + '>' + esc(t) + '</option>').join('') + '</select></div></div><div class="mt16" id="cp-map">' + cpMap(dari) + '</div><div class="callout mt16">' + ic('info') + '<div class="small">Nama, NIS, dan PIN siswa tetap sama; hanya kelas dan tahun yang berubah. Data tahun sebelumnya tidak dihapus dan tetap bisa dilihat lewat filter tahun.</div></div>',
    foot: '<button class="btn btn-outline" data-a="mClose">Batal</button><button class="btn btn-primary" id="cp-go" data-a="cpGo">' + ic('layers', 's16') + 'Salin Siswa</button>'
  });
};
CHG.cpFrom = el => { const m = $('#cp-map'); if (m) m.innerHTML = cpMap(el.value); };
ACT.cpGo = async el => {
  const dari = $('#cp-from').value, ke = $('#cp-to').value, map = {};
  $$('[data-cpk]').forEach(s => { map[s.dataset.cpk] = s.value; });
  if (dari === ke) { toast('warn', 'Tahun sama', 'Pilih tahun tujuan yang berbeda.'); return; }
  if (!Object.keys(map).some(k => map[k])) { toast('warn', 'Belum ada kelas tujuan', 'Pilih kelas tujuan untuk minimal satu kelas.'); return; }
  el.disabled = true; el.textContent = 'Menyalin…';
  try {
    const r = await call('apiSalinSiswa', dari, ke, map); const m = el.closest('.modal-back'); m && m._h && m._h.close();
    UI.tv = ke; await refreshBoot(true); ok(r.dibuat + ' siswa disalin ke ' + ke, (r.dilewati ? r.dilewati + ' sudah ada. ' : '') + (r.tanpaKelas ? r.tanpaKelas + ' tidak dibawa.' : ''));
  } catch (e) { el.disabled = false; el.textContent = 'Salin Siswa'; fail(e, 'Gagal menyalin siswa'); }
};

/* ==== 55-staff-c ==== */
/* =====================================================================
 * Halaman staf (3): Database Hasil, Laporan (Excel/PDF), Statistik, Pengaturan, Bantuan
 * ===================================================================== */
/** Siswa yang sedang TERKUNCI (belum punya hasil) — hanya untuk tabel Database Hasil, tidak ikut statistik/ekspor. */
function lockedFilter(f) {
  if (f.st || f.esai) return [];
  const q = (f.q || '').toLowerCase();
  return (S.hasilLocked || []).filter(r => (!tv() || !r.tahun || r.tahun === tv()) && (!q || (r.siswa + ' ' + r.nis).toLowerCase().indexOf(q) >= 0) && (!f.kelas || r.kelas === f.kelas) && (!f.mapelId || r.mapelId === f.mapelId) && (!f.ujianId || r.ujianId === f.ujianId));
}
function hasilFilter(f) {
  const q = (f.q || '').toLowerCase(), kkm = S.cfg.kkm, from = f.from ? new Date(f.from + 'T00:00:00').getTime() : 0, to = f.to ? new Date(f.to + 'T00:00:00').getTime() + 86400000 : 0;
  return (S.hasil || []).filter(r => {
    const t = new Date(r.waktuSelesai).getTime();
    return (!tv() || !r.tahun || r.tahun === tv()) && (!q || (r.siswa + ' ' + r.nis).toLowerCase().indexOf(q) >= 0) && (!f.kelas || r.kelas === f.kelas) && (!f.mapelId || r.mapelId === f.mapelId) && (!f.ujianId || r.ujianId === f.ujianId) &&
      (!f.st || (f.st === 'lulus' ? r.skor >= kkm : r.skor < kkm)) && (!f.esai || r.esaiPending > 0) && (!from || t >= from) && (!to || t < to);
  });
}
const integrity = r => r.status === 'terkunci' ? ['Terkunci', 'p-err', 'lock'] : r.pelanggaran >= 2 ? [r.pelanggaran + '× Pelanggaran', 'p-err', 'warn'] : r.pelanggaran ? [r.pelanggaran + '× Peringatan', 'p-peach', 'warn'] : ['Bersih', 'p-ok', 'shield'];
const integPill = r => { const x = integrity(r); return '<span class="pill ' + x[1] + '">' + ic(x[2], 's14') + x[0] + '</span>'; };
const statusPill = r => r.status === 'terkunci' ? '<span class="pill p-err">Terkunci</span>' : r.esaiPending ? '<span class="pill p-warn">Menunggu esai</span>' : r.skor >= S.cfg.kkm ? '<span class="pill p-ok">LULUS</span>' : '<span class="pill p-peach">REMEDIAL</span>';
const stats = rows => {
  const s = rows.map(r => r.skor);
  return { n: rows.length, avg: s.length ? r1(avg(s)) : 0, max: s.length ? Math.max.apply(null, s) : 0, min: s.length ? Math.min.apply(null, s) : 0, lulus: rows.filter(r => r.skor >= S.cfg.kkm).length, benar: sum(rows.map(r => r.benar)), salah: sum(rows.map(r => r.salah)), kosong: sum(rows.map(r => r.kosong)) };
};
const dist = rows => { const k = S.cfg.kkm; return { a: rows.filter(r => r.skor >= 90).length, b: rows.filter(r => r.skor >= 80 && r.skor < 90).length, c: rows.filter(r => r.skor >= k && r.skor < 80).length, d: rows.filter(r => r.skor < k).length }; };
const loadingBox = '<div class="sk" style="height:160px"></div>';

/* ---------- Database Hasil ---------- */
ROUTES.hasil = {
  nav: 'hasil',
  render() {
    const f = UI.hasil = UI.hasil || { q: '', kelas: '', mapelId: '', ujianId: '', st: '', esai: false };
    const rows = S.hasil ? hasilFilter(f) : [], st = stats(rows), pend = S.hasil ? S.hasil.filter(r => r.esaiPending > 0).length : 0;
    return pageHead('Database Hasil Ujian', 'Seluruh hasil ujian siswa, lengkap dengan nilai, durasi, dan integritas.', '<button class="btn btn-outline" data-a="hasilX"' + (S.hasil ? '' : ' disabled') + '>' + ic('sheet', 's16') + 'Ekspor Excel</button><button class="btn btn-primary" data-a="nav" data-r="laporan">' + ic('file', 's16') + 'Buka Laporan</button>') +
      '<div class="grid g3">' + statCard('lav', 'Total Hasil', S.hasil ? fNum(st.n) : '–', 'Sesuai filter aktif', 'db') + statCard('peach', 'Rata-rata', S.hasil ? fScore(st.avg) : '–', st.n ? Math.round(st.lulus / st.n * 100) + '% lulus KKM ' + S.cfg.kkm : '—', 'chart') + statCard('mint', 'Esai Menunggu Nilai', S.hasil ? fNum(pend) : '–', pend ? 'Perlu penilaian guru' : 'Semua sudah dinilai', 'pencil') + '</div>' +
      '<div class="filters mt16">' + tvSelect() + '<div class="input-ic grow">' + ic('search') + '<input class="input" data-in="hsF" data-f="q" value="' + esc(f.q) + '" placeholder="Cari nama atau NIS siswa…" aria-label="Cari siswa"></div>' +
      '<select class="select" style="width:auto" data-ch="hsF" data-f="ujianId" aria-label="Filter ujian"><option value="">Semua Ujian</option>' + S.ujian.map(u => '<option value="' + u.id + '"' + (f.ujianId === u.id ? ' selected' : '') + '>' + esc(u.nama) + '</option>').join('') + '</select>' +
      '<select class="select" style="width:auto" data-ch="hsF" data-f="kelas" aria-label="Filter kelas">' + kelasOptions(f.kelas, 'Semua Kelas') + '</select><select class="select" style="width:auto" data-ch="hsF" data-f="mapelId" aria-label="Filter mapel">' + mapelOptions(f.mapelId, 'Semua Mapel') + '</select>' +
      '<select class="select" style="width:auto" data-ch="hsF" data-f="st" aria-label="Filter status"><option value="">Semua Status</option><option value="lulus"' + (f.st === 'lulus' ? ' selected' : '') + '>Lulus</option><option value="remedial"' + (f.st === 'remedial' ? ' selected' : '') + '>Remedial</option></select>' +
      '<label class="chk"><input type="checkbox" class="cb" data-ch="hsEsai"' + (f.esai ? ' checked' : '') + '> Esai belum dinilai</label></div>' +
      '<div id="hs-locked">' + lockedBanner() + '</div><div id="tbl-hasil">' + (S.hasil ? '' : skeleton(3)) + '</div>';
  },
  mount() {
    const A = can('admin', 'guru');
    regTable('hasil', {
      per: 10, id: r => r.id, key: JSON.stringify(UI.hasil), unit: 'hasil', rows: () => lockedFilter(UI.hasil).concat(hasilFilter(UI.hasil).sort((a, b) => new Date(b.waktuSelesai) - new Date(a.waktuSelesai))),
      empty: { icon: 'db', title: 'Belum ada hasil', msg: 'Hasil muncul setelah siswa menyelesaikan ujian atau filter diubah.' },
      cols: [
        { h: 'Siswa', c: r => '<div class="person">' + avatar(r.siswa) + '<div><b>' + esc(r.siswa) + '</b><span class="muted xs">NIS ' + esc(r.nis) + ' · ' + esc(r.kelas) + '</span></div></div>' },
        { h: 'Ujian', c: r => '<b>' + esc(r.ujian) + '</b><div class="muted xs">' + esc(r.mapel) + '</div>' },
        { h: 'Nilai', c: r => r.locked ? '<span class="muted">–</span>' : scorePill(r.skor) },
        { h: 'B / S / K', c: r => r.locked ? '<span class="muted">–</span>' : '<span class="tnum"><b style="color:var(--ok-t)">' + r.benar + '</b> / <b style="color:var(--err)">' + r.salah + '</b> / ' + r.kosong + '</span>' },
        { h: 'Integritas', c: r => integPill(r) },
        { h: 'Status', c: r => statusPill(r) },
        { h: 'Durasi', c: r => r.locked ? '<span class="muted">–</span>' : '<span class="tnum">' + fDur(r.durasiDetik) + '</span>' },
        { h: 'Selesai', c: r => r.locked ? '<span class="muted xs">Belum selesai</span>' : fDT(r.waktuSelesai) },
        A ? { h: '<div class="ta-r">Aksi</div>', c: r => r.locked ? '<div class="act"><button class="btn btn-primary btn-sm" data-a="hsBuka" data-id="' + r.id + '">' + ic('unlock', 's14') + 'Buka Akses</button><button class="btn btn-outline btn-sm" data-a="hsAkhiri" data-id="' + r.id + '">Akhiri</button></div>' : '<div class="act"><button class="btn btn-outline btn-sm" data-a="hsPrev" data-id="' + r.id + '" title="Lihat jawaban pilihan ganda: benar &amp; salah">' + ic('checks', 's14') + 'Preview</button>' + (r.esaiPending ? '<button class="btn btn-soft btn-sm" data-a="nilaiEsai" data-id="' + r.id + '">' + ic('pencil', 's14') + 'Nilai Esai</button>' : '<button class="btn-ic sm" data-a="nilaiEsai" data-id="' + r.id + '" title="Lihat jawaban esai" aria-label="Lihat esai">' + ic('eye', 's16') + '</button>') + '</div>' } : null
      ].filter(Boolean)
    });
    if (S.hasil) drawTable('hasil'); else { ensureHasil(); }
  }
};
function lockedBanner() { const n = lockedFilter(UI.hasil || {}).length; return n ? '<div class="callout warn mt16">' + ic('lock') + '<div><strong>' + n + ' siswa terkunci</strong> dan belum menyelesaikan ujian. Klik <strong>Buka Akses</strong> agar ia dapat melanjutkan (jawaban tersimpan, hitungan pelanggaran diulang dari 0), atau <strong>Akhiri</strong> untuk mengumpulkan jawabannya sekarang.</div></div>' : ''; }
const hsRedraw = () => { const lb = $('#hs-locked'); if (lb) lb.innerHTML = lockedBanner(); if (S.hasil && TBL.hasil) { TBL.hasil.key = JSON.stringify(UI.hasil) + (S.hasilLocked || []).length; drawTable('hasil'); } };
async function hsAksi(el, aksi) {
  const r = (S.hasilLocked || []).find(x => x.id === el.dataset.id); if (!r) return;
  if (aksi === 'akhiri' && !await confirmBox({ title: 'Akhiri ujian ' + r.siswa + '?', msg: 'Jawaban yang sudah tersimpan akan dikumpulkan dan dinilai. Siswa tidak dapat melanjutkan lagi.', ok: 'Akhiri' })) return;
  el.disabled = true;
  try {
    await call('apiPesertaAksi', r.ujianId, r.siswaId, aksi);
    S.hasilLocked = S.hasilLocked.filter(x => x.id !== r.id);
    ok(aksi === 'buka' ? 'Akses dibuka kembali' : 'Ujian diakhiri', r.siswa + (aksi === 'buka' ? ' dapat melanjutkan ujian.' : ' — jawaban dikumpulkan.'));
    S.hasilAt = 0; hsRedraw();
    if (aksi === 'akhiri') loadHasil(true).then(() => softRefresh()).catch(() => { });
  } catch (e) { el.disabled = false; fail(e, 'Aksi gagal'); }
}
ACT.hsBuka = el => hsAksi(el, 'buka');
ACT.hsAkhiri = el => hsAksi(el, 'akhiri');
INP.hsF = debounce(el => { UI.hasil[el.dataset.f] = el.value; hsRedraw(); }, 140);
CHG.hsF = el => { UI.hasil[el.dataset.f] = el.value; hsRedraw(); };
CHG.hsEsai = el => { UI.hasil.esai = el.checked; hsRedraw(); };
ACT.hasilX = () => exportNilaiXlsx(hasilFilter(UI.hasil), 'database-hasil-ujian.xlsx', {});
const HP = { d: null, only: false };
function hpHtml() {
  const d = HP.d, grid = d.items.map(it => '<button class="qn hp-' + it.status + '" data-a="hpGo" data-no="' + it.no + '" title="No. ' + it.no + ': ' + it.status + '">' + it.no + '</button>').join('');
  const list = d.items.filter(it => !HP.only || it.status !== 'benar');
  return '<div class="row wrap g8" style="margin-bottom:10px"><span class="pill p-ok">Benar ' + d.benar + '</span><span class="pill p-err">Salah ' + d.salah + '</span><span class="pill">Kosong ' + d.kosong + '</span><label class="chk" style="display:flex;gap:8px;align-items:center;cursor:pointer;margin-left:auto"><input type="checkbox" data-ch="hpOnly"' + (HP.only ? ' checked' : '') + '> Hanya yang salah / kosong</label></div>' +
    '<div class="qnav-row row wrap g8" style="margin-bottom:6px">' + grid + '</div><div class="xs muted" style="margin-bottom:14px"><span class="hp-key hp-benar"></span> benar &nbsp; <span class="hp-key hp-salah"></span> salah &nbsp; <span class="hp-key hp-kosong"></span> kosong · nomor mengikuti urutan soal pada ujian</div>' +
    (list.length ? list.map(it => '<section class="qcard" id="hp-q' + it.no + '" style="margin-bottom:12px"><div class="q-meta"><span class="q-no">Soal No. ' + it.no + '</span><span class="pill ' + (it.status === 'benar' ? 'p-ok' : it.status === 'salah' ? 'p-err' : '') + '">' + (it.status === 'benar' ? 'Benar' : it.status === 'salah' ? 'Salah' : 'Tidak dijawab') + '</span>' + (it.ragu ? '<span class="tag peach">Ragu-ragu</span>' : '') + '<span class="muted small" style="margin-left:auto">Jawaban siswa: <b>' + esc(it.jawaban || '–') + '</b> · Kunci: <b>' + esc(it.kunci || '–') + '</b></span></div>' +
      qBody(it, '<div class="opts">' + LETTERS.filter(L => it.opsi[L]).map(L => { const key = it.kunci === L, mine = it.jawaban === L; return '<div class="opt' + (key ? ' sel' : '') + (mine && !key ? ' hp-wrong' : '') + '" style="cursor:default"><span class="let">' + L + '</span><div class="grow rich">' + rich(it.opsi[L]) + '</div>' + (key ? '<span class="small" style="color:var(--ok-t);white-space:nowrap">✓ Kunci</span>' : '') + (mine ? '<span class="small" style="white-space:nowrap;color:' + (key ? 'var(--ok-t)' : '#b91c1c') + '">' + (key ? '· Dipilih siswa' : '✗ Dipilih siswa') + '</span>' : '') + '</div>'; }).join('') + '</div>', 'Gambar soal') + '</section>').join('') : '<div class="callout ok">' + ic('checkc') + '<div>Semua jawaban pilihan ganda benar.</div></div>');
}
ACT.hsPrev = async el => {
  const r = S.hasil.find(x => x.id === el.dataset.id); if (!r) return;
  const h = openModal({ title: 'Preview Jawaban Siswa', sub: r.siswa + ' · ' + r.ujian, size: 'lg', icon: 'eye', sticky: true, body: '<div class="sk" style="height:160px"></div>', foot: '<button class="btn btn-primary" data-a="mClose">Tutup</button>' });
  try {
    const d = await call('apiJawabanPG', r.id);
    if (!d.items.length) { h.set(emptyState({ icon: 'checkc', title: 'Tidak ada soal pilihan ganda', msg: 'Ujian ini hanya berisi soal esai.' })); return; }
    HP.d = d; HP.only = false; h.set(hpHtml()); loadKatex(); upgradeMath(h.el);
  } catch (e) { h.close(); fail(e, 'Gagal memuat jawaban'); }
};
CHG.hpOnly = el => { HP.only = el.checked; const h = topModal(); if (h && HP.d) { h.set(hpHtml()); upgradeMath(h.el); } };
ACT.hpGo = el => { const t = $('#hp-q' + el.dataset.no); if (t) t.scrollIntoView({ behavior: 'smooth', block: 'start' }); else { HP.only = false; const h = topModal(); h.set(hpHtml()); upgradeMath(h.el); const t2 = $('#hp-q' + el.dataset.no); t2 && t2.scrollIntoView({ block: 'start' }); } };
ACT.nilaiEsai = async el => {
  const r = S.hasil.find(x => x.id === el.dataset.id); if (!r) return;
  const h = openModal({ title: 'Penilaian Esai', sub: r.siswa + ' · ' + r.ujian, size: 'lg', icon: 'pencil', sticky: true, body: '<div class="sk" style="height:160px"></div>', foot: '<button class="btn btn-outline" data-a="mClose">Tutup</button>' });
  try {
    const d = await call('apiDetailHasil', r.id);
    if (!d.items.length) { h.set(emptyState({ icon: 'checkc', title: 'Tidak ada soal esai', msg: 'Ujian ini hanya berisi soal pilihan ganda.' })); return; }
    const A = can('admin', 'guru');
    h.set('<div class="callout" style="margin-bottom:12px">' + ic('info') + '<div>Skor akhir saat ini <b>' + fScore(d.skor) + '</b> (PG ' + d.poinPG + ' + esai ' + d.poinEsai + ' dari ' + d.poinMaks + ' poin).</div></div>' + d.items.map((it, i) => '<div class="panel" style="margin-bottom:12px"><div class="row between wrap"><b>Soal ' + (i + 1) + '</b><span class="tag peach">Maks ' + it.bobot + ' poin</span></div><div class="rich mt8">' + rich(it.teks) + '</div>' + (it.gambar ? '<div class="q-img mt8"><img class="q-pic" src="' + esc(it.gambar) + '" alt="Gambar soal" referrerpolicy="no-referrer" style="max-width:100%;height:auto;cursor:zoom-in" data-a="imgZoom" data-src="' + esc(it.gambar) + '"></div>' : '') + (it.pedoman ? '<div class="callout ok mt8" style="padding:8px 12px">' + ic('checkc', 's16') + '<div class="small"><b>Pedoman</b>' + esc(it.pedoman) + '</div></div>' : '') + '<div class="mt12 small muted">Jawaban siswa</div><div class="panel mt8" style="background:var(--surface);white-space:pre-wrap">' + (esc(it.jawaban) || '<span class="muted">(tidak dijawab)</span>') + '</div><div class="row g8 mt12"><label class="label" for="es' + i + '">Nilai (0–' + it.bobot + ')</label><input class="input" id="es' + i + '" type="number" min="0" max="' + it.bobot + '" step="0.5" style="width:110px" data-sid="' + it.soalId + '" value="' + (it.nilai === null ? '' : it.nilai) + '"' + (A ? '' : ' disabled') + '></div></div>').join(''));
    loadKatex(); upgradeMath(h.el);
    if (A) h.el.querySelector('.modal-foot').innerHTML = '<button class="btn btn-outline" data-a="mClose">Batal</button><button class="btn btn-primary" id="es-save">' + ic('check', 's16') + 'Simpan Nilai</button>';
    const sv = $('#es-save', h.el); if (sv) sv.onclick = async () => {
      const map = {}; $$('input[data-sid]', h.el).forEach(i => { if (i.value !== '') map[i.dataset.sid] = Number(i.value); });
      sv.disabled = true;
      try { const x = await call('apiNilaiEsai', r.id, map); r.skor = x.skor; r.esaiPending = x.esaiPending; h.close(); ok('Nilai esai disimpan', 'Skor akhir ' + fScore(x.skor)); softRefresh(); } catch (e) { sv.disabled = false; fail(e); }
    };
  } catch (e) { h.close(); fail(e, 'Gagal memuat esai'); }
};

/* ---------- Ekspor Excel & PDF ---------- */
function filterMeta(f) {
  const m = [];
  const uj = f.ujianId ? ujianById(f.ujianId) : null;
  m.push(['Ujian', uj ? uj.nama : 'Semua ujian']); m.push(['Mata pelajaran', f.mapelId ? mapelName(f.mapelId) : 'Semua mapel']); m.push(['Kelas', f.kelas || 'Semua kelas']);
  m.push(['Periode', (f.from || f.to) ? (f.from ? fDate(f.from) : '…') + ' s.d. ' + (f.to ? fDate(f.to) : '…') : 'Semua tanggal']); m.push(['KKM', String(S.cfg.kkm)]);
  return m;
}
function exportNilaiXlsx(rows, name, f) {
  if (!rows.length) { toast('warn', 'Tidak ada data', 'Ubah filter agar ada hasil yang dapat diekspor.'); return; }
  const st = stats(rows), kkm = S.cfg.kkm, sorted = rows.slice().sort((a, b) => a.kelas.localeCompare(b.kelas) || a.siswa.localeCompare(b.siswa));
  const meta = filterMeta(f || {});
  const rek = [[{ v: 'LAPORAN HASIL UJIAN — ' + (S.cfg.school || S.cfg.appName), s: 2 }], [{ v: 'Dibuat ' + fDT(new Date().toISOString()) + ' oleh ' + S.user.nama, s: 0 }]].concat(meta.map(m => [LBL(m[0]), { v: m[1], s: 4 }])).concat([[], ['No', 'NIS', 'Nama Siswa', 'Kelas', 'Mata Pelajaran', 'Ujian', 'Benar', 'Salah', 'Kosong', 'Nilai', 'Status', 'Pelanggaran', 'Durasi (menit)', 'Selesai'].map(H1)]);
  sorted.forEach((r, i) => rek.push([{ v: i + 1, s: 7 }, TD(String(r.nis)), TD(r.siswa), TD(r.kelas), TD(r.mapel), TD(r.ujian), TD(r.benar), TD(r.salah), TD(r.kosong), TD(r.skor), TD(r.skor >= kkm ? 'Lulus' : 'Remedial'), TD(r.pelanggaran), TD(r2(r.durasiDetik / 60)), TD(fDT(r.waktuSelesai))]));
  const hdrRow = 2 + meta.length + 1;
  const ringkas = [[{ v: 'RINGKASAN', s: 2 }], [], ['Indikator', 'Nilai'].map(H1), [LBL('Jumlah peserta'), TD(st.n)], [LBL('Rata-rata'), TD(st.avg)], [LBL('Tertinggi'), TD(st.max)], [LBL('Terendah'), TD(st.min)], [LBL('Lulus (≥ KKM ' + kkm + ')'), TD(st.lulus)], [LBL('Remedial'), TD(st.n - st.lulus)], [LBL('Total benar / salah / kosong'), TD(st.benar + ' / ' + st.salah + ' / ' + st.kosong)], [], ['Kelas', 'Peserta', 'Rata-rata', 'Tertinggi', 'Terendah', 'Lulus', '% Lulus'].map(H1)];
  Array.from(new Set(rows.map(r => r.kelas))).sort().forEach(k => { const x = stats(rows.filter(r => r.kelas === k)); ringkas.push([TD(k), TD(x.n), TD(x.avg), TD(x.max), TD(x.min), TD(x.lulus), TD(Math.round(x.lulus / x.n * 100))]); });
  downloadBlob(xlsxBlob([{ name: 'Rekap Nilai', freeze: hdrRow, widths: [6, 14, 28, 12, 20, 28, 8, 8, 8, 9, 11, 12, 14, 20], rows: rek }, { name: 'Ringkasan', widths: [30, 12, 12, 12, 12, 10, 10], rows: ringkas }]), name);
}
function exportNilaiPdf(rows, name, f, title) {
  if (!rows.length) { toast('warn', 'Tidak ada data', 'Ubah filter agar ada hasil yang dapat diekspor.'); return; }
  const st = stats(rows), kkm = S.cfg.kkm, sorted = rows.slice().sort((a, b) => a.kelas.localeCompare(b.kelas) || a.siswa.localeCompare(b.siswa));
  try {
    const blob = pdfReport({
      title: title || 'Laporan Hasil Ujian', subtitle: (S.cfg.school || S.cfg.appName) + (S.cfg.tahunAjaran ? ' · TA ' + S.cfg.tahunAjaran : ''), meta: filterMeta(f || {}).concat([['Dicetak', fDT(new Date().toISOString()) + ' oleh ' + S.user.nama]]),
      cards: [{ l: 'Peserta', v: String(st.n), fill: '#EDE9FE' }, { l: 'Rata-rata', v: fScore(st.avg), fill: '#E3F6EE' }, { l: 'Tertinggi / Terendah', v: fScore(st.max) + ' / ' + fScore(st.min), fill: '#FFEDE0' }, { l: 'Lulus KKM ' + kkm, v: st.lulus + ' (' + Math.round(st.lulus / st.n * 100) + '%)', fill: '#EDE9FE' }],
      columns: [{ h: 'No', w: 24, align: 'center' }, { h: 'NIS', w: 62 }, { h: 'Nama Siswa', w: 150, bold: true }, { h: 'Kelas', w: 56 }, { h: 'Mapel', w: 90 }, { h: 'Ujian', w: 150 }, { h: 'B', w: 28, align: 'center' }, { h: 'S', w: 28, align: 'center' }, { h: 'K', w: 28, align: 'center' }, { h: 'Nilai', w: 42, align: 'right', bold: true }, { h: 'Status', w: 56, align: 'center' }, { h: 'Pelanggaran', w: 56, align: 'center' }],
      rows: sorted.map((r, i) => { const row = [String(i + 1), String(r.nis), r.siswa, r.kelas, r.mapel, r.ujian, String(r.benar), String(r.salah), String(r.kosong), fScore(r.skor), r.skor >= kkm ? 'Lulus' : 'Remedial', String(r.pelanggaran)]; row.colors = { 9: r.skor >= kkm ? '#047857' : '#B45309', 10: r.skor >= kkm ? '#047857' : '#B45309' }; return row; }),
      footer: (S.cfg.appName || 'CBT Online') + ' — dokumen dibuat otomatis'
    });
    downloadBlob(blob, name);
  } catch (e) { fail(e, 'Gagal membuat PDF'); }
}

/* ---------- Laporan ---------- */
const LAP_DEF = () => ({ q: '', kelas: '', mapelId: '', ujianId: '', from: '', to: '', st: '' });
ROUTES.laporan = {
  nav: 'laporan',
  render() {
    const f = UI.lap = UI.lap || LAP_DEF(), rows = S.hasil ? hasilFilter(f) : [], st = stats(rows), kkm = S.cfg.kkm, ds = dist(rows), N = st.n || 1;
    const chips = []; if (tv()) chips.push('TP ' + tv()); if (f.ujianId) chips.push('Ujian: ' + (ujianById(f.ujianId) || {}).nama); if (f.mapelId) chips.push('Mapel: ' + mapelName(f.mapelId)); if (f.kelas) chips.push('Kelas: ' + f.kelas); if (f.from || f.to) chips.push('Tanggal: ' + (f.from || '…') + ' → ' + (f.to || '…')); if (f.q) chips.push('Cari: ' + f.q);
    const byKelas = Array.from(new Set(rows.map(r => r.kelas))).sort().map(k => { const x = stats(rows.filter(r => r.kelas === k)); return { label: k, sub: x.n + ' siswa', val: x.avg, txt: fScore(x.avg), color: x.avg >= kkm ? CL.teal : CL.amber, n: x.n, lulus: x.lulus }; });
    const best = byKelas.slice().sort((a, b) => b.val - a.val)[0], bestL = byKelas.slice().sort((a, b) => b.lulus / b.n - a.lulus / a.n)[0];
    const clean = rows.filter(r => !r.pelanggaran).length, warn = rows.filter(r => r.pelanggaran > 0 && r.status !== 'terkunci' && r.pelanggaran < 2).length, bad = rows.filter(r => r.status === 'terkunci' || r.pelanggaran >= 2).length;
    return '<div class="page-head"><div class="grow"><div class="crumb">Management' + ic('right', 's14') + '<span>Laporan &amp; Hasil Nilai</span></div><h1>Laporan Hasil Ujian &amp; Rekapitulasi Nilai</h1><p>Rekap nilai peserta, analisis kelulusan, audit integritas, dan unduh berkas laporan resmi (Excel &amp; PDF).</p></div><div class="row wrap g8"><button class="btn btn-outline" data-a="lapX"' + (rows.length ? '' : ' disabled') + '>' + ic('sheet', 's16') + 'Unduh Excel (.xlsx)</button><button class="btn btn-primary" data-a="lapP"' + (rows.length ? '' : ' disabled') + '>' + ic('file', 's16') + 'Unduh PDF</button></div></div>' +
      '<div class="card card-p"><div class="grid g4" style="grid-template-columns:repeat(auto-fit,minmax(190px,1fr))"><div class="field"><label class="label">Tahun pelajaran</label>' + tvSelect() + '</div><div class="field"><label class="label" for="l-uj">Nama paket ujian</label><select class="select" id="l-uj" data-ch="lapF" data-f="ujianId"><option value="">Semua ujian</option>' + S.ujian.map(u => '<option value="' + u.id + '"' + (f.ujianId === u.id ? ' selected' : '') + '>' + esc(u.nama) + '</option>').join('') + '</select></div>' +
      '<div class="field"><label class="label" for="l-mp">Mata pelajaran</label><select class="select" id="l-mp" data-ch="lapF" data-f="mapelId">' + mapelOptions(f.mapelId, 'Semua mapel') + '</select></div><div class="field"><label class="label" for="l-kl">Kelas</label><select class="select" id="l-kl" data-ch="lapF" data-f="kelas">' + kelasOptions(f.kelas, 'Semua kelas') + '</select></div>' +
      '<div class="field"><label class="label" for="l-fr">Dari tanggal</label><input class="input" type="date" id="l-fr" data-ch="lapF" data-f="from" value="' + esc(f.from) + '"></div><div class="field"><label class="label" for="l-to">Sampai tanggal</label><input class="input" type="date" id="l-to" data-ch="lapF" data-f="to" value="' + esc(f.to) + '"></div><div class="field"><label class="label" for="l-q">Cari siswa / NIS</label><div class="input-ic">' + ic('search') + '<input class="input" id="l-q" data-in="lapF" data-f="q" value="' + esc(f.q) + '" placeholder="Ketik nama atau NIS…"></div></div></div>' +
      '<div class="row wrap g8 mt16"><span class="muted small">Filter aktif:</span>' + (chips.length ? chips.map(c => '<span class="tag">' + esc(c) + '</span>').join('') : '<span class="tag gray">Tanpa filter</span>') + '<button class="btn btn-ghost btn-sm" data-a="lapReset">Reset filter</button></div></div>' +
      (S.hasil ? '<div class="grid g4 mt24" style="grid-template-columns:repeat(auto-fit,minmax(220px,1fr))">' + statCard('lav', 'Total Partisipasi', fNum(st.n) + '<small>peserta</small>', fNum(byKelas.length) + ' kelas pada hasil', 'users') + statCard('mint', 'Rata-rata Ujian', fScore(st.avg), 'Standar KKM: ' + kkm + (st.n ? ' · ' + (st.avg >= kkm ? '+' : '') + r1(st.avg - kkm) + ' vs KKM' : ''), 'chart') + statCard('peach', 'Tertinggi &amp; Terendah', fScore(st.max) + '<small>/ min ' + fScore(st.min) + '</small>', 'Rentang sebaran: ' + r1(st.max - st.min) + ' poin', 'award') + statCard('lav', 'Kelulusan &amp; Remedial', (st.n ? Math.round(st.lulus / st.n * 100) : 0) + '%<small>(' + st.lulus + ' lulus)</small>', (st.n - st.lulus) + ' siswa butuh remedial', 'checkc') + '</div>' +
        '<div class="card card-p mt24"><div class="row between wrap"><div><h2>Komparasi Performa Lintas Kelas</h2><div class="muted small">Rata-rata nilai per rombel terhadap KKM (' + kkm + ')</div></div>' + legend([{ c: CL.teal, t: '≥ KKM' }, { c: CL.amber, t: '< KKM' }, { c: 'var(--warn)', t: 'Garis KKM' }]) + '</div>' +
        (byKelas.length ? '<div class="grid g3 mt16"><div class="panel t-lav" style="border-color:var(--pri-l)"><div class="xs muted semi">Kelas performa tertinggi</div><div class="row between"><b style="font-size:20px">' + esc(best.label) + ' <span class="muted small">(' + fScore(best.val) + ')</span></b>' + ic('award', 's24') + '</div><div class="small" style="color:var(--pri-t)">' + (best.val >= kkm ? '+' : '') + r1(best.val - kkm) + ' dari KKM</div></div><div class="panel t-mint" style="border-color:var(--mint-b)"><div class="xs muted semi">Tingkat kelulusan tertinggi</div><div class="row between"><b style="font-size:20px">' + esc(bestL.label) + ' <span class="muted small">(' + Math.round(bestL.lulus / bestL.n * 100) + '%)</span></b>' + ic('checkc', 's24') + '</div><div class="small" style="color:var(--mint-t)">' + bestL.lulus + ' dari ' + bestL.n + ' siswa tuntas</div></div><div class="panel t-peach" style="border-color:var(--peach-b)"><div class="xs muted semi">Total remedial</div><div class="row between"><b style="font-size:20px">' + (st.n - st.lulus) + ' siswa</b>' + ic('target', 's24') + '</div><div class="small" style="color:var(--peach-t)">Di bawah KKM ' + kkm + '</div></div></div><div class="mt16">' + hbars(byKelas, { kkm: kkm }) + '</div>' : emptyState({ icon: 'chart', title: 'Belum ada data', msg: 'Tidak ada hasil yang cocok dengan filter.' })) + '</div>' +
        '<div class="grid g-6535 mt24"><div class="card card-p"><div class="row between wrap"><div><h2>Distribusi Frekuensi Rentang Nilai</h2><div class="muted small">Kualifikasi capaian peserta</div></div><span class="pill p-pri">N = ' + st.n + ' responden</span></div><div class="mt16">' + stackBar([{ v: ds.a, c: CL.pri, t: 'A: ' + ds.a }, { v: ds.b, c: CL.teal, t: 'B: ' + ds.b }, { v: ds.c, c: CL.amber, t: 'C: ' + ds.c }, { v: ds.d, c: '#EF4444', t: 'Remedial: ' + ds.d }]) + '</div><div class="grid g4 mt16 keep2">' + [['A (90–100)', ds.a, CL.pri], ['B (80–89)', ds.b, CL.teal], ['C (' + kkm + '–79)', ds.c, CL.amber], ['< ' + kkm + ' (Remedial)', ds.d, '#EF4444']].map(x => '<div><div class="row g8"><i class="dot" style="color:' + x[2] + '"></i><b class="small">' + x[0] + '</b></div><div class="muted small">' + x[1] + ' siswa (' + Math.round(x[1] / N * 100) + '%)</div></div>').join('') + '</div></div>' +
        '<div class="card card-p"><div class="row between"><div><h2>Audit Integritas &amp; Anti-Cheat</h2><div class="muted small">Pelanggaran tercatat pada sesi ujian</div></div>' + ic('shield', 's24') + '</div><div class="grid g3 mt16 keep2"><div class="res-tile t-mint ta-c"><b>' + clean + '</b><span class="xs muted">Sesi bersih</span></div><div class="res-tile t-peach ta-c"><b>' + warn + '</b><span class="xs muted">Peringatan 1×</span></div><div class="res-tile t-rose ta-c"><b>' + bad + '</b><span class="xs muted">Pelanggaran ≥2× / terkunci</span></div></div></div></div>' +
        '<div class="card card-p mt24"><div class="row between wrap"><div class="row g12"><h2>Rekap Nilai Siswa</h2><span class="pill p-pri">' + st.n + ' terdata</span></div><div class="seg" role="group"><button data-a="lapSt" data-s="" class="' + (!f.st ? 'on' : '') + '">Semua</button><button data-a="lapSt" data-s="lulus" class="' + (f.st === 'lulus' ? 'on' : '') + '">Lulus</button><button data-a="lapSt" data-s="remedial" class="' + (f.st === 'remedial' ? 'on' : '') + '">Remedial</button></div></div><div class="mt12" id="tbl-lap"></div></div>'
        : '<div class="mt24">' + skeleton(3) + '</div>');
  },
  mount() {
    regTable('lap', {
      per: 10, id: r => r.id, key: JSON.stringify(UI.lap), unit: 'peserta', rows: () => hasilFilter(UI.lap).sort((a, b) => b.skor - a.skor),
      empty: { icon: 'file', title: 'Tidak ada data laporan', msg: 'Ubah filter untuk menampilkan hasil ujian.' },
      cols: [
        { h: 'Peringkat', c: (r) => { const i = TBL.lap.rows().indexOf(r) + 1; return i <= 3 ? '<span class="pill p-peach">' + ic('award', 's14') + i + '</span>' : '<span class="muted semi">' + i + '</span>'; } },
        { h: 'Siswa &amp; Identitas', c: r => '<div class="person">' + avatar(r.siswa) + '<div><b>' + esc(r.siswa) + '</b><span class="muted xs">NIS ' + esc(r.nis) + ' · ' + esc(r.kelas) + '</span></div></div>' },
        { h: 'Rincian Butir (B/S/K)', c: r => '<span class="tag gray tnum"><b style="color:var(--ok-t)">' + r.benar + 'B</b> / <b style="color:var(--err)">' + r.salah + 'S</b> / ' + r.kosong + 'K</span>' },
        { h: 'Integritas', c: r => integPill(r) },
        { h: 'Nilai Akhir', c: r => '<b style="font-size:16px;color:' + (r.skor >= S.cfg.kkm ? 'var(--pri-t)' : 'var(--err)') + '">' + fScore(r.skor) + '</b><div class="muted xs">' + (r.skor - S.cfg.kkm >= 0 ? '+' : '') + r1(r.skor - S.cfg.kkm) + ' vs KKM</div>' },
        { h: 'Status', c: r => statusPill(r) },
        { h: 'Waktu &amp; Durasi', c: r => '<span class="tnum">' + fDur(r.durasiDetik) + '</span><div class="muted xs">' + fDT(r.waktuSelesai) + '</div>' }
      ]
    });
    if (S.hasil) drawTable('lap'); else ensureHasil();
  }
};
const lapRepaint = () => go('laporan', {}, { keep: true });
INP.lapF = debounce(el => { UI.lap[el.dataset.f] = el.value; lapRepaint(); const i = $('#l-q'); if (i) { i.focus(); const n = i.value.length; try { i.setSelectionRange(n, n); } catch (e) { /* abaikan */ } } }, 220);
CHG.lapF = el => { UI.lap[el.dataset.f] = el.value; lapRepaint(); };
ACT.lapReset = () => { UI.lap = LAP_DEF(); lapRepaint(); };
ACT.lapSt = el => { UI.lap.st = el.dataset.s; lapRepaint(); };
const lapName = ext => 'laporan-nilai' + (UI.lap.kelas ? '-' + UI.lap.kelas : '') + (UI.lap.mapelId ? '-' + mapelName(UI.lap.mapelId) : '') + '.' + ext;
ACT.lapX = () => exportNilaiXlsx(hasilFilter(UI.lap), lapName('xlsx').replace(/\s+/g, '_'), UI.lap);
ACT.lapP = () => exportNilaiPdf(hasilFilter(UI.lap), lapName('pdf').replace(/\s+/g, '_'), UI.lap);

/* ---------- Statistik ---------- */
ROUTES.stat = {
  nav: 'stat',
  render() {
    const f = UI.stat = UI.stat || { mapelId: '', kelas: '' }, rows = S.hasil ? hasilFilter(f) : [], kkm = S.cfg.kkm, st = stats(rows);
    const edges = [0, 50, 60, 70, 80, 90, 101], labs = ['<50', '50–59', '60–69', '70–79', '80–89', '90–100'];
    const hist = labs.map((l, i) => rows.filter(r => r.skor >= edges[i] && r.skor < edges[i + 1]).length);
    const perK = Array.from(new Set(rows.map(r => r.kelas))).sort().map(k => ({ k: k, a: stats(rows.filter(r => r.kelas === k)).avg })), perM = Array.from(new Set(rows.map(r => r.mapelId))).map(m => ({ k: mapelName(m), a: stats(rows.filter(r => r.mapelId === m)).avg }));
    const perU = Array.from(new Set(rows.map(r => r.ujianId))).map(id => { const x = stats(rows.filter(r => r.ujianId === id)); return { id: id, nama: (ujianById(id) || {}).nama || rows.find(r => r.ujianId === id).ujian, n: x.n, avg: x.avg, lulus: x.lulus }; }).sort((a, b) => b.avg - a.avg);
    return pageHead('Statistik Hasil Ujian', 'Distribusi nilai dan rata-rata per kelas atau mata pelajaran.', '') +
      '<div class="filters"><select class="select" style="width:auto;min-width:200px" data-ch="statF" data-f="mapelId" aria-label="Mapel">' + mapelOptions(f.mapelId, 'Semua Mata Pelajaran') + '</select><select class="select" style="width:auto;min-width:160px" data-ch="statF" data-f="kelas" aria-label="Kelas">' + kelasOptions(f.kelas, 'Semua Kelas') + '</select><span class="muted small" style="margin-left:auto">' + (S.hasil ? fNum(st.n) + ' hasil · rata-rata ' + fScore(st.avg) : 'Memuat…') + '</span></div>' +
      (!S.hasil ? skeleton(3) : !rows.length ? emptyState({ icon: 'chart', title: 'Belum ada data statistik', msg: 'Grafik tampil setelah ada hasil ujian yang cocok dengan filter.' }) :
        '<div class="grid g2"><div class="card card-p"><h2>Distribusi Nilai</h2><div class="muted small">Jumlah siswa per rentang nilai</div><div class="mt16">' + barChart({ labels: labs, values: hist, colors: hist.map((_, i) => i < 3 ? CL.amber : CL.pri), label: 'Distribusi nilai' }) + '</div></div>' +
        '<div class="card card-p"><h2>Rata-rata per Kelas</h2><div class="muted small">Garis kuning = KKM ' + kkm + '</div><div class="mt16">' + (perK.length ? barChart({ labels: perK.map(x => x.k), values: perK.map(x => r1(x.a)), max: 100, line: kkm, fmt: v => fScore(v), label: 'Rata-rata per kelas' }) : '') + '</div></div></div>' +
        '<div class="grid g2 mt24"><div class="card card-p"><h2>Rata-rata per Mata Pelajaran</h2><div class="mt16">' + hbars(perM.map(x => ({ label: x.k, val: x.a, color: x.a >= kkm ? CL.teal : CL.amber })), { kkm: kkm }) + '</div></div>' +
        '<div class="card card-p"><h2>Peringkat Ujian</h2><div class="muted small">Berdasarkan rata-rata nilai</div><div class="mt16">' + perU.slice(0, 6).map((u, i) => '<div class="row g12" style="padding:10px 0;border-top:' + (i ? '1px solid var(--border2)' : '0') + '"><span class="avatar sm">' + (i + 1) + '</span><div class="grow"><b>' + esc(u.nama) + '</b><div class="muted xs">' + u.n + ' peserta · ' + Math.round(u.lulus / u.n * 100) + '% lulus</div></div>' + scorePill(u.avg) + '</div>').join('') + '</div></div></div>');
  },
  mount() { if (!S.hasil) ensureHasil(); }
};
CHG.statF = el => { UI.stat[el.dataset.f] = el.value; go('stat', {}, { keep: true }); };

/* ---------- Pengaturan ---------- */
ROUTES.setting = {
  nav: 'setting',
  render() {
    const A = can('admin'), c = S.cfg, u = S.user;
    return pageHead('Pengaturan', 'Identitas aplikasi, keamanan akun, dan tampilan.', '') +
      '<div class="grid g2"><div class="col" style="gap:16px"><div class="card card-p"><div class="row g12"><div class="modal-ic">' + ic('user', 's24') + '</div><div><h2>Akun Saya</h2><div class="muted small">' + esc(u.nama) + ' · ' + esc(roleLabel(u.role)) + ' · ' + esc(u.email || u.nis) + '</div></div></div>' +
      '<form data-form="pin" class="col mt16" style="gap:14px" novalidate><div class="field"><label class="label" for="p-old">PIN lama</label><input class="input" id="p-old" name="lama" type="password" autocomplete="current-password"></div><div class="grid g2"><div class="field"><label class="label" for="p-new">PIN baru (4–20 karakter)</label><input class="input" id="p-new" name="baru" type="password" autocomplete="new-password" maxlength="20"></div><div class="field"><label class="label" for="p-cf">Ulangi PIN baru</label><input class="input" id="p-cf" name="konfirmasi" type="password" autocomplete="new-password" maxlength="20"></div></div><div><button class="btn btn-primary" type="submit" id="p-btn">' + ic('key', 's16') + 'Ubah PIN</button></div></form></div>' +
      (A ? '<div class="card card-p" id="ta-card">' + tahunCard() + '</div>' : '') +
      '<div class="card card-p"><h2>Tampilan</h2><div class="row between mt16"><div><b>Mode gelap</b><div class="muted small">Nyaman untuk mata di ruangan redup.</div></div>' + themeBtn() + '</div></div></div>' +
      '<div class="card card-p"><h2>Identitas &amp; Aturan Ujian</h2><div class="muted small">' + (A ? 'Berlaku untuk seluruh pengguna.' : 'Hanya administrator yang dapat mengubah.') + '</div>' +
      '<form data-form="cfg" class="col mt16" style="gap:14px" novalidate><div class="field"><label class="label" for="c-app">Nama aplikasi</label><input class="input" id="c-app" name="APP_NAME" value="' + esc(c.appName) + '" maxlength="120"' + (A ? '' : ' disabled') + '></div><div class="field"><label class="label" for="c-sch">Nama sekolah</label><input class="input" id="c-sch" name="SCHOOL_NAME" value="' + esc(c.school) + '" maxlength="120"' + (A ? '' : ' disabled') + '></div><div class="field"><label class="label">Logo sekolah</label><div class="row g12 wrap"><div id="logo-prev" class="brand-logo" style="width:64px;height:64px;border-radius:16px;flex:none">' + ic('cap', 's24') + (c.logo ? '<img src="' + esc(c.logo) + '" alt="Logo" referrerpolicy="no-referrer" onerror="this.remove()">' : '') + '</div>' + (A ? '<div class="col" style="gap:6px"><div class="row g8 wrap"><button type="button" class="btn btn-outline btn-sm" data-a="logoPick">' + ic('upload', 's16') + 'Pilih file logo…</button>' + (c.logo ? '<button type="button" class="btn btn-ghost btn-sm" data-a="logoDel" style="color:var(--err)">' + ic('trash', 's16') + 'Hapus</button>' : '') + '</div><span class="hint">PNG/JPG/WEBP. Tersimpan otomatis di folder Drive sekolah.</span></div><input type="file" id="logo-file" accept="image/png,image/jpeg,image/webp,image/gif" class="hidden" data-ch="logoFile">' : '') + '</div><input type="hidden" name="LOGO_URL" value="' + esc(c.logo) + '"></div>' +
      '<div class="grid g3"><div class="field"><label class="label" for="c-kkm">KKM</label><input class="input" id="c-kkm" name="KKM" type="number" min="0" max="100" value="' + esc(c.kkm) + '"' + (A ? '' : ' disabled') + '></div><div class="field"><label class="label" for="c-bt">Batas pelanggaran</label><input class="input" id="c-bt" name="DEFAULT_BATAS" type="number" min="0" max="20" value="' + esc(c.defaultBatas) + '"' + (A ? '' : ' disabled') + '></div><div class="field"><label class="label" for="c-ta">Tahun pelajaran aktif</label><select class="select" id="c-ta" name="TAHUN_AJARAN"' + (A ? '' : ' disabled') + '>' + tahunOpts() + '</select></div></div>' +
      (A ? '<div><button class="btn btn-primary" type="submit" id="c-btn">' + ic('check', 's16') + 'Simpan Pengaturan</button></div>' : '') + '</form></div></div>' +
      (c.demo && A ? '<div class="callout warn mt24" style="align-items:center">' + ic('warn') + '<div class="grow"><b>Data contoh masih aktif</b>Akun, soal, dan ujian contoh (PIN 123456) masih tersimpan. Hapus sebelum dipakai sungguhan. Akun admin Anda tetap dipertahankan.</div><button class="btn btn-danger btn-sm" data-a="demoDel" style="flex:none">' + ic('trash', 's16') + 'Hapus Data Contoh</button></div>' : '');
  }
};

/* ---------- Tahun pelajaran ---------- */
const taList = () => { const l = (S.cfg.tahunList || []).slice(); if (S.cfg.tahunAjaran && l.indexOf(S.cfg.tahunAjaran) < 0) l.push(S.cfg.tahunAjaran); return l.sort().reverse(); };
function nextTa() { const l = taList(); const y = l.length ? Math.max.apply(null, l.map(t => +t.slice(0, 4))) + 1 : new Date().getFullYear(); return y + '/' + (y + 1); }
function tahunOpts() { const l = taList(); if (!l.length) return '<option value="">— belum ada —</option>'; return l.map(t => '<option value="' + esc(t) + '"' + (t === S.cfg.tahunAjaran ? ' selected' : '') + '>' + esc(t) + '</option>').join(''); }
function tahunCard() {
  const l = taList();
  return '<div class="row between wrap g12"><div><h2>Tahun Pelajaran</h2><div class="muted small">Tambah tahun baru setiap awal tahun ajaran, lalu jadikan aktif.</div></div></div>' +
    '<div class="col mt16" style="gap:8px">' + (l.length ? l.map(t => '<div class="row g12 between panel" style="padding:10px 14px"><div class="row g8"><b>' + esc(t) + '</b>' + (t === S.cfg.tahunAjaran ? '<span class="pill p-ok">Aktif</span>' : '') + '</div><div class="row g8">' + (t === S.cfg.tahunAjaran ? '' : '<button class="btn btn-soft btn-sm" data-a="taAktif" data-t="' + esc(t) + '">Jadikan aktif</button><button class="btn-ic sm" data-a="taDel" data-t="' + esc(t) + '" aria-label="Hapus ' + esc(t) + '" style="color:var(--err)">' + ic('trash', 's16') + '</button>') + '</div></div>').join('') : '<div class="muted small">Belum ada tahun pelajaran.</div>') + '</div>' +
    '<form data-form="taAdd" class="row g8 mt16 wrap" novalidate><div class="field grow" style="min-width:150px"><label class="label" for="ta-new">Tambah tahun pelajaran</label><input class="input" id="ta-new" name="t" value="' + esc(nextTa()) + '" maxlength="9" placeholder="2027/2028" inputmode="numeric"></div><div style="align-self:flex-end"><button class="btn btn-primary" type="submit" id="ta-btn">' + ic('plus', 's16') + 'Tambah</button></div></form>';
}
async function saveTa(list, aktif, okMsg) {
  const prev = { l: S.cfg.tahunList, a: S.cfg.tahunAjaran };
  S.cfg.tahunList = list; if (S.cfg.tahunAjaran !== aktif) UI.tv = undefined; S.cfg.tahunAjaran = aktif; persistBoot(); const cd = $('#ta-card'); if (cd) cd.innerHTML = tahunCard(); const sel = $('#c-ta'); if (sel) sel.innerHTML = tahunOpts();
  try { await call('apiSaveConfig', { TAHUN_LIST: list.join(','), TAHUN_AJARAN: aktif }); ok(okMsg); }
  catch (e) { S.cfg.tahunList = prev.l; S.cfg.tahunAjaran = prev.a; persistBoot(); const c2 = $('#ta-card'); if (c2) c2.innerHTML = tahunCard(); const s2 = $('#c-ta'); if (s2) s2.innerHTML = tahunOpts(); fail(e, 'Gagal menyimpan tahun pelajaran'); }
}
SUB.taAdd = async f => {
  const t = formVals(f).t.trim().replace(/\s+/g, ''), m = /^(\d{4})\/(\d{4})$/.exec(t), r = $('#view');
  if (!m || +m[2] !== +m[1] + 1) { setErr(r, 't', 'Gunakan format 2027/2028 (tahun berurutan).'); return; } setErr(r, 't', '');
  if (taList().indexOf(t) >= 0) { setErr(r, 't', 'Tahun pelajaran sudah ada.'); return; }
  saveTa(taList().concat([t]), S.cfg.tahunAjaran || t, 'Tahun pelajaran ' + t + ' ditambahkan');
};
ACT.taAktif = el => saveTa(taList(), el.dataset.t, 'Tahun pelajaran aktif: ' + el.dataset.t);
ACT.taDel = async el => {
  const t = el.dataset.t; if (t === S.cfg.tahunAjaran) return;
  if (await confirmBox({ title: 'Hapus tahun pelajaran ' + t + '?', icon: 'trash', ok: 'Hapus', danger: true, html: 'Hanya menghapus dari daftar. Data ujian dan nilai tidak ikut terhapus.' })) saveTa(taList().filter(x => x !== t), S.cfg.tahunAjaran, 'Tahun pelajaran dihapus');
};

/* ---------- Logo sekolah ---------- */
function logoToB64(file) {   // perkecil di klien (maks 512px) agar unggahan cepat
  return new Promise((res, rej) => {
    const fr = new FileReader(); fr.onerror = rej;
    fr.onload = () => {
      if (file.type === 'image/gif') { res({ b64: fr.result, mime: file.type }); return; }
      const im = new Image(); im.onerror = () => res({ b64: fr.result, mime: file.type });
      im.onload = () => { const k = Math.min(1, 512 / Math.max(im.width, im.height)), c = document.createElement('canvas'); c.width = Math.round(im.width * k); c.height = Math.round(im.height * k); c.getContext('2d').drawImage(im, 0, 0, c.width, c.height); res({ b64: c.toDataURL('image/png'), mime: 'image/png' }); };
      im.src = fr.result;
    };
    fr.readAsDataURL(file);
  });
}
ACT.logoPick = () => { const i = $('#logo-file'); i && i.click(); };
CHG.logoFile = async el => {
  const f = el.files && el.files[0]; if (!f) return; el.value = '';
  if (!/^image\/(png|jpe?g|gif|webp)$/.test(f.type)) { fail(new Error('Pilih file gambar PNG, JPG, WEBP, atau GIF.'), 'File tidak didukung'); return; }
  if (f.size > 8 * 1024 * 1024) { fail(new Error('Ukuran file maksimal 8 MB.'), 'File terlalu besar'); return; }
  const prev = $('#logo-prev'); prev && prev.classList.add('sk');
  try {
    const o = await logoToB64(f), r = await call('apiUploadLogo', o.b64, f.name, o.mime);
    S.cfg.logo = r.url; persistBoot(); ok('Logo berhasil diunggah ke Drive'); $('#root').innerHTML = ''; go('setting', {}, { keep: true });
  } catch (e) { prev && prev.classList.remove('sk'); fail(e, 'Logo gagal diunggah'); }
};
ACT.logoDel = async () => {
  const prev = S.cfg.logo; S.cfg.logo = ''; persistBoot();
  try { await call('apiSaveConfig', { LOGO_URL: '' }); ok('Logo dihapus'); $('#root').innerHTML = ''; go('setting', {}, { keep: true }); } catch (e) { S.cfg.logo = prev; persistBoot(); fail(e, 'Gagal menghapus logo'); }
};

/* ---------- Hapus data contoh ---------- */
ACT.demoDel = () => openModal({
  size: 'sm', title: 'Hapus data contoh?', icon: 'trash', sticky: true,
  body: '<div class="callout warn">' + ic('warn') + '<div class="small">Semua akun guru/siswa/kepala sekolah contoh, kelas, mapel, soal, ujian, dan nilai contoh akan dihapus <b>permanen</b>. Akun admin Anda dan pengaturan tetap ada.</div></div>' +
    '<form data-form="demoDel" id="dd-f" class="col mt16" style="gap:12px" novalidate><div class="field"><label class="label" for="dd-pin">PIN admin baru (6–20 karakter)</label><input class="input" id="dd-pin" name="pin" type="password" autocomplete="new-password" maxlength="20"><div class="hint">PIN lama (123456) tidak berlaku lagi setelah ini.</div></div><div class="field"><label class="label" for="dd-cf">Ulangi PIN baru</label><input class="input" id="dd-cf" name="cf" type="password" autocomplete="new-password" maxlength="20"></div></form>',
  foot: '<button class="btn btn-outline" data-a="mClose">Batal</button><button class="btn btn-danger" id="dd-btn" onclick="document.getElementById(\'dd-f\').requestSubmit()">' + ic('trash', 's16') + 'Hapus Data Contoh</button>'
});
SUB.demoDel = async f => {
  const v = formVals(f), r = f; let bad = false;
  if (v.pin.length < 6) { setErr(r, 'pin', 'Minimal 6 karakter.'); bad = true; } else if (v.pin === '123456') { setErr(r, 'pin', 'Jangan memakai PIN contoh.'); bad = true; } else setErr(r, 'pin', '');
  if (v.cf !== v.pin) { setErr(r, 'cf', 'PIN tidak sama.'); bad = true; } else setErr(r, 'cf', '');
  if (bad) return;
  const b = $('#dd-btn'); b.disabled = true;
  try {
    await call('apiHapusDataContoh', v.pin); S.cfg.demo = false;
    const m = f.closest('.modal-back'); m && m._h && m._h.close();
    ok('Data contoh dihapus', 'PIN admin sudah diganti.'); await refreshBoot(true); $('#root').innerHTML = ''; go('setting', {}, { keep: true });
  } catch (e) { b.disabled = false; fail(e, 'Gagal menghapus data contoh'); }
};
SUB.pin = async f => {
  const v = formVals(f), r = $('#view'); let bad = false;
  setErr(r, 'lama', v.lama ? '' : 'Isi PIN lama.'); setErr(r, 'baru', v.baru.length >= 4 ? '' : 'Minimal 4 karakter.'); setErr(r, 'konfirmasi', v.konfirmasi === v.baru ? '' : 'PIN tidak sama.');
  if (!v.lama || v.baru.length < 4 || v.konfirmasi !== v.baru) return;
  const b = $('#p-btn'); b.disabled = true;
  try { await call('apiUbahPin', v.lama, v.baru); ok('PIN berhasil diubah'); f.reset(); } catch (e) { fail(e, 'PIN gagal diubah'); } b.disabled = false;
};
SUB.cfg = async f => {
  if (!can('admin')) return; const v = formVals(f), r = $('#view');
  const kkm = Number(v.KKM), bt = Number(v.DEFAULT_BATAS); let bad = false;
  if (!v.APP_NAME.trim()) { setErr(r, 'APP_NAME', 'Nama aplikasi wajib diisi.'); bad = true; } else setErr(r, 'APP_NAME', '');
  if (!(kkm >= 0 && kkm <= 100)) { setErr(r, 'KKM', '0–100'); bad = true; } else setErr(r, 'KKM', '');
  if (!(bt >= 0 && bt <= 20)) { setErr(r, 'DEFAULT_BATAS', '0–20'); bad = true; } else setErr(r, 'DEFAULT_BATAS', '');
  if (bad) return;
  const prev = Object.assign({}, S.cfg), kv = { APP_NAME: v.APP_NAME.trim(), SCHOOL_NAME: v.SCHOOL_NAME.trim(), LOGO_URL: S.cfg.logo || '', KKM: String(kkm), DEFAULT_BATAS: String(bt), TAHUN_AJARAN: v.TAHUN_AJARAN.trim() };
  if (kv.TAHUN_AJARAN && kv.TAHUN_AJARAN !== S.cfg.tahunAjaran) UI.tv = undefined;
  Object.assign(S.cfg, { appName: kv.APP_NAME, school: kv.SCHOOL_NAME, logo: kv.LOGO_URL, kkm: kkm, defaultBatas: bt, tahunAjaran: kv.TAHUN_AJARAN }); document.title = S.cfg.appName; persistBoot();
  const b = $('#c-btn'); b.disabled = true;
  try { const sv = await call('apiSaveConfig', kv); if (sv && sv.school !== undefined && sv.school !== kv.SCHOOL_NAME) throw new Error('Server tidak menyimpan perubahan. Muat ulang halaman lalu coba lagi.'); if (sv) { Object.assign(S.cfg, sv); persistBoot(); store.set('brand', { appName: sv.appName, school: sv.school, logo: sv.logo, demo: sv.demo }); } ok('Pengaturan disimpan'); $('#root').innerHTML = ''; go('setting', {}, { keep: true }); } catch (e) { Object.assign(S.cfg, prev); b.disabled = false; fail(e, 'Gagal menyimpan'); }
};

/* ---------- Bantuan ---------- */
ROUTES.help = {
  nav: 'help',
  render() {
    const r = S.user.role, items = [
      ['Alur singkat guru', ['Tambah mata pelajaran, kelas, dan siswa (admin) atau impor dari Excel.', 'Isi Bank Soal: ketik satu per satu atau impor massal.', 'Buat Ujian: pilih soal dari bank, tentukan kelas, jadwal, durasi, acak soal/opsi, dan batas pelanggaran.', 'Terbitkan ujian. Sistem membuat token 6 karakter; bagikan ke siswa saat ujian dimulai.', 'Pantau ujian secara langsung; buka kunci, tambah waktu, atau akhiri peserta bila perlu.', 'Lihat Database Hasil, nilai esai, lalu unduh Laporan Excel/PDF per kelas dan mapel.']],
      ['Menulis rumus & gambar', ['Rumus sebaris: <code>$x^{2}+1$</code>; rumus tengah: <code>$$\\frac{a}{b}$$</code>.', 'Akar: <code>\\sqrt{x}</code>, <code>\\sqrt[3]{x}</code>; pangkat: <code>x^{2}</code>; indeks: <code>x_{n}</code>.', 'Logaritma: <code>^{2}\\log 8</code> atau <code>\\log_{2} 8</code>.', 'Matriks: <code>\\begin{pmatrix} a &amp; b \\\\ c &amp; d \\end{pmatrix}</code>.', 'Gambar: unggah di form soal, atau tulis <code>![ket](https://…)</code>.']],
      ['Keamanan ujian (anti-cheat)', ['Siswa wajib mode layar penuh; keluar layar penuh, pindah tab/aplikasi, atau split layar dicatat sebagai pelanggaran.', 'Setelah melewati batas, ujian terkunci. Guru dapat membukanya dari halaman pemantauan.', 'Klik kanan, salin, tempel, dan seleksi teks diblokir pada halaman ujian.', '<b>Batasan:</b> aplikasi web hanya dapat <i>mendeteksi dan mencatat</i>, tidak bisa mencegah split layar secara mutlak di semua merek HP. Pengawasan langsung tetap disarankan.']],
      ...(r === 'siswa' ? [] : [
      ['Wacana soal (satu bacaan untuk beberapa soal)', ['Buka Bank Soal → Tambah Soal. Di bagian <b>3 · Wacana</b>, klik kartu <b>Wacana baru</b>.', 'Tulis teks bacaannya (boleh tabel, rumus, gambar). Pratinjau di sebelah kanan menunjukkan tampilan di layar siswa.', 'Di <b>Dipakai untuk soal nomor</b>, ketik rentang seperti <code>1-5</code> atau <code>20-23, 25</code>, atau klik nomornya. Lalu klik <b>Buat Wacana</b>.', 'Wacana diberi huruf <b>A, B, C…</b> sesuai urutan nomor soal, mis. Wacana A untuk soal 1–5 dan Wacana B untuk soal 20–23.', 'Untuk soal baru dengan wacana yang sudah ada, klik kartu wacananya, atau tombol <b>+</b> pada kotak wacana di Daftar Soal.', 'Untuk mengubah teks atau nomor soal suatu wacana, klik <b>Ubah teks &amp; nomor soal</b>. Perubahan langsung berlaku di semua soalnya. <b>Hapus wacana</b> hanya melepas teks bacaan; soalnya tetap ada.', 'Di layar siswa, wacana tampil di kiri dan pertanyaan di kanan, dan wacana tidak berpindah saat siswa lanjut ke soal berikutnya dalam wacana yang sama.']],
      ['Daftar soal & berpindah soal', ['Tombol <b>‹ Soal n / N ›</b> di kanan atas halaman Tambah Soal untuk ke soal sebelumnya/berikutnya. Klik bagian tengahnya untuk membuka <b>Daftar Soal</b>.', 'Daftar Soal hanya menampilkan soal dari mapel dan kelas yang sedang dipilih. Soal dengan wacana yang sama dikelompokkan dalam kotak berwarna.', 'Soal yang belum diberi kelas tidak muncul di kelas mana pun. Daftar Soal menampilkan pemberitahuan dan tombol <b>Tetapkan ke kelas</b> untuk memperbaikinya.', 'Klik ikon <b>?</b> di samping judul isian untuk melihat penjelasannya, dan tombol <b>Panduan</b> di kanan atas untuk menampilkan langkah singkat.']],
      ['Impor soal dari Word / Excel', ['Unduh <b>Templat Word</b> atau <b>Templat Excel</b> di menu Impor Soal; isinya sudah berupa contoh.', 'Word: tulis <code>1.</code> pertanyaan, pilihan <code>A.</code>–<code>E.</code>, lalu <code>Kunci: B</code>. Untuk wacana, tulis baris <code>Wacana:</code>, teks bacaannya, soal-soalnya, lalu <code>Akhir wacana</code>.', 'Excel: teks bacaan ditulis sekali di lembar <b>Wacana</b> (kode A, B…), lalu kolom <b>wacana</b> di lembar Soal diisi kodenya.', 'Periksa pratinjau sebelum menekan Impor. Baris bermasalah ditandai merah.']],
      ['Unduh soal ujian ke Word', ['Di daftar Ujian, klik ikon unduh pada ujian.', 'Isi kop: nama sekolah, judul ujian (mis. Penilaian Akhir Semester Ganjil), nama guru, hari/tanggal, dan jurusan. Logo diambil dari Pengaturan.', 'Wacana dicetak sekali dengan keterangan "Bacalah teks berikut untuk menjawab soal nomor …".', 'Centang <b>Sertakan kunci jawaban</b> bila perlu lembar kunci di halaman terakhir.']],
      ['Pembatasan lokasi ujian', ['Saat membuat ujian, aktifkan <b>Batasi lokasi ujian</b> lalu tentukan titik dan radius.', 'Saat siswa menekan Mulai, lokasinya diperiksa. Siswa di luar radius melihat pemberitahuan jarak dan tidak bisa masuk.', 'Uji dari HP dengan GPS aktif. Akurasi laptop bisa meleset ratusan meter.']]
      ]),
      ['Pertanyaan umum', ['<b>Siswa lupa PIN?</b> Admin: menu Pengguna → ikon kunci → Reset PIN.', '<b>Siswa terputus saat ujian?</b> Jawaban tersimpan otomatis; siswa cukup masuk lagi dan ujian dilanjutkan dengan sisa waktu server.', '<b>Token salah terus?</b> Token tidak peka huruf besar-kecil; pastikan token dari ujian yang benar atau buat token baru.', '<b>Dibuka di blog/situs lain?</b> Pasang dalam iframe dengan <code>allow="fullscreen"</code> agar mode layar penuh berfungsi.'].concat(r === 'siswa' ? [] : ['<b>Logo gagal diunggah?</b> Jalankan fungsi <code>cekFolderLogo()</code> di editor Apps Script sekali untuk memberi izin Google Drive, lalu buat versi penerapan baru.'])]
    ];
    return pageHead('Bantuan & Panduan', 'Panduan penggunaan untuk ' + roleLabel(r) + '.', '') + '<div class="grid g2">' + items.map(it => '<div class="card card-p"><h2>' + it[0] + '</h2><ol class="muted" style="padding-left:20px;margin:12px 0 0;line-height:1.75">' + it[1].map(x => '<li>' + x + '</li>').join('') + '</ol></div>').join('') + '</div>';
  }
};

/* ==== 60-student ==== */
/* =====================================================================
 * Sisi siswa: beranda ujian, modal token, mesin ujian (anti-cheat, autosave,
 * timer server), layar kunci, hasil.
 * ===================================================================== */
const sTop = (crumbs) => '<div class="s-nav"><button class="s-brand" data-a="sHome" aria-label="Beranda">' + brandLogo().replace('brand-logo', 'brand-logo" style="width:34px;height:34px;border-radius:10px;box-shadow:none"') + '<span>' + esc(S.cfg.appName) + '</span></button>' +
  (crumbs ? '<span class="muted small hide-m">' + crumbs + '</span>' : '') + '<div class="grow"></div><div class="row g8" style="background:var(--pri-ll);border-radius:999px;padding:4px 14px 4px 4px">' + avatar(S.user.nama, 'sm') + '<div class="hide-m" style="line-height:16px"><b class="small" style="display:block">' + esc(S.user.nama) + '</b><span class="xs muted">NIS: ' + esc(S.user.nis) + (S.user.kelas ? ' · ' + esc(S.user.kelas) : '') + '</span></div></div>' + themeBtn() + '<button class="btn btn-ghost btn-sm" data-a="logout">' + ic('logout', 's16') + '<span class="hide-m">Keluar</span></button></div>';
ACT.sHome = () => { if (!S.inExam) go('s-home'); };

function sState(u) {
  const p = S.sPeserta.find(x => x.ujianId === u.id), h = S.sHasil.find(x => x.ujianId === u.id), n = now(), a = new Date(u.mulai).getTime(), b = new Date(u.selesai).getTime();
  if (h || (p && p.status === 'selesai')) return 'selesai';
  if (p && p.status === 'terkunci') return 'terkunci';
  if (p && p.status === 'berlangsung') return 'lanjut';
  if (u.status === 'ditutup') return 'ditutup';
  if (n < a) return 'terjadwal';
  if (n >= b) return 'lewat';
  return 'tersedia';
}
let homeTimer = null, homeSig = '';
const homeSigOf = () => S.sUjian.map(u => u.id + sState(u)).join('|');
ROUTES['s-home'] = {
  nav: 's-home',
  render() {
    const list = S.sUjian.slice().sort((a, b) => new Date(a.mulai) - new Date(b.mulai)), states = list.map(sState);
    const act = list.filter((u, i) => ['tersedia', 'lanjut', 'terjadwal', 'terkunci'].indexOf(states[i]) >= 0), done = S.sHasil.slice().sort((a, b) => new Date(b.waktuSelesai) - new Date(a.waktuSelesai));
    return '<div class="col" style="gap:20px">' +
      '<div class="card card-p" style="background:linear-gradient(135deg,var(--pri-l),var(--surface));"><div class="row between wrap g16"><div><h1>' + greet() + ', ' + esc(S.user.nama.split(' ')[0]) + '</h1><p class="muted mt8">' + (act.length ? 'Anda memiliki <b>' + act.length + '</b> ujian untuk kelas ' + esc(S.user.kelas || '') + '. Siapkan token dari pengawas.' : 'Belum ada ujian aktif untuk kelas ' + esc(S.user.kelas || '') + '.') + '</p></div><div class="row g8"><span class="tag">' + ic('calendar', 's14') + fDate(new Date().toISOString()) + '</span>' + (S.cfg.tahunAjaran ? '<span class="tag gray">TA ' + esc(S.cfg.tahunAjaran) + '</span>' : '') + '</div></div></div>' +
      '<div><div class="row between mb8"><h2>Ujian Saya</h2><button class="btn btn-ghost btn-sm" data-a="sRefresh">' + ic('refresh', 's16') + 'Segarkan</button></div>' +
      (act.length ? '<div class="grid g2">' + act.map(sCard).join('') + '</div>' : '<div class="card">' + emptyState({ icon: 'clipboard', title: 'Tidak ada ujian saat ini', msg: 'Ujian akan muncul di sini ketika guru menerbitkannya untuk kelas Anda.' }) + '</div>') + '</div>' +
      (done.length ? '<div class="card card-p row g12 wrap" style="align-items:center">' + ic('checkc', 's24') + '<div class="grow small">Anda sudah menyelesaikan <b>' + done.length + '</b> ujian.</div><button class="btn btn-soft btn-sm" data-a="nav" data-r="s-hasil">Lihat Hasil Ujian</button></div>' : '') +
      '<p class="muted xs ta-c">' + esc(S.cfg.school || S.cfg.appName) + (S.cfg.tahunAjaran ? ' • Tahun Ajaran ' + esc(S.cfg.tahunAjaran) : '') + '</p></div>';
  },
  mount() { homeSig = homeSigOf(); clearInterval(homeTimer); homeTimer = setInterval(homeTick, 1000); homeTick(); },
  leave() { clearInterval(homeTimer); }
};
function sCard(u) {
  const st = sState(u), n = now(), a = new Date(u.mulai).getTime(), b = new Date(u.selesai).getTime(), p = S.sPeserta.find(x => x.ujianId === u.id);
  const pills = { tersedia: ['Dibuka', 'p-ok'], lanjut: ['Sedang berlangsung', 'p-info'], terjadwal: ['Terjadwal', 'p-peach'], terkunci: ['Terkunci', 'p-err'] }[st] || ['', ''];
  let btn = '';
  if (st === 'tersedia') btn = '<button class="btn btn-primary btn-block" data-a="sStart" data-id="' + u.id + '">' + ic('key', 's16') + 'Mulai Ujian</button>';
  else if (st === 'lanjut') btn = '<button class="btn btn-primary btn-block" data-a="sResume" data-id="' + u.id + '">' + ic('play', 's16') + 'Lanjutkan Ujian</button>';
  else if (st === 'terkunci') btn = '<div class="callout err" style="padding:10px 12px">' + ic('lock', 's16') + '<div class="small">Ujian terkunci karena pelanggaran. Hubungi pengawas untuk membuka kembali.</div></div><button class="btn btn-outline btn-block mt8" data-a="sResume" data-id="' + u.id + '">Periksa Status</button>';
  else btn = '<button class="btn btn-outline btn-block" disabled>Mulai ' + fDT(u.mulai) + '</button>';
  return '<div class="exam-card"><div class="row between"><div class="exam-ico">' + ic('clipboard') + '</div><span class="pill ' + pills[1] + '">' + pills[0] + '</span></div><div><h3>' + esc(u.nama) + '</h3><div class="muted small">' + esc(mapelName(u.mapelId)) + '</div></div>' +
    '<div class="meta"><span>' + ic('calendar', 's14') + fDate(u.mulai) + '</span><span>' + ic('clock', 's14') + fTime(u.mulai) + ' – ' + fTime(u.selesai) + '</span><span>' + ic('timer', 's14') + u.durasi + ' menit</span><span>' + ic('checks', 's14') + u.jumlahSoal + ' soal</span></div>' +
    (st === 'terjadwal' ? '<div class="callout peach" style="padding:8px 12px">' + ic('hourglass', 's16') + '<div class="small">Dimulai dalam <b data-cd="' + a + '">' + fClock((a - n) / 1000) + '</b></div></div>' : st === 'tersedia' ? '<div class="small muted">Batas mulai: ' + fTime(u.selesai) + ' · tersisa <b data-cd="' + b + '" style="color:var(--pri-t)">' + fClock((b - n) / 1000) + '</b></div>' : '') + btn + '</div>';
}
function homeTick() {
  if (cur.name !== 's-home') return;
  if (homeSigOf() !== homeSig) { softRefresh(); return; }
  $$('[data-cd]').forEach(e => { e.textContent = fClock((+e.dataset.cd - now()) / 1000); });
}
ACT.sRefresh = async () => { await refreshBoot(); ok('Data diperbarui'); };

/* ---------- Modal token ---------- */
const RULES = [['max', 'Aplikasi akan mengunci layar dalam <b>Mode Layar Penuh (Fullscreen)</b>.', 'var(--pri)'], ['warn', 'Dilarang berpindah tab, membagi layar, atau meminimalkan browser (terkunci setelah <b>{N}×</b> deteksi).', 'var(--err)'], ['hourglass', 'Jawaban tersimpan otomatis dan dikumpulkan saat timer <b>00:00</b>.', 'var(--mint-t)']];
function fsSupported() { const e = document.documentElement; return !!(e.requestFullscreen || e.webkitRequestFullscreen); }
function reqFs() { const e = document.documentElement; try { const p = (e.requestFullscreen || e.webkitRequestFullscreen).call(e); return p && p.then ? p.then(() => true, () => false) : Promise.resolve(!!document.fullscreenElement); } catch (x) { return Promise.resolve(false); } }
function exitFs() { try { if (document.fullscreenElement || document.webkitFullscreenElement) (document.exitFullscreen || document.webkitExitFullscreen).call(document); } catch (e) { /* abaikan */ } }
ACT.sStart = el => {
  const u = S.sUjian.find(x => x.id === el.dataset.id); if (!u) return;
  openModal({
    size: 'sm', top: true, sticky: true, focus: true, title: 'Konfirmasi & Masukkan Token Ujian', sub: u.nama + ' • ' + mapelName(u.mapelId), icon: 'key',
    body: '<div class="info3"><div><small>DURASI</small><b>' + ic('timer', 's16') + u.durasi + ' Menit</b></div><div><small>BUTIR SOAL</small><b>' + ic('checks', 's16') + u.jumlahSoal + ' Soal</b></div><div><small>TOLERANSI</small><b>' + ic('shield', 's16') + (u.batasPelanggaran > 0 ? 'Maks. ' + u.batasPelanggaran + '×' : 'Dicatat') + '</b></div></div>' +
      '<div class="row between mt16"><b class="small upper">Token akses ujian</b><span class="small" style="color:var(--pri-t)">Dari pengawas</span></div><div class="field mt8"><input class="input token-in" id="tk" maxlength="12" autocomplete="off" autocapitalize="characters" spellcheck="false" inputmode="text" placeholder="• • • • • •" aria-label="Token ujian" data-in="tkIn"><div class="err-t hidden" id="tk-err" role="alert"></div></div>' +
      '<div class="callout peach mt16" style="display:block"><b class="row g8">' + ic('shield') + 'Ketentuan Integritas Ujian CBT Online</b><div class="col mt8" style="gap:10px">' + RULES.map(r => '<div class="row g12" style="align-items:flex-start"><span style="color:' + r[2] + '">' + ic(r[0], 's16') + '</span><span class="small rule">' + r[1].replace('{N}', u.batasPelanggaran || 3) + '</span></div>').join('') + '</div></div>' +
      (u.lokasiAktif ? '<div class="callout peach mt16" id="tk-geo" style="display:block"><div class="row between wrap g8"><b class="row g8">' + ic('pin') + 'Ujian dibatasi lokasi</b><button type="button" class="btn btn-soft btn-sm" id="tk-geo-btn" data-a="geoCheckNow" data-id="' + u.id + '">' + ic('pin', 's16') + 'Periksa Lokasi Saya</button></div><div class="small mt8 geo-msg">Anda harus berada di lokasi ujian' + (u.lokasiNama ? ' (' + esc(u.lokasiNama) + ')' : '') + ' dalam radius ' + u.lokasiRadius + ' m. Lokasi Anda akan diperiksa saat menekan <b>Mulai Kerjakan Ujian</b>; izinkan akses lokasi dan aktifkan GPS.</div></div>' : '') + 
      '<div class="callout mt16" style="display:block"><b class="row g8">' + ic('eye') + 'Pemantauan layar aktif</b><div class="small mt8">Selama ujian berlangsung, cuplikan tampilan layar ujian Anda dikirim ke guru untuk pemantauan. Cuplikan tidak direkam dan tidak disimpan.</div></div>' +
      '<label class="chk panel mt16" style="display:flex;align-items:flex-start;padding:12px"><input type="checkbox" class="cb" id="tk-ok" style="margin-top:2px"><span class="small">Saya memahami dan bersedia mematuhi seluruh tata tertib integritas ujian CBT.</span></label>',
    foot: '<button class="btn btn-outline" style="flex:1" data-a="mClose">Batal</button><button class="btn btn-primary" style="flex:2" id="tk-go" data-a="sGo" data-id="' + u.id + '">Mulai Kerjakan Ujian ' + ic('arrowr', 's16') + '</button>'
  });
};
INP.tkIn = el => { el.value = el.value.toUpperCase().replace(/[^A-Z0-9]/g, ''); const e = $('#tk-err'); e && e.classList.add('hidden'); el.classList.remove('bad'); };
document.addEventListener('keydown', e => { if (e.key === 'Enter' && e.target && e.target.id === 'tk') { e.preventDefault(); const b = $('#tk-go'); b && b.click(); } });
/* ---------- Peta lokasi ujian (Leaflet + OpenStreetMap): titik, radius, klik/seret untuk memindahkan ---------- */
const LF = { state: 0, cbs: [] };
function loadLeaflet(cb) {
  if (window.L && window.L.map) return cb(true);
  LF.cbs.push(cb); if (LF.state === 1) return; LF.state = 1;
  const base = 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/';
  const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = base + 'leaflet.min.css'; document.head.appendChild(l);
  const sc = document.createElement('script'); sc.src = base + 'leaflet.min.js'; sc.async = true;
  sc.onload = () => { LF.state = 2; LF.cbs.splice(0).forEach(f => f(true)); };
  sc.onerror = () => { LF.state = 0; LF.cbs.splice(0).forEach(f => f(false)); };
  document.head.appendChild(sc);
}
const UFM = { map: null, mk: null, ci: null };
function ufGeoOk() { const L = UI.uf && UI.uf.lokasi; return L && isFinite(parseFloat(L.lat)) && Math.abs(L.lat) <= 90 && isFinite(parseFloat(L.lng)) && Math.abs(L.lng) <= 180 && L.lat !== '' && L.lng !== ''; }
function ufMapInit() {
  const host = $('#uf-map'); if (!host) return;
  loadLeaflet(ok => {
    const h = $('#uf-map'); if (!h || !UI.uf || !UI.uf.lokasi.on) return;
    if (!ok) { h.innerHTML = '<div class="uf-map-ph muted small">Peta tidak dapat dimuat (periksa koneksi internet). Koordinat tetap bisa diisi manual.</div>'; return; }
    if (UFM.map) { try { UFM.map.remove(); } catch (e) { /* abaikan */ } UFM.map = UFM.mk = UFM.ci = null; }
    h.innerHTML = '';
    const L0 = UI.uf.lokasi, has = ufGeoOk(), c = has ? [+L0.lat, +L0.lng] : [-2.5, 118];
    const m = UFM.map = L.map(h, { zoomControl: true, attributionControl: true }).setView(c, has ? 17 : 5);
    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', { maxZoom: 19, attribution: '&copy; OpenStreetMap' }).addTo(m);
    const icon = L.divIcon({ className: 'uf-pin', html: '<svg viewBox="0 0 24 24" width="34" height="34"><path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z" fill="#7c5cff" stroke="#fff" stroke-width="1.5"/><circle cx="12" cy="10" r="3" fill="#fff"/></svg>', iconSize: [34, 34], iconAnchor: [17, 33] });
    UFM.mk = L.marker(c, { icon, draggable: true, opacity: has ? 1 : 0 }).addTo(m);
    UFM.ci = L.circle(c, { radius: Number(L0.r) || 100, color: '#7c5cff', weight: 2, fillColor: '#7c5cff', fillOpacity: .18 }).addTo(m);
    const put = ll => { const Lc = UI.uf.lokasi; Lc.lat = +ll.lat.toFixed(6); Lc.lng = +ll.lng.toFixed(6); const a = $('#uf-lat'), b = $('#uf-lng'); if (a) a.value = Lc.lat; if (b) b.value = Lc.lng; ufMapSync(false); };
    m.on('click', e => put(e.latlng));
    UFM.mk.on('dragend', () => put(UFM.mk.getLatLng()));
    if (has) m.fitBounds(UFM.ci.getBounds(), { padding: [20, 20], maxZoom: 18 });
    setTimeout(() => m.invalidateSize(), 150);
  });
}
/** Samakan penanda & lingkaran dengan isi form (lintang, bujur, radius). */
function ufMapSync(pan) {
  if (!UFM.map || !$('#uf-map')) return;
  const L0 = UI.uf.lokasi; if (!ufGeoOk()) return;
  const c = [+L0.lat, +L0.lng];
  UFM.mk.setLatLng(c); UFM.mk.setOpacity(1); UFM.ci.setLatLng(c); UFM.ci.setRadius(Number(L0.r) >= 1 ? Number(L0.r) : 100);
  if (pan !== false) UFM.map.fitBounds(UFM.ci.getBounds(), { padding: [20, 20], maxZoom: 18 });
}
INP.ufGeo = el => { const L = UI.uf.lokasi, k = el.dataset.f; L[k] = k === 'nama' ? el.value : (el.value === '' ? '' : (k === 'r' ? Number(el.value) : parseFloat(String(el.value).replace(',', '.')))); if (k !== 'nama') ufMapSync(k !== 'r'); };
CHG.ufGeoOn = el => { UI.uf.lokasi.on = el.checked; const g = $('#uf-geo'); g && g.classList.toggle('hidden', !el.checked); if (el.checked) ufMapInit(); };
function getGeo() {
  return new Promise((res, rej) => {
    if (!navigator.geolocation) return rej(new Error('Perangkat/browser ini tidak mendukung lokasi.'));
    navigator.geolocation.getCurrentPosition(p => res({ lat: p.coords.latitude, lng: p.coords.longitude, acc: p.coords.accuracy }), e => rej(new Error(e.code === 1 ? 'Izin lokasi ditolak. Izinkan akses lokasi untuk situs ini pada pengaturan browser (ikon gembok di address bar), lalu coba lagi.' : e.code === 3 ? 'Lokasi belum terdeteksi (waktu habis). Aktifkan GPS lalu coba lagi.' : 'Lokasi tidak tersedia. Aktifkan GPS/layanan lokasi lalu coba lagi.')), { enableHighAccuracy: true, timeout: 20000, maximumAge: 0 });
  });
}
ACT.ufGeoNow = async el => {
  const m = $('#uf-geo-msg'); el.disabled = true; if (m) m.textContent = 'Mendeteksi lokasi…';
  try {
    const g = await getGeo(), L = UI.uf.lokasi; L.lat = +g.lat.toFixed(6); L.lng = +g.lng.toFixed(6);
    const a = $('#uf-lat'), b = $('#uf-lng'); if (a) a.value = L.lat; if (b) b.value = L.lng;
    if (m) m.textContent = 'Lokasi terisi (akurasi ±' + Math.round(g.acc) + ' m).'; ufMapSync(true);
  } catch (e) { if (m) m.textContent = e.message; }
  el.disabled = false;
};
/* ---------- Verifikasi lokasi sebelum mulai / lanjut ujian ---------- */
const GEOV = {};   // ujianId -> { lok, t, res } hasil verifikasi terakhir yang LOLOS (berlaku 2 menit)
const geoFresh = id => { const v = GEOV[id]; return v && Date.now() - v.t < 120000 ? v : null; };
async function geoVerify(id) {
  let lok;
  try { lok = await getGeo(); } catch (e) { delete GEOV[id]; return { aktif: true, ok: false, alasan: 'izin', pesan: e.message }; }
  const res = await call('apiCekLokasi', id, lok);
  if (res && res.ok && res.aktif) GEOV[id] = { lok: lok, t: Date.now(), res: res }; else delete GEOV[id];
  return Object.assign({ lok: lok }, res || {});
}
const geoDetail = r => (r.jarak !== null && r.jarak !== undefined ? '<div class="info3 mt16"><div><small>JARAK ANDA</small><b class="tnum">' + ic('pin', 's16') + (r.jarak >= 1000 ? fNum(r.jarak / 1000) + ' km' : r.jarak + ' m') + '</b></div><div><small>BATAS RADIUS</small><b class="tnum">' + ic('target', 's16') + (r.radius || 0) + ' m</b></div><div><small>AKURASI GPS</small><b class="tnum">' + ic('shield', 's16') + '±' + (r.akurasi || 0) + ' m</b></div></div>' : '');
/** Pemberitahuan hasil pemeriksaan lokasi (modal di atas modal token). */
function geoNotice(r, id) {
  const good = r && r.ok;
  const h = openModal({
    size: 'sm', top: true, sticky: true, icon: 'pin',
    title: good ? 'Lokasi terverifikasi' : r.alasan === 'izin' || r.alasan === 'perlu' ? 'Akses lokasi diperlukan' : r.alasan === 'akurasi' ? 'Lokasi kurang akurat' : 'Anda di luar lokasi ujian',
    sub: r.nama ? 'Lokasi ujian: ' + r.nama : 'Ujian ini dibatasi lokasi',
    body: '<div class="callout ' + (good ? 'ok' : 'err') + ' geo-res" style="display:block"><b class="row g8">' + ic(good ? 'checkc' : 'warn') + (good ? 'Anda boleh memulai ujian' : 'Ujian tidak dapat dimulai') + '</b><div class="small mt8">' + esc(r.pesan || '') + '</div></div>' + geoDetail(r) +
      (good ? '' : '<div class="muted small mt16">Pastikan GPS/layanan lokasi aktif dan izin lokasi untuk situs ini diberikan (ikon gembok di bilah alamat), lalu tekan <b>Periksa Lagi</b>.</div>'),
    foot: '<button class="btn btn-outline" style="flex:1" data-a="mClose">Tutup</button>' + (good ? '' : '<button class="btn btn-primary" style="flex:1" data-a="geoRetry" data-id="' + esc(id) + '">' + ic('refresh', 's16') + 'Periksa Lagi</button>')
  });
  return h;
}
/** Kotak status lokasi di dalam modal token. st: 'cek' | hasil server */
function geoBox(st) {
  const b = $('#tk-geo'); if (!b) return;
  if (st === 'cek') { b.className = 'callout peach mt16'; b.querySelector('.geo-msg').innerHTML = '<span class="row g8">' + ic('refresh', 's16 spin') + 'Memeriksa lokasi Anda… izinkan akses lokasi bila diminta browser.</span>'; return; }
  const good = st && st.ok;
  b.className = 'callout ' + (good ? 'ok' : 'err') + ' mt16';
  b.querySelector('.geo-msg').innerHTML = '<b>' + (good ? 'Lokasi terverifikasi ✓' : 'Lokasi tidak memenuhi syarat') + '</b><div class="mt8">' + esc(st.pesan || '') + '</div>' + (good ? '<div class="mt8">Tekan <b>Mulai Kerjakan Ujian</b> untuk masuk ke ujian.</div>' : '');
}
ACT.geoRetry = async el => {
  const id = el.dataset.id; el.disabled = true; el.innerHTML = 'Memeriksa…';
  const m = el.closest('.modal-back'); m && m._h && m._h.close();
  ACT.geoCheckNow({ dataset: { id: id } });
};
ACT.geoCheckNow = async el => {
  const id = el.dataset.id, go = $('#tk-go'), pb = $('#tk-geo-btn');
  if (go) go.disabled = true; if (pb) pb.disabled = true; geoBox('cek');
  let r;
  try { r = await geoVerify(id); }
  catch (e) { r = { aktif: true, ok: false, alasan: 'galat', pesan: e.message }; }
  if (go) { go.disabled = false; go.innerHTML = 'Mulai Kerjakan Ujian ' + ic('arrowr', 's16'); } if (pb) pb.disabled = false;
  if (r.aktif === false) { const u = S.sUjian.find(x => x.id === id); if (u) u.lokasiAktif = false; const b = $('#tk-geo'); b && b.remove(); return r; }
  geoBox(r);
  geoNotice(r, id);
  return r;
};
/** Mulai/lanjut ujian. Ujian berlokasi: koordinat SELALU dikirim, server memeriksa ulang. */
async function apiMulai(id, tk) {
  const u = S.sUjian.find(x => x.id === id), v = geoFresh(id);
  const lokErr = e => { e.code = 'GEO'; return e; };
  if (v) return await call('apiMulaiUjian', id, tk, v.lok);
  if (u && u.lokasiAktif) { let g; try { g = await getGeo(); } catch (e) { throw lokErr(e); } return await call('apiMulaiUjian', id, tk, g); }
  try { return await call('apiMulaiUjian', id, tk); }
  catch (e) {
    if (e.code !== 'GEO_REQ' && e.message !== 'GEO_REQUIRED') throw e;
    if (u) u.lokasiAktif = true;
    let g; try { g = await getGeo(); } catch (x) { throw lokErr(x); }
    return await call('apiMulaiUjian', id, tk, g);
  }
}
const geoErr = e => e && (e.code === 'GEO' || e.code === 'GEO_REQ');
ACT.sGo = async el => {
  const tk = $('#tk').value.trim(), er = $('#tk-err'), id = el.dataset.id, u = S.sUjian.find(x => x.id === id);
  if (tk.length < 4) { er.textContent = 'Masukkan token ujian dari pengawas.'; er.classList.remove('hidden'); $('#tk').classList.add('bad'); $('#tk').focus(); return; }
  if (!$('#tk-ok').checked) { er.textContent = 'Centang pernyataan kesediaan mematuhi tata tertib.'; er.classList.remove('hidden'); return; }
  // Ujian berlokasi: periksa lokasi DULU (tanpa layar penuh) dan beri tahu hasilnya; ujian hanya bisa dimulai bila lolos.
  if (u && u.lokasiAktif && !geoFresh(id)) {
    er.classList.add('hidden');
    const r = await ACT.geoCheckNow({ dataset: { id: id } });
    if (!r || r.aktif === false || !r.ok) return;
    return; // lolos: siswa menekan "Mulai" sekali lagi (gestur klik diperlukan untuk layar penuh)
  }
  el.disabled = true; el.innerHTML = 'Memeriksa token…';
  const fsP = reqFs();   // harus dipanggil dalam gestur klik
  try {
    const pkg = await apiMulai(id, tk), fs = await fsP;
    const m = el.closest('.modal-back'); m && m._h && m._h.close();
    await beginExam(id, pkg, fs);
  } catch (e) {
    exitFs(); el.disabled = false; el.innerHTML = 'Mulai Kerjakan Ujian ' + ic('arrowr', 's16');
    if (geoErr(e)) { delete GEOV[id]; const r = { aktif: true, ok: false, alasan: e.code === 'GEO_REQ' ? 'perlu' : 'jauh', pesan: e.message === 'GEO_REQUIRED' ? 'Ujian ini dibatasi lokasi. Izinkan akses lokasi lalu periksa lagi.' : e.message, nama: u ? u.lokasiNama : '' }; geoBox(r); geoNotice(r, id); return; }
    er.textContent = e.message; er.classList.remove('hidden'); $('#tk').classList.add('bad');
  }
};
ACT.sResume = async el => {
  const id = el.dataset.id, fsP = reqFs(); el.disabled = true;
  try { const pkg = await apiMulai(id, ''), fs = await fsP; await beginExam(id, pkg, fs); }
  catch (e) {
    exitFs(); el.disabled = false;
    if (geoErr(e)) { const u = S.sUjian.find(x => x.id === id); geoNotice({ aktif: true, ok: false, alasan: 'jauh', pesan: e.message === 'GEO_REQUIRED' ? 'Ujian ini dibatasi lokasi. Izinkan akses lokasi lalu coba lagi.' : e.message, nama: u ? u.lokasiNama : '' }, id); return; }
    fail(e, 'Tidak dapat melanjutkan'); refreshBoot(true);
  }
};
async function resumeExam(ex) {
  // Setelah muat ulang halaman: lanjutkan lewat tombol agar layar penuh dapat diminta (butuh gestur)
  try {
    const pkg = await apiMulai(ex.ujianId, '');
    if (pkg.selesai) { sess.del('exam'); await refreshBoot(true); go('s-home'); return; }
    await beginExam(ex.ujianId, pkg, !!document.fullscreenElement, true);
  } catch (e) {
    sess.del('exam');
    if (geoErr(e)) geoNotice({ aktif: true, ok: false, alasan: 'jauh', pesan: e.message === 'GEO_REQUIRED' ? 'Ujian ini dibatasi lokasi. Izinkan akses lokasi lalu coba lagi.' : e.message }, ex.ujianId);
  }
}

/* ---------- Mesin ujian ---------- */
let E = null;
const ESAI_MAX = 1500;
async function beginExam(id, pkg, fsOk, resumed) {
  if (pkg.selesai) { await refreshBoot(true); go('s-result', { id: id }); return; }
  stopExamTimers();
  const bak = store.get('ans_' + id + '_' + S.user.id), ans = Object.assign({}, pkg.answers || {});
  if (bak && bak.ans) Object.keys(bak.ans).forEach(k => { if (!ans[k] || (bak.ans[k].t || 0) > (ans[k].t || 0)) ans[k] = bak.ans[k]; });
  syncClock(pkg.serverNow);
  E = { id: id, pkg: pkg, soal: pkg.soal.filter(x => x.jenis === 'PG').concat(pkg.soal.filter(x => x.jenis !== 'PG')), idx: 0, ans: ans, deadline: pkg.deadline, pel: pkg.pelanggaran || 0, batas: pkg.ujian.batas || 0, locked: pkg.status === 'terkunci', fs: !!fsOk, fsNeed: fsSupported() && !!fsOk, ver: 0, savedVer: 0, saving: false, saves: 0, lastCp: 0, lastViol: 0, grace: Date.now() + 2500, submitting: false, base: { w: innerWidth, h: innerHeight }, mobNav: false, t: {} };
  S.inExam = true; sess.set('exam', { ujianId: id });
  go('s-exam', { id: id }, { noHist: true, keep: true });
  bindExamGuards();
  startSnap();
  E.t.tick = setInterval(examTick, 500); E.t.save = setInterval(() => flushSave(false), 6000);
  if (E.locked) showLock();
  else if (fsSupported() && !E.fs) { if (resumed || true) { fsNotice(); } }
}
function stopExamTimers() { if (E && E.t) Object.keys(E.t).forEach(k => clearInterval(E.t[k])); unbindExamGuards(); }
const eq = () => E.soal[E.idx];
const ansOf = sid => E.ans[sid] || null;
const isAns = sid => { const a = E.ans[sid]; return !!(a && String(a.a).trim() !== ''); };
ROUTES['s-exam'] = {
  layout: 'full', noSoft: true,
  render() {
    if (!E) return '';
    return '<div class="x-page" id="xp"><div class="x-in"><header class="x-head"><div class="brand-logo" style="width:44px;height:44px">' + ic('cap', 's24') + '</div><div class="grow" style="min-width:140px"><div class="row g8 wrap"><b style="font-size:16px">' + esc(S.cfg.appName) + '</b><span class="pill p-pri">Ujian Aktif</span></div><div class="muted small truncate">' + esc(E.pkg.ujian.nama) + ' · ' + esc(E.pkg.ujian.mapel) + '</div></div>' +
      '<div class="timer" id="x-timer" role="timer" aria-live="off">' + ic('timer', 's16') + '<span id="x-time">--:--</span></div><div class="viol" id="x-viol"></div><div class="row g8 hide-t" style="background:var(--surface3);border-radius:999px;padding:4px 14px 4px 4px">' + avatar(S.user.nama, 'sm') + '<div style="line-height:15px"><b class="small" style="display:block">' + esc(S.user.nama) + '</b><span class="xs muted">NIS: ' + esc(S.user.nis) + '</span></div></div></header>' +
      '<div class="x-grid"><section class="qcard" id="x-q" aria-live="polite"></section><aside class="qnav mob" id="x-nav" aria-label="Navigasi soal"></aside></div>' +
      '<div class="row between wrap small muted" style="padding:10px 16px;background:var(--surface);border:1px solid var(--border);border-radius:14px">' + '<span class="row g8">' + ic('keyboard', 's16') + 'Tekan <b>A, B, C, D, E</b> untuk memilih jawaban · <b>←/→</b> pindah soal</span><span>PROCTOR ID: #' + esc(E.id.slice(0, 6).toUpperCase()) + '</span></div>' +
      '<div class="only-m" style="height:64px"></div></div><div class="only-m" style="position:fixed;left:0;right:0;bottom:0;padding:10px 12px calc(10px + env(safe-area-inset-bottom));background:var(--surface);border-top:1px solid var(--border);z-index:80"><button class="btn btn-soft btn-block" data-a="xNavTog">' + ic('grid', 's16') + 'Navigasi Soal <span id="x-mini" class="tnum"></span></button></div></div>';
  },
  mount() { examPaint(); updateViol(); examTick(); },
  leave() { }
};
const secOf = pg => E.soal.filter(x => (x.jenis === 'PG') === pg);
function secBanner(pg) {
  const L = secOf(pg), first = E.soal.indexOf(L[0]), no = E.idx - first + 1;
  return '<div class="sec-ban ' + (pg ? 'pg' : 'es') + '">' + ic(pg ? 'checks' : 'pencil', 's16') + '<b>' + (pg ? 'Bagian I · Pilihan Ganda' : 'Bagian ' + (secOf(true).length ? 'II' : 'I') + ' · Esai / Uraian') + '</b><span>Soal ' + no + ' dari ' + L.length + ' pada bagian ini</span></div>';
}
function zoomify() {
  $$('#x-q .q-text img, #x-q .q-img img').forEach(i => { i.dataset.a = 'imgZoom'; i.dataset.src = i.currentSrc || i.src; i.title = 'Klik untuk memperbesar'; });
  $$('#x-q .opt').forEach(o => { const im = o.querySelector('img'); if (im && !o.querySelector('.zoom-b')) { const z = document.createElement('span'); z.className = 'zoom-b'; z.dataset.a = 'imgZoom'; z.dataset.src = im.currentSrc || im.src; z.title = 'Perbesar gambar'; z.innerHTML = ic('search', 's16'); o.appendChild(z); } });
}
ACT.imgZoom = (el, e) => {
  if (e) e.stopPropagation();
  const src = el.dataset.src; if (!src) return;
  const ov = document.createElement('div'); ov.className = 'zoom-ov'; ov.innerHTML = '<img src="' + esc(src) + '" alt="Gambar diperbesar" referrerpolicy="no-referrer"><button class="btn btn-primary zoom-x" type="button" aria-label="Tutup">' + ic('x', 's16') + 'Tutup</button>';
  const close = () => { ov.remove(); document.removeEventListener('keydown', kd, true); };
  const kd = ev => { if (ev.key === 'Escape') { ev.stopPropagation(); close(); } };
  ov.addEventListener('click', ev => { ev.stopPropagation(); close(); }); document.addEventListener('keydown', kd, true);
  document.body.appendChild(ov);
};
/** Rentang nomor soal yang berbagi wacana yang sama dengan soal ke-i (berurutan). */
function wacRange(i) {
  const wk = wacSplit(E.soal[i].teks).w; if (!wk) return null;
  let lo = i, hi = i, n = E.soal.length;
  while (lo > 0 && wacSplit(E.soal[lo - 1].teks).w === wk) lo--;
  while (hi < n - 1 && wacSplit(E.soal[hi + 1].teks).w === wk) hi++;
  return { lo: lo, hi: hi, key: wk + '\u0000' + (E.soal[i].gambar || '') };
}
function examPaint() {
  if (!E || !$('#x-q')) return; const s = eq(), a = ansOf(s.id), n = E.soal.length;
  const pg = s.jenis === 'PG', ragu = a && a.r;
  const wr = wacRange(E.idx), hdr = wr ? (wr.hi > wr.lo ? 'Teks untuk soal nomor ' + (wr.lo + 1) + ' s.d. ' + (wr.hi + 1) : 'Teks untuk soal nomor ' + (wr.lo + 1)) : '';
  const top = secBanner(pg) + '<div class="q-meta"><span class="q-no">Soal No. ' + (E.idx + 1) + ' dari ' + n + '</span><span class="muted small">' + (pg ? 'Pilihan Ganda Tunggal' : 'Esai / Uraian') + '</span><span class="tag peach" style="margin-left:auto">' + ic('star', 's14') + 'Bobot: ' + (s.bobot || 1) + ' Poin</span></div>';
  const inner = pg ? '<div class="opts' + (s.opsi.some(o => /!\[|drive\.google\.com\/thumbnail|\.(png|jpe?g|gif|webp)(\?|$)/i.test(o.t)) ? ' has-img' : '') + '" role="radiogroup" aria-label="Pilihan jawaban">' + s.opsi.map((o, i) => '<button class="opt' + (a && a.a === o.k ? ' sel' : '') + '" role="radio" aria-checked="' + (a && a.a === o.k ? 'true' : 'false') + '" data-a="xPick" data-k="' + o.k + '"><span class="let">' + 'ABCDE'[i] + '</span><span class="grow rich">' + rich(o.t) + '</span>' + ic('checkc', 's24 okc') + '</button>').join('') + '</div>'
    : '<div class="field"><label class="label" for="x-esai">Jawaban Anda</label><textarea class="textarea" id="x-esai" data-in="xEsai" rows="9" maxlength="' + ESAI_MAX + '" placeholder="Ketik jawaban uraian di sini…" style="user-select:text;-webkit-user-select:text;font-size:16px">' + esc(a ? a.a : '') + '</textarea><div class="hint tnum" id="x-cnt">' + (a ? String(a.a).length : 0) + ' / ' + ESAI_MAX + ' karakter</div></div>';
  const foot = '<button class="btn btn-outline" data-a="xPrev"' + (E.idx === 0 ? ' disabled' : '') + '>' + ic('arrowl', 's16') + '<span class="hide-m">Sebelumnya</span></button><button class="btn ' + (ragu ? 'btn-warn' : 'btn-soft') + '" data-a="xRagu" style="' + (ragu ? '' : 'background:var(--peach);color:var(--peach-t)') + '" aria-pressed="' + (ragu ? 'true' : 'false') + '">' + ic('flag', 's16') + 'Ragu-ragu</button><span class="saved" id="x-saved">' + ic('checkc', 's16') + '<span>Tersimpan otomatis</span></span>' +
    (E.idx < n - 1 ? '<button class="btn btn-primary" data-a="xNext">Selanjutnya' + ic('arrowr', 's16') + '</button>' : '<button class="btn btn-primary" data-a="xFinish">Selesaikan' + ic('check', 's16') + '</button>');
  const host = $('#x-q'), left = $('.q-left', host), right = $('.q-right', host);
  // Soal berikutnya masih memakai wacana yang SAMA → wacana (kiri) dibiarkan apa adanya; hanya pertanyaan (kanan) yang berganti.
  if (wr && left && right && E.wacKey === wr.key && $('#x-top', host) && $('#x-foot', host)) {
    $('#x-top', host).innerHTML = top;
    const h = $('.q-wac-h', left); if (h) h.textContent = hdr;
    const sp = wacSplit(s.teks);
    right.innerHTML = '<div class="q-text rich">' + (rich(sp.q) || '<span class="muted">(isi soal kosong)</span>') + '</div>' + inner;
    right.scrollTop = 0;
    $('#x-foot', host).innerHTML = foot;
    navPaint(); upgradeMath(right); upgradeMath($('#x-top', host)); updateSaved(); zoomify();
    return;
  }
  E.wacKey = wr ? wr.key : '';
  host.innerHTML = '<div id="x-top">' + top + '</div>' + qBody(s, inner, undefined, hdr) + '<div class="q-foot" id="x-foot">' + foot + '</div>';
  navPaint(); upgradeMath(host); updateSaved(); zoomify();
}
function tileBtn(s, i) { const a = E.ans[s.id]; return '<button class="tile' + (a && a.r ? ' doubt' : isAns(s.id) ? ' ans' : '') + (i === E.idx ? ' cur' : '') + '" data-a="xGo" data-i="' + i + '" aria-label="Soal ' + (i + 1) + (isAns(s.id) ? ', sudah dijawab' : ', belum dijawab') + (a && a.r ? ', ragu-ragu' : '') + '"' + (i === E.idx ? ' aria-current="true"' : '') + '>' + (i + 1) + '</button>'; }
function navPaint() {
  if (!E || !$('#x-nav')) return; const n = E.soal.length;
  let ans = 0, dbt = 0; E.soal.forEach(s => { const a = E.ans[s.id]; if (a && a.r) dbt++; else if (isAns(s.id)) ans++; });
  const un = n - ans - dbt - 0; const nAns = E.soal.filter(s => isAns(s.id)).length;
  $('#x-nav').innerHTML = '<div class="row between"><div><h3>Navigasi Soal</h3><div class="muted small">Total ' + n + ' Butir Soal</div></div><button class="btn-ic sm only-m" data-a="xNavTog" aria-label="Tutup">' + ic('x', 's16') + '</button><span class="hide-m" style="color:var(--pri-t)">' + ic('grid', 's24') + '</span></div>' +
    '<div class="qn-stats"><div><b>' + nAns + '</b>Dijawab</div><div class="d"><b>' + dbt + '</b>Ragu-ragu</div><div class="u"><b>' + (n - nAns) + '</b>Belum</div></div>' +
    [true, false].filter(pg => secOf(pg).length).map(pg => '<div class="tile-sec">' + (secOf(true).length && secOf(false).length ? '<div class="tile-h">' + (pg ? 'Pilihan Ganda' : 'Esai') + '</div>' : '') + '<div class="tiles" role="group" aria-label="Nomor soal ' + (pg ? 'pilihan ganda' : 'esai') + '">' + E.soal.map((s, i) => (s.jenis === 'PG') === pg ? tileBtn(s, i) : '').join('') + '</div></div>').join('') +
    '<div class="lg-row"><span><i style="background:var(--pri)"></i>Sudah Dijawab</span><span><i style="background:var(--warn)"></i>Ragu-ragu</span><span><i style="border:2px solid var(--pri)"></i>Soal Aktif</span><span><i style="border:1px solid var(--border)"></i>Belum Terisi</span></div>' +
    '<button class="btn btn-primary btn-block btn-lg" data-a="xFinish">' + ic('checks', 's16') + 'Selesaikan Ujian</button><div class="muted xs ta-c mt8">Periksa kembali jawaban sebelum mengakhiri sesi.</div>';
  const mi = $('#x-mini'); if (mi) mi.textContent = '· ' + nAns + '/' + n;
}
ACT.xNavTog = () => { const n = $('#x-nav'); if (n) n.classList.toggle('open'); };
ACT.xGo = el => { E.idx = +el.dataset.i; examPaint(); const n = $('#x-nav'); if (n) n.classList.remove('open'); window.scrollTo(0, 0); };
ACT.xNext = () => { if (E.idx < E.soal.length - 1) { E.idx++; examPaint(); window.scrollTo(0, 0); } };
ACT.xPrev = () => { if (E.idx > 0) { E.idx--; examPaint(); window.scrollTo(0, 0); } };
function setAns(sid, patch) {
  const prev = E.ans[sid] || { a: '', r: 0 }; const nx = Object.assign({}, prev, patch, { t: now() });
  if (String(nx.a) === '' && !nx.r) delete E.ans[sid]; else E.ans[sid] = nx;
  E.ver++; persistLocal(); scheduleSave(); updateSaved();
}
ACT.xPick = el => {
  if (E.locked) return; const s = eq(), cur = ansOf(s.id);
  setAns(s.id, { a: cur && cur.a === el.dataset.k ? '' : el.dataset.k });   // ketuk lagi = batalkan
  $$('.opt', $('#x-q')).forEach(o => { const on = isAns(s.id) && ansOf(s.id).a === o.dataset.k; o.classList.toggle('sel', on); o.setAttribute('aria-checked', on ? 'true' : 'false'); });
  navPaint();
};
ACT.xRagu = el => { if (E.locked) return; const s = eq(), cur = ansOf(s.id); setAns(s.id, { r: cur && cur.r ? 0 : 1 }); examPaint(); };
INP.xEsai = el => { if (E.locked) return; const s = eq(); setAns(s.id, { a: el.value }); const c = $('#x-cnt'); if (c) c.textContent = el.value.length + ' / ' + ESAI_MAX + ' karakter'; const t = $('.tile.cur', $('#x-nav')); if (t) { t.classList.toggle('ans', isAns(s.id) && !(ansOf(s.id) || {}).r); } navPaintLite(); };
function navPaintLite() { const n = E.soal.length, nAns = E.soal.filter(s => isAns(s.id)).length, st = $$('.qn-stats b', $('#x-nav')); if (st.length) { st[0].textContent = nAns; st[2].textContent = n - nAns; } const mi = $('#x-mini'); if (mi) mi.textContent = '· ' + nAns + '/' + n; }
KEY.push(e => {
  if (!E || !S.inExam || E.locked || cur.name !== 's-exam' || MODALS.length) return;
  const t = e.target && e.target.tagName; if (t === 'TEXTAREA' || t === 'INPUT') return;
  const k = e.key.toUpperCase(), s = eq();
  if (s && s.jenis === 'PG' && /^[A-E]$/.test(k)) { const i = 'ABCDE'.indexOf(k); if (s.opsi[i]) { const b = $$('.opt', $('#x-q'))[i]; b && b.click(); } }
  else if (e.key === 'ArrowRight') ACT.xNext(); else if (e.key === 'ArrowLeft') ACT.xPrev();
});

/* ---------- Autosave ---------- */
function persistLocal() { store.set('ans_' + E.id + '_' + S.user.id, { ans: E.ans, t: Date.now() }); }
const scheduleSave = debounce(() => flushSave(false), 2200);
function updateSaved() {
  const el = $('#x-saved'); if (!el || !E) return; const dirty = E.ver !== E.savedVer;
  el.className = 'saved' + (dirty ? ' pend' : ''); el.innerHTML = ic(dirty ? 'refresh' : 'checkc', 's16') + '<span>' + (E.offline ? 'Belum terkirim (offline)' : dirty ? 'Menyimpan…' : 'Tersimpan otomatis') + '</span>';
}
async function flushSave(force) {
  if (!E || E.saving || E.submitting || E.locked) return;
  if (E.ver === E.savedVer && !force && Date.now() - E.lastCp < 30000) return;
  if (E.ver === E.savedVer && !force && E.lastCp) return;
  E.saving = true; const ver = E.ver, cp = (E.saves % 4 === 3) || Date.now() - E.lastCp > 30000;
  try {
    const r = await call('apiSimpanJawaban', E.id, E.ans, cp);
    if (!E) return; E.offline = false; E.saves++; if (cp) E.lastCp = Date.now(); if (E.ver === ver) E.savedVer = ver; else E.savedVer = Math.min(E.savedVer, ver);
    if (r.serverNow) syncClock(r.serverNow); if (r.deadline) E.deadline = r.deadline;
    if (r.locked) showLock(); else if (r.done) { await finishExam(true, true); } else if (r.expired) { finishExam(true); }
  } catch (e) { if (E) E.offline = true; }
  if (E) { E.saving = false; updateSaved(); if (E.ver !== E.savedVer) scheduleSave(); }
}

/* ---------- Timer ---------- */
function examTick() {
  if (!E || !$('#x-time')) return;
  const rem = Math.max(0, Math.ceil((E.deadline - now()) / 1000));
  $('#x-time').textContent = fClock(rem);
  const t = $('#x-timer'); t.classList.toggle('warn', rem <= 300 && rem > 60); t.classList.toggle('err', rem <= 60);
  if (rem === 0 && !E.submitting && !E.locked) finishExam(true);
  if (rem > 0 && rem <= 300 && !E.warned5) { E.warned5 = true; toast('warn', 'Sisa waktu 5 menit', 'Periksa kembali jawaban Anda.'); }
}

/* ---------- Anti-cheat ---------- */
function updateViol() {
  const v = $('#x-viol'); if (!v || !E) return; const b = E.batas, p = E.pel, cls = b && p >= b ? 'err' : p ? 'warn' : '';
  v.className = 'viol ' + cls; v.innerHTML = ic(p ? 'warn' : 'shield', 's16') + 'Pelanggaran: ' + p + (b ? '/' + b : '');
}
function violation(jenis, detail) {
  if (!E || !S.inExam || E.locked || E.submitting) return;
  const t = Date.now(); if (t < E.grace || t - E.lastViol < 1500) return; E.lastViol = t;
  E.pel++; updateViol();
  const left = E.batas ? Math.max(0, E.batas - E.pel) : null;
  showWarn(jenis, left);
  if (E.batas && E.pel >= E.batas) showLock();
  rpc('apiCatatPelanggaran', S.token, E.id, jenis, detail || '').then(r => { if (!E) return; E.pel = r.count; updateViol(); if (r.locked) showLock(); else if (E.locked && !r.locked) { /* server belum mengunci: tetap tampilkan kunci lokal hingga guru memutuskan */ } }).catch(() => { });
}
function showWarn(jenis, left) {
  let w = $('#x-warn'); if (w) w.remove();
  w = document.createElement('div'); w.id = 'x-warn'; w.className = 'warn-toast toast warn';
  w.innerHTML = ic('warn', 's24') + '<div class="grow"><b>Peringatan Anti-Kecurangan</b><span>' + esc(jenis) + '. ' + (left === null ? 'Pelanggaran dicatat.' : left > 0 ? 'Sisa kesempatan: ' + left + '×.' : 'Batas pelanggaran tercapai.') + '</span></div><button class="btn-ic sm" aria-label="Tutup" onclick="this.parentElement.remove()">' + ic('x', 's14') + '</button>';
  document.body.appendChild(w); setTimeout(() => w && w.remove(), 6000);
}
const G = {};
function bindExamGuards() {
  unbindExamGuards();
  G.vis = () => { if (document.hidden) violation('Berpindah tab / aplikasi', 'visibilitychange'); };
  G.blur = () => { setTimeout(() => { if (E && !document.hasFocus() && !document.hidden) violation('Kehilangan fokus jendela (split layar / aplikasi lain)', 'blur'); }, 400); };
  G.fs = () => {
    if (!E) return; const inFs = !!(document.fullscreenElement || document.webkitFullscreenElement);
    if (inFs) { E.fs = true; E.grace = Date.now() + 1500; const o = $('#x-fs'); o && o.remove(); }
    else if (E.fsNeed && !E.locked && !E.submitting) { violation('Keluar dari mode layar penuh', 'fullscreenchange'); fsNotice(); }
  };
  G.rs = () => {
    if (!E) return; const a = document.activeElement, typing = a && /^(INPUT|TEXTAREA)$/.test(a.tagName);
    const w = innerWidth, h = innerHeight, b = E.base;
    if (Math.abs(w - b.w) / b.w > 0.18) { if (Math.abs(w - b.h) / b.h < 0.12 && Math.abs(h - b.w) / b.w < 0.12) { E.base = { w: w, h: h }; return; } violation('Ukuran layar berubah (indikasi split layar)', 'resize w ' + b.w + '→' + w); E.base = { w: w, h: h }; }
    else if ((b.h - h) / b.h > 0.22 && !typing) { violation('Ukuran layar berubah (indikasi split layar)', 'resize h ' + b.h + '→' + h); E.base = { w: w, h: h }; }
    else if (h > b.h || Math.abs(w - b.w) <= 8) { if (!typing) E.base = { w: w, h: Math.max(h, b.h) }; }
  };
  G.or = () => { setTimeout(() => { if (E) E.base = { w: innerWidth, h: innerHeight }; }, 600); };
  G.ctx = e => { if (S.inExam) e.preventDefault(); };
  G.cp = e => { if (S.inExam && !(e.target && e.target.id === 'x-esai' && e.type !== 'paste')) { e.preventDefault(); if (e.type === 'paste' || e.type === 'copy') toast('warn', 'Tindakan diblokir', 'Salin/tempel dinonaktifkan selama ujian.'); } };
  G.sel = e => { if (S.inExam && !(e.target && e.target.closest && e.target.closest('textarea'))) e.preventDefault(); };
  G.key = e => {
    if (!S.inExam) return; const k = e.key.toLowerCase();
    if (e.key === 'F12' || e.key === 'PrintScreen' || ((e.ctrlKey || e.metaKey) && ['c', 'v', 'x', 'u', 's', 'p', 'a'].indexOf(k) >= 0 && !(e.target && e.target.tagName === 'TEXTAREA' && ['a', 'c', 'x'].indexOf(k) >= 0)) || ((e.ctrlKey || e.metaKey) && e.shiftKey && ['i', 'j', 'c'].indexOf(k) >= 0)) { e.preventDefault(); if (e.key === 'PrintScreen') { try { navigator.clipboard.writeText(''); } catch (x) { /* abaikan */ } } }
  };
  document.addEventListener('visibilitychange', G.vis); window.addEventListener('blur', G.blur); document.addEventListener('fullscreenchange', G.fs); document.addEventListener('webkitfullscreenchange', G.fs);
  window.addEventListener('resize', G.rs); window.addEventListener('orientationchange', G.or); document.addEventListener('contextmenu', G.ctx);
  ['copy', 'cut', 'paste', 'dragstart'].forEach(t => document.addEventListener(t, G.cp)); document.addEventListener('selectstart', G.sel); document.addEventListener('keydown', G.key, true);
}
function unbindExamGuards() {
  if (!G.vis) return;
  document.removeEventListener('visibilitychange', G.vis); window.removeEventListener('blur', G.blur); document.removeEventListener('fullscreenchange', G.fs); document.removeEventListener('webkitfullscreenchange', G.fs);
  window.removeEventListener('resize', G.rs); window.removeEventListener('orientationchange', G.or); document.removeEventListener('contextmenu', G.ctx);
  ['copy', 'cut', 'paste', 'dragstart'].forEach(t => document.removeEventListener(t, G.cp)); document.removeEventListener('selectstart', G.sel); document.removeEventListener('keydown', G.key, true);
  Object.keys(G).forEach(k => delete G[k]);
}
function fsNotice() {
  if (!E || $('#x-fs') || E.locked) return;
  const o = document.createElement('div'); o.id = 'x-fs'; o.className = 'lockscreen'; o.style.zIndex = 110;
  o.innerHTML = '<div class="lockbox"><div class="big" style="background:var(--pri-l);color:var(--pri-t)">' + ic('max', 's32') + '</div><h2>Mode layar penuh diperlukan</h2><p class="muted mt8">Ujian dikerjakan dalam layar penuh. Ketuk tombol di bawah untuk melanjutkan. Waktu ujian tetap berjalan.</p><button class="btn btn-primary btn-lg btn-block mt16" id="x-fs-go">' + ic('max', 's16') + 'Masuk Layar Penuh &amp; Lanjutkan</button>' + (E.fsNeed ? '' : '<button class="btn btn-ghost btn-block mt8" id="x-fs-skip">Perangkat saya tidak mendukung layar penuh</button>') + '</div>';
  document.body.appendChild(o);
  $('#x-fs-go').onclick = async () => { const ok2 = await reqFs(); if (ok2) { E.fs = true; E.fsNeed = true; E.grace = Date.now() + 2000; o.remove(); } else { E.fsNeed = false; o.remove(); toast('warn', 'Layar penuh tidak tersedia', 'Pindah tab/aplikasi tetap dicatat sebagai pelanggaran.'); } };
  const sk = $('#x-fs-skip'); if (sk) sk.onclick = () => { E.fsNeed = false; o.remove(); };
}

/* ---------- Layar kunci ---------- */
function showLock() {
  if (!E || $('#x-lock')) { return; } E.locked = true; exitFs(); const f = $('#x-fs'); f && f.remove();
  const o = document.createElement('div'); o.id = 'x-lock'; o.className = 'lockscreen'; o.style.zIndex = 130;
  o.innerHTML = '<div class="lockbox"><div class="big">' + ic('lock', 's32') + '</div><h2>Ujian Terkunci</h2><p class="muted mt8">Anda melampaui batas pelanggaran (' + E.pel + (E.batas ? '/' + E.batas : '') + '). Jawaban Anda aman. Hubungi pengawas agar ujian dibuka kembali.</p><div class="callout peach mt16" style="text-align:left" id="x-lock-st">' + ic('hourglass', 's16') + '<div class="small">Menunggu pengawas… status diperiksa otomatis.</div></div><button class="btn btn-outline btn-block mt16" id="x-lock-home">Kembali ke Beranda</button></div>';
  document.body.appendChild(o);
  $('#x-lock-home').onclick = () => { leaveExam(); };
  const poll = async () => {
    if (!E || !$('#x-lock')) return;
    try {
      const r = await call('apiStatusPeserta', E.id); syncClock(r.serverNow);
      if (r.status === 'berlangsung') { const pkg = await apiMulai(E.id, ''); if (pkg.selesai) { o.remove(); leaveExam(); return; } o.remove(); E.locked = false; E.pel = pkg.pelanggaran || 0; E.deadline = pkg.deadline; E.grace = Date.now() + 2500; Object.keys(pkg.answers || {}).forEach(k => { if (!E.ans[k] || (pkg.answers[k].t || 0) > (E.ans[k].t || 0)) E.ans[k] = pkg.answers[k]; }); updateViol(); examPaint(); toast('ok', 'Ujian dibuka kembali', 'Silakan lanjutkan mengerjakan.'); if (fsSupported()) fsNotice(); return; }
      if (r.status === 'selesai') { o.remove(); leaveExam(); return; }
    } catch (e) { /* coba lagi */ }
    E && (E.t.lock = setTimeout(poll, 4000));
  };
  E.t.lock = setTimeout(poll, 2500);
}
function leaveExam() {
  if (E) { clearTimeout(E.t.lock); stopExamTimers(); }
  S.inExam = false; sess.del('exam'); exitFs(); ['x-lock', 'x-fs', 'x-warn', 'x-sub'].forEach(i => { const e = document.getElementById(i); e && e.remove(); });
  E = null; refreshBoot(true).then(() => go('s-home', {}, { noHist: true }));
  go('s-home', {}, { noHist: true });
}

/* ---------- Selesai ---------- */
ACT.xFinish = async () => {
  if (!E || E.submitting) return;
  const bl = E.soal.findIndex(s => !isAns(s.id));
  if (bl >= 0) { E.idx = bl; examPaint(); const nv = $('#x-nav'); if (nv) nv.classList.remove('open'); window.scrollTo(0, 0); toast('warn', 'Masih ada soal yang belum dijawab', 'Anda dikembalikan ke soal No. ' + (bl + 1) + '. Jawab semua soal terlebih dahulu sebelum menyelesaikan ujian.'); return; }
  const n = E.soal.length, un = 0, dbt = E.soal.filter(s => (E.ans[s.id] || {}).r).length;
  const y = await confirmBox({ title: 'Selesaikan ujian sekarang?', icon: 'checks', ok: 'Ya, kumpulkan', cancel: 'Periksa lagi', html: '<div class="grid g3 keep2" style="margin:4px 0 12px"><div class="res-tile t-mint ta-c"><b>' + (n - un) + '</b><span class="xs muted">Dijawab</span></div><div class="res-tile t-rose ta-c"><b>' + un + '</b><span class="xs muted">Belum dijawab</span></div><div class="res-tile t-peach ta-c"><b>' + dbt + '</b><span class="xs muted">Ragu-ragu</span></div></div>' + (un || dbt ? '<span style="color:var(--err-t)"><b>Masih ada soal yang belum final.</b></span> ' : '') + 'Setelah dikumpulkan, jawaban tidak dapat diubah.' });
  if (y) finishExam(false);
};
async function finishExam(auto, already) {
  if (!E || E.submitting) return; E.submitting = true; clearTimeout(E.t.lock); const id = E.id;
  const ov = document.createElement('div'); ov.id = 'x-sub'; ov.className = 'lockscreen'; ov.style.zIndex = 140;
  ov.innerHTML = '<div class="lockbox"><div class="big" style="background:var(--pri-l);color:var(--pri-t)">' + ic('upload', 's32') + '</div><h2>' + (auto ? 'Waktu habis' : 'Mengumpulkan jawaban') + '</h2><p class="muted mt8" id="x-sub-m">Jawaban sedang dikirim dan dinilai. Jangan menutup halaman ini.</p><div class="progress mt16"><i style="width:60%"></i></div></div>';
  document.body.appendChild(ov);
  const attempt = async n => {
    try { return await call('apiSelesaiUjian', id, E.ans); }
    catch (e) { if (e.code === 'NET' || e.code === 'ERR') { if (n >= 4) throw e; $('#x-sub-m').textContent = 'Koneksi bermasalah, mencoba lagi… (' + (n + 1) + ')'; await sleep(1500 * (n + 1)); return attempt(n + 1); } throw e; }
  };
  try {
    const r = await attempt(0);
    if (r.locked) { ov.remove(); E.submitting = false; showLock(); return; }
    store.del('ans_' + id + '_' + S.user.id); const h = r.hasil;
    S.sHasil = S.sHasil.filter(x => x.ujianId !== id).concat([h]); const p = S.sPeserta.find(x => x.ujianId === id); if (p) p.status = 'selesai'; else S.sPeserta.push({ ujianId: id, status: 'selesai', waktuMulai: '', pelanggaran: E.pel });
    persistBoot(); stopExamTimers(); S.inExam = false; sess.del('exam'); exitFs(); ov.remove(); E = null;
    go('s-result', { id: id }, { noHist: true }); refreshBoot(true);
  } catch (e) {
    ov.remove(); E.submitting = false;
    openModal({ title: 'Jawaban belum terkirim', icon: 'wifioff', size: 'sm', sticky: true, noClose: true, body: '<div class="callout warn">' + ic('warn') + '<div>' + esc(e.message) + '<br><b>Jawaban Anda aman di perangkat ini.</b> Periksa koneksi lalu coba lagi.</div></div>', foot: '<button class="btn btn-primary" id="x-retry">' + ic('refresh', 's16') + 'Kirim Ulang</button>', onOpen: h => { $('#x-retry', h.el).onclick = () => { h.close(); finishExam(auto); }; } });
  }
}

/* ---------- Hasil ---------- */
ACT.sResult = el => go('s-result', { id: el.dataset.id });
ROUTES['s-hasil'] = {
  nav: 's-hasil',
  render() {
    const list = S.sHasil.slice().sort((a, b) => new Date(b.waktuSelesai) - new Date(a.waktuSelesai)), g = {};
    list.forEach(h => { const u = S.sUjian.find(x => x.id === h.ujianId); const m = (u ? mapelName(u.mapelId) : '') || h.mapel || 'Lainnya'; (g[m] = g[m] || []).push(h); });
    const names = Object.keys(g).sort();
    return pageHead('Hasil Ujian', 'Hasil ujian Anda untuk setiap mata pelajaran.', '<button class="btn btn-ghost btn-sm" data-a="sRefresh">' + ic('refresh', 's16') + 'Segarkan</button>') +
      (names.length ? '<div class="col" style="gap:20px">' + names.map(m => '<div><h2 class="mb8">' + esc(m) + ' <span class="muted small" style="font-weight:500">· ' + g[m].length + ' ujian</span></h2><div class="card card-p" style="padding:8px 20px">' + g[m].map((h, i) => '<div class="row g12 wrap" style="padding:14px 0;' + (i ? 'border-top:1px solid var(--border2)' : '') + '"><div class="exam-ico" style="background:var(--mint);color:var(--mint-t)">' + ic('checkc') + '</div><div class="grow"><b>' + esc(h.nama) + '</b><div class="muted small">Selesai ' + fDT(h.waktuSelesai) + ' · ' + fDur(h.durasiDetik) + '</div></div>' + (h.hidden ? '<span class="pill">Nilai belum diumumkan</span>' : h.esaiPending ? '<span class="pill p-warn">Menunggu penilaian esai</span>' : scorePill(h.skor)) + '<button class="btn btn-soft btn-sm" data-a="sResult" data-id="' + h.ujianId + '">Lihat Hasil</button></div>').join('') + '</div></div>').join('') + '</div>'
        : '<div class="card">' + emptyState({ icon: 'clipboard', title: 'Belum ada hasil ujian', msg: 'Hasil akan muncul di sini setelah Anda menyelesaikan ujian.' }) + '</div>');
  }
};
ROUTES['s-set'] = {
  nav: 's-set', noSoft: true,
  render() {
    const u = S.user;
    return pageHead('Pengaturan', 'Keamanan akun dan tampilan.', '') +
      '<div class="grid g2"><div class="card card-p"><div class="row g12"><div class="modal-ic">' + ic('user', 's24') + '</div><div><h2>Ganti PIN</h2><div class="muted small">' + esc(u.nama) + ' · NIS ' + esc(u.nis) + (u.kelas ? ' · Kelas ' + esc(u.kelas) : '') + (u.jurusan ? ' · ' + esc(u.jurusan) : '') + '</div></div></div>' +
      '<form data-form="pin" class="col mt16" style="gap:14px" novalidate><div class="field"><label class="label" for="p-old">PIN lama</label><input class="input" id="p-old" name="lama" type="password" autocomplete="current-password"></div><div class="field"><label class="label" for="p-new">PIN baru (4–20 karakter)</label><input class="input" id="p-new" name="baru" type="password" autocomplete="new-password" maxlength="20"></div><div class="field"><label class="label" for="p-cf">Konfirmasi PIN baru</label><input class="input" id="p-cf" name="konfirmasi" type="password" autocomplete="new-password" maxlength="20"></div><div><button class="btn btn-primary" type="submit" id="p-btn">' + ic('check', 's16') + 'Simpan PIN</button></div></form></div>' +
      '<div class="card card-p"><h2>Tampilan</h2><div class="row between mt16"><div><b>Mode gelap</b><div class="muted small">Nyaman untuk mata di ruangan redup.</div></div>' + themeBtn() + '</div></div></div>';
  }
};
ROUTES['s-result'] = {
  nav: 's-hasil',
  render(p) {
    const h = S.sHasil.find(x => x.ujianId === p.id), u = S.sUjian.find(x => x.id === p.id);
    if (!h) return '<div class="col">' + '<div class="card">' + emptyState({ icon: 'clipboard', title: 'Hasil belum tersedia', msg: 'Hasil ujian ini belum tersedia.', btn: { t: 'Kembali ke Daftar Ujian', a: 'sHome' } }) + '</div></div>';
    const kkm = S.cfg.kkm, ok2 = !h.hidden && !h.esaiPending && h.skor >= kkm, tot = (h.benar || 0) + (h.salah || 0) + (h.kosong || 0), pc = v => tot ? (v / tot * 100).toFixed(1).replace('.', ',') + '%' : '0%';
    const integ = h.pelanggaran ? 'Peringatan: ' + h.pelanggaran + '× pelanggaran' : 'Integritas: Bersih (0 Pelanggaran)';
    return '<div class="col" style="max-width:720px;margin:0 auto;width:100%;gap:16px">' + '<div class="crumb"><a href="#" data-a="nav" data-r="s-hasil">Hasil Ujian</a> &rsaquo; Detail</div>' +
      '<div class="card card-p" style="padding:32px 28px;background:linear-gradient(180deg,var(--surface),var(--pri-ll))"><div class="ta-c"><div class="check-ring">' + ic('shield', 's32') + '</div><span class="pill p-ok mt16" style="padding:6px 14px">' + ic('checkc', 's14') + 'Ujian Berhasil Diselesaikan &amp; Disimpan</span><h1 class="mt16" style="font-size:28px;line-height:36px">' + esc(h.nama) + '</h1>' + (u ? '<div class="mt8" style="color:var(--pri-t);font-weight:600">' + esc(mapelName(u.mapelId)) + ' — Kelas ' + esc(S.user.kelas || '') + '</div>' : '') +
      '<div class="meta center mt12"><span>' + ic('clock', 's14') + 'Disubmit ' + fDT(h.waktuSelesai) + '</span><span>' + ic('timer', 's14') + 'Durasi: ' + fDur(h.durasiDetik) + (u ? ' / ' + u.durasi + ' mnt' : '') + '</span><span style="color:' + (h.pelanggaran ? 'var(--peach-t)' : 'var(--ok-t)') + '">' + ic('shield', 's14') + integ + '</span></div></div>' +
      (h.hidden ? '<div class="callout mt24">' + ic('info') + '<div><b>Nilai belum ditampilkan</b>Guru belum mengizinkan nilai ditampilkan. Hasil akan diumumkan oleh guru pengampu.</div></div>'
        : '<div class="score-card mt24"><div><div class="xs muted semi upper">Total skor akhir</div><div class="score-big">' + fScore(h.skor) + '<small> / 100</small></div><div class="row g12 wrap mt8"><span class="pill" style="background:' + (ok2 ? 'var(--pri)' : 'var(--peach-t)') + ';color:#fff;padding:6px 14px">' + (h.esaiPending ? 'SEMENTARA' : ok2 ? 'LULUS / DI ATAS KKM' : 'DI BAWAH KKM') + '</span><span class="muted small">Standar KKM: ' + kkm + '</span></div></div>' + (h.esaiPending ? '<div class="callout warn" style="max-width:260px">' + ic('pencil') + '<div class="small"><b>Esai belum dinilai</b>Nilai dapat berubah setelah guru menilai ' + h.esaiPending + ' jawaban esai.</div></div>' : '<div style="width:120px;flex:none">' + ring(h.skor, 110, ok2 ? CL.pri : CL.amber, Math.round(h.skor)) + '</div>') + '</div>' +
        '<div class="grid g3 mt16 keep2" style="grid-template-columns:repeat(3,1fr)"><div class="res-tile t-mint"><div class="row between"><span class="small semi">Benar</span>' + ic('check', 's16') + '</div><b>' + h.benar + '</b><span class="xs muted">Soal · ' + pc(h.benar) + '</span></div><div class="res-tile t-rose"><div class="row between"><span class="small semi">Salah</span>' + ic('x', 's16') + '</div><b>' + h.salah + '</b><span class="xs muted">Soal · ' + pc(h.salah) + '</span></div><div class="res-tile t-gray"><div class="row between"><span class="small semi">Kosong</span>' + ic('dash', 's16') + '</div><b>' + h.kosong + '</b><span class="xs muted">Soal · ' + pc(h.kosong) + '</span></div></div>') +
      '<div class="callout mt24" style="background:var(--pri-ll);color:var(--text)"><span style="color:var(--pri)">' + ic('shield', 's24') + '</span><div class="small"><b>Validasi Pengawas &amp; Server Terkonfirmasi</b><span class="muted">Nilai telah divalidasi oleh sistem server ' + esc(S.cfg.appName) + '. Jawaban dinilai di server, bukan di perangkat siswa.</span></div></div>' +
      '<div class="row g12 wrap mt24"><button class="btn btn-soft" style="flex:1" data-a="nav" data-r="s-hasil">' + ic('arrowl', 's16') + 'Kembali ke Hasil Ujian</button>' + (h.hidden ? '' : '<button class="btn btn-primary" style="flex:1" data-a="sPdf" data-id="' + h.ujianId + '">' + ic('download', 's16') + 'Unduh Ringkasan PDF</button>') + '</div></div>' +
      '<p class="muted xs ta-c">' + esc(S.cfg.school || S.cfg.appName) + (S.cfg.tahunAjaran ? ' • Tahun Ajaran ' + esc(S.cfg.tahunAjaran) : '') + '</p></div>';
  }
};
ACT.sPdf = el => {
  const h = S.sHasil.find(x => x.ujianId === el.dataset.id); if (!h) return;
  try {
    const d = PdfDoc(false), M = 48; d.np();
    d.rect(M, 48, 6, 44, '#7C3AED'); d.text(M + 16, 66, 'Ringkasan Hasil Ujian', 20, { bold: true, color: '#5B21B6' }); d.text(M + 16, 84, (S.cfg.school || S.cfg.appName) + (S.cfg.tahunAjaran ? ' · TA ' + S.cfg.tahunAjaran : ''), 10, { color: '#6B7280' });
    let y = 130; [['Nama siswa', S.user.nama], ['NIS', String(S.user.nis)], ['Kelas', S.user.kelas || '-'], ['Ujian', h.nama], ['Diselesaikan', fDT(h.waktuSelesai)], ['Durasi', fDur(h.durasiDetik)], ['Pelanggaran', String(h.pelanggaran || 0)]].forEach(r => { d.text(M, y, r[0], 10, { bold: true, color: '#6B7280' }); d.text(M + 110, y, r[1], 11); y += 20; });
    y += 14; d.rect(M, y, 500, 90, '#EDE9FE'); d.text(M + 20, y + 24, 'NILAI AKHIR', 9, { bold: true, color: '#6D28D9' }); d.text(M + 20, y + 68, fScore(h.skor), 38, { bold: true, color: '#5B21B6' }); d.text(M + 130, y + 68, '/ 100', 14, { color: '#6B7280' });
    d.text(M + 250, y + 30, 'Benar: ' + h.benar, 12, { bold: true, color: '#047857' }); d.text(M + 250, y + 52, 'Salah: ' + h.salah, 12, { bold: true, color: '#B91C1C' }); d.text(M + 250, y + 74, 'Kosong: ' + h.kosong, 12, { bold: true, color: '#6B7280' });
    d.text(M + 380, y + 40, h.skor >= S.cfg.kkm ? 'LULUS' : 'DI BAWAH KKM', 14, { bold: true, color: h.skor >= S.cfg.kkm ? '#047857' : '#B45309' }); d.text(M + 380, y + 60, 'KKM ' + S.cfg.kkm, 10, { color: '#6B7280' });
    d.text(M, d.H - 40, 'Dokumen dibuat otomatis oleh ' + (S.cfg.appName || 'CBT Online') + ' pada ' + fDT(new Date().toISOString()), 8, { color: '#6B7280' });
    downloadBlob(d.blob(), 'hasil-' + h.nama.replace(/[^\w]+/g, '_') + '.pdf');
  } catch (e) { fail(e, 'Gagal membuat PDF'); }
};

/* ==== 90-boot ==== */
/* Titik masuk aplikasi. Aman bila file ini dipratinjau sendiri (tanpa #root dari Index.html). */
function start() { if (!document.getElementById('root')) { console.warn('CBT Online: #root tidak ditemukan. Buka lewat URL Web App, bukan pratinjau file JavaScript.'); return; } boot(); }
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();