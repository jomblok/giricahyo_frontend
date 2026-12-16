# Memasang dan menjalankan frontend

Panduan ini membawa Anda dari laptop kosong sampai web terbuka di
`http://localhost:5173`.

## Daftar isi

- [Prasyarat](#prasyarat)
- [1. Jalankan backend dulu](#1-jalankan-backend-dulu)
- [2. Ambil kode](#2-ambil-kode)
- [3. Pasang dependensi](#3-pasang-dependensi)
- [4. Variabel lingkungan (opsional)](#4-variabel-lingkungan-opsional)
- [5. Jalankan](#5-jalankan)
- [6. Coba masuk](#6-coba-masuk)
- [Semua perintah](#semua-perintah)
- [Memeriksa kode](#memeriksa-kode)
- [Membuka dari ponsel](#membuka-dari-ponsel)
- [Masalah umum](#masalah-umum)

## Prasyarat

| Alat | Versi | Cara memeriksa |
|---|---|---|
| Node.js | 20.19+ atau 22.12+ (syarat Vite 8) | `node -v` |
| npm | Ikut Node.js | `npm -v` |
| Git | Bebas | `git --version` |
| Backend | Berjalan di port 8000 | Buka <http://127.0.0.1:8000/api/public/stats> |

## 1. Jalankan backend dulu

Frontend hanya tampilan. Semua datanya datang dari backend. Ikuti
[panduan backend](https://github.com/jomblok/giricahyo_backend/blob/main/docs/SETUP.md)
sampai API berjalan di `http://127.0.0.1:8000`.

## 2. Ambil kode

```bash
git clone https://github.com/jomblok/giricahyo_frontend.git
cd giricahyo_frontend
```

## 3. Pasang dependensi

```bash
npm ci
```

Pakai `npm ci`, bukan `npm install`. `npm ci` memasang versi yang persis sama
dengan `package-lock.json`.

Berkas [.npmrc](../.npmrc) melarang paket menjalankan skrip saat dipasang. Ini
melindungi dari paket npm yang disusupi.

## 4. Variabel lingkungan (opsional)

**Di laptop, tidak perlu membuat `.env`.** Tanpa `.env`, permintaan ke `/api`
diteruskan ke `http://127.0.0.1:8000` oleh Vite.

| Nama | Fungsi | Contoh nilai | Wajib |
|---|---|---|---|
| `VITE_API_URL` | Alamat API. Kalau kosong, memakai `/api` | `https://api.contoh.id/api` | Di server |
| `VITE_PUBLIC_BASE_URL` | Alamat web yang dicetak di label QR | `https://contoh.id` | Sebelum mencetak QR |
| `VITE_SHOW_DEMO` | `true` menampilkan tombol akun contoh di hasil build, `false` menyembunyikannya di laptop | `false` | Tidak |

Semua nilai di atas hanya contoh. Variabel berawalan `VITE_` ikut tertulis di
kode yang diunduh peramban, jadi **jangan pernah menaruh rahasia di sana**.

## 5. Jalankan

```bash
npm run dev
```

Buka <http://localhost:5173>. Perubahan kode langsung terlihat tanpa memuat
ulang.

## 6. Coba masuk

Di mode pengembangan, halaman login menampilkan tombol akun contoh. Tombol itu
mengisi email dan kata sandi secara otomatis.

Akun itu hanya ada kalau basis data backend diisi dengan data contoh (seeder).

## Semua perintah

| Perintah | Fungsi |
|---|---|
| `npm run dev` | Menjalankan server pengembangan |
| `npm run build` | Membuat hasil akhir di folder `dist/` |
| `npm run preview` | Membuka hasil build di laptop |
| `npm run lint` | Memeriksa kode dengan ESLint |

## Memeriksa kode

```bash
npm run lint
npm run build
```

Keduanya harus selesai tanpa galat. Frontend belum punya tes otomatis.

TODO: tambahkan tes otomatis.

Karena itu, tampilan perlu dicoba sendiri di lebar 375 px (ponsel) dan 1280 px
(laptop), dengan setiap peran yang terpengaruh.

## Membuka dari ponsel

1. Pastikan ponsel dan laptop memakai Wi-Fi yang sama.
2. Jalankan:

   ```bash
   npm run dev -- --host
   ```

3. Buka alamat `Network` yang muncul di terminal dari ponsel.

Kosongkan `VITE_API_URL`. Kalau diisi `127.0.0.1`, ponsel akan memanggil
dirinya sendiri.

Kamera dan GPS hanya diizinkan peramban lewat HTTPS atau `localhost`, jadi
pemindai QR dan tombol lokasi tidak jalan lewat alamat Wi-Fi ini.

## Masalah umum

| Pesan atau gejala | Penyebab | Solusi |
|---|---|---|
| "Tidak ada koneksi ke server" saat masuk, atau galat kode 500 | Backend mati | Nyalakan backend di port 8000 |
| Halaman terbuka, semua data gagal dimuat | `VITE_API_URL` di `.env` salah | Kosongkan, lalu jalankan ulang `npm run dev` |
| Perubahan `.env` tidak terasa | Vite hanya membaca `.env` saat mulai | Hentikan, lalu jalankan ulang |
| `npm ci` gagal karena versi Node | Node terlalu lama | Pasang Node 22.12 ke atas |
| Port 5173 sudah dipakai | Server lain masih jalan | Pakai alamat yang ditampilkan Vite, atau matikan server lama |
| Build gagal: "vercel.json tidak sama dengan headerKeamanan()" | Header keamanan hanya diubah di satu berkas | Samakan `vercel.json` dan `vite.config.js` |
| Foto pohon kosong | Foto di basis data menunjuk ke tempat lain | Periksa `PHOTO_DISK` di backend dan aturan `/foto/` di `vercel.json` |
