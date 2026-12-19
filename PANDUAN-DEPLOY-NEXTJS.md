# Panduan Deploy CBT Online ke Next.js (Vercel)

Arsitektur TIDAK berubah: **Next.js/Vercel (halaman) → Google Apps Script (Kode.gs) → Supabase (data)**.
Next.js hanya membungkus file lama. `index.html`, `css/`, `js/` dilayani apa adanya dari folder `public/`,
jadi data, login, dan URL Apps Script Anda tetap sama.

## Isi paket
    package.json        dependensi Next.js (next, react, react-dom)
    next.config.js      "/" -> /index.html, header cache & keamanan
    app/layout.js       layout minimal (wajib agar Next.js valid)
    app/not-found.js    halaman 404
    public/index.html   aplikasi (tidak diubah)
    public/css/         style.css
    public/js/          app.js, config.js  <- GAS_URL sudah terisi
    backend/            Kode.gs, Supabase.gs (arsip, TIDAK dipublikasikan)
    .gitignore  .nvmrc  (Node 20)

## Langkah (tanpa error)
1. **Cadangkan** repo GitHub lama (buat branch `backup-lama` atau salin zip-nya).
2. Di repo GitHub, hapus file lama di root (`index.html`, `css/`, `js/`, `vercel.json`, `.vercelignore`, `.nojekyll`),
   lalu unggah SEMUA isi paket ini ke root repo (struktur persis seperti di atas, `package.json` harus di root).
   Jangan unggah `node_modules` dan `.next`.
3. Pastikan `public/js/config.js` berisi `GAS_URL` Anda yang berakhiran `/exec` (sudah terisi di paket ini).
4. Di Vercel: **Project Settings → General**
   - Framework Preset: **Next.js** (jika masih "Other", ubah ke Next.js)
   - Root Directory: kosong (root repo)
   - Build Command: `next build` (default) · Output Directory: **kosongkan** (jangan isi `public`)
   - Install Command: default · Node.js Version: 20.x
5. **Deployments → Redeploy** (centang "Use existing Build Cache" dimatikan agar bersih).
6. Buka domain Anda, tekan Ctrl+Shift+R, lalu coba login.

## Tidak perlu env variable
Kunci Supabase tetap hanya di Script Properties Apps Script. Vercel tidak butuh variabel apa pun.

## Backend Apps Script
Tidak berubah. Jika `Kode.gs` belum diperbarui (fitur wacana `apiWacanaSoal`), salin `backend/Kode.gs` ke
proyek Apps Script → **Deploy → Manage deployments → Edit → New version → Deploy** (URL /exec tetap sama).

## Menjalankan di komputer (opsional)
    npm install
    npm run dev      # http://localhost:3000
    npm run build && npm start

## Jika ada masalah
| Gejala | Penyebab | Solusi |
|---|---|---|
| 404 NOT_FOUND di halaman utama | Framework Preset bukan Next.js, atau `package.json` tidak di root | Ubah preset ke Next.js; pindahkan `package.json` ke root repo |
| Build gagal "No Output Directory named public" | Output Directory diisi | Kosongkan Output Directory |
| Halaman putih / "Endpoint tidak dikenal" | `config.js` salah atau Kode.gs belum di-deploy versi baru | Cek GAS_URL; deploy ulang Apps Script |
| Tampilan lama masih muncul | Cache browser | Ctrl+Shift+R |
| Build gagal soal versi Node | Node terlalu lama | Set Node.js 20.x di Vercel |
| Login gagal CORS | Web App tidak "Anyone" | Apps Script → Deploy → Who has access: Anyone |

## Kenapa file lama ditaruh di `public/`?
Next.js menyajikan isi `public/` apa adanya di alamat yang sama (`/js/app.js`, `/css/style.css`),
sehingga `index.html` lama bekerja tanpa diubah satu baris pun. Sudah diuji: build sukses,
`/`, `/index.html`, `/js/*`, `/css/*` mengembalikan 200 dengan tipe yang benar.
