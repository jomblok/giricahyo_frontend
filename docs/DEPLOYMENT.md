# Memasang di server

Frontend berjalan di **Vercel**. Backend dan basis data dipasang terpisah
([panduannya](https://github.com/jomblok/giricahyo_backend/blob/main/docs/DEPLOYMENT.md)).

## Daftar isi

- [Cara kerja deploy](#cara-kerja-deploy)
- [Variabel di Vercel](#variabel-di-vercel)
- [Memasang dari awal](#memasang-dari-awal)
- [Isi vercel.json](#isi-verceljson)
- [Memasang CSP](#memasang-csp)
- [Memeriksa setelah deploy](#memeriksa-setelah-deploy)
- [Masalah umum](#masalah-umum)

## Cara kerja deploy

```mermaid
flowchart LR
    A["Push ke main"] --> B["Vercel menjalankan<br/>npm run build"]
    B --> C["Folder dist/ tayang"]
```

**Push ke `main` langsung masuk ke web sungguhan:**
<https://giricahyotest1.vercel.app>

## Variabel di Vercel

| Nama | Fungsi | Contoh nilai | Wajib |
|---|---|---|---|
| `VITE_API_URL` | Alamat API lengkap, diakhiri `/api` | `https://api.contoh.id/api` | Ya |
| `VITE_PUBLIC_BASE_URL` | Alamat tetap untuk label QR | `https://contoh.id` | Sebelum mencetak QR |
| `VITE_SHOW_DEMO` | Tombol akun contoh. Jangan diisi `true` di server | (kosong) | Tidak |

Nilai ini ditulis ke kode saat build. Setelah mengubahnya, **deploy ulang**.

TODO: pastikan `VITE_PUBLIC_BASE_URL` sudah berisi alamat tetap sebelum label QR
dicetak.

## Memasang dari awal

1. Pasang backend lebih dulu dan catat alamat API-nya.
2. Di Vercel, buat proyek dari repo GitHub ini. Vercel mengenali Vite sendiri.
3. Isi `VITE_API_URL`.
4. Di `vercel.json`, sesuaikan alamat tujuan `/foto/` dengan alamat publik R2
   milik Anda.
5. Deploy dan catat alamat webnya.
6. Di backend, isi `FRONTEND_URL` atau `CORS_ALLOWED_ORIGINS` dengan alamat web
   itu.

TODO: tulis siapa yang memegang akses Vercel.

## Isi vercel.json

| Bagian | Fungsi |
|---|---|
| `rewrites` `/foto/…` | Meneruskan foto ke Cloudflare R2 |
| `rewrites` lainnya | Semua alamat membuka `index.html`. Tanpa ini, tautan dari QR menjadi 404 |
| `headers` | Header keamanan, dan simpanan foto selama 1 hari |

Kalau header keamanan diubah, ubah juga di `vite.config.js`. Build gagal kalau
berbeda.

## Memasang CSP

Content-Security-Policy (CSP) membatasi alamat yang boleh dihubungi halaman.
Header ini **belum aktif di server**. Langkah yang tertulis di
`vite.config.js`:

1. Isi `VITE_API_URL` dengan alamat API server.
2. Jalankan `npm run build`.
3. Salin nilai `Content-Security-Policy` dari `dist/_headers` ke bagian
   `headers` di `vercel.json`.

Coba dulu sebelum masuk ke `main`. Alamat API yang salah di CSP akan memblokir
semua data.

## Memeriksa setelah deploy

1. Buka web. Angka jumlah pohon di halaman login harus muncul.
2. Buka satu tautan `/pohon/<ID pohon>` langsung. Harus tampil tanpa login.
3. Masuk dan lihat satu foto pohon.
4. Kalau tampilan masih lama, muat ulang halaman. Service worker mungkin masih
   menyimpan berkas lama.

## Masalah umum

| Gejala | Penyebab | Solusi |
|---|---|---|
| Semua data gagal dimuat | `VITE_API_URL` salah, atau backend belum mengizinkan alamat web | Periksa variabel ini dan `CORS_ALLOWED_ORIGINS` di backend, lalu deploy ulang |
| Variabel sudah diubah tetapi tidak terasa | Nilainya ditulis saat build | Deploy ulang |
| Foto kosong | Alamat R2 di `vercel.json` salah | Samakan dengan `R2_PUBLIC_URL` di backend |
| Ikon atau berkas lama masih muncul | Simpanan service worker | Naikkan `VERSI` di `public/sw.js` |
