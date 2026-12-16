# Giricahyo Carbon — Frontend

Tampilan web untuk dasbor karbon komunitas **Koperasi Griya Jati Rasa (GJR)** di
Desa Giricahyo, Gunungkidul. Di sini koperasi memantau pohon dan dana karbon,
petani melihat pohon dan gajinya, dan pendukung melihat dampak dukungannya.

- Web: <https://giricahyotest1.vercel.app>
- API dan basis data ada di repositori terpisah:
  [jomblok/giricahyo_backend](https://github.com/jomblok/giricahyo_backend)

## Daftar isi

- [Fitur utama](#fitur-utama)
- [Siapa yang memakai](#siapa-yang-memakai)
- [Teknologi](#teknologi)
- [Tangkapan layar](#tangkapan-layar)
- [Mulai cepat](#mulai-cepat)
- [Struktur singkat](#struktur-singkat)
- [Dokumentasi lain](#dokumentasi-lain)
- [Lisensi](#lisensi)

## Fitur utama

- **Data pohon** dengan peta, foto, grafik pertumbuhan, dan label QR.
- **Halaman publik pohon.** Siapa pun yang memindai QR di batang pohon bisa
  melihatnya tanpa login.
- **Laporan lapangan** dari petani, dengan foto. Tetap bisa dikirim saat tidak
  ada sinyal: disimpan dulu, lalu terkirim otomatis.
- **Sertifikat dukungan** yang bisa dicetak di kertas A4.
- **Dana dan gaji karbon.**
- **Dua bahasa** (Indonesia dan Inggris), serta tema terang dan gelap.
- **Ramah ponsel dan pengguna lansia.** Tulisan besar, kalimat pendek.

## Siapa yang memakai

| Peran di kode | Sebutan di layar | Yang bisa dilakukan |
|---|---|---|
| `admin` | Koperasi GJR | Memantau semua data, mengurus dana, sertifikat, dan akun |
| `kopdes` | Kopdes (Koperasi Desa) | Memasukkan data pohon dan meninjau laporan petani |
| `farmer` | Petani | Melihat pohon dan gajinya, mengirim laporan |
| `buyer` | Pendukung | Mendukung pohon, melihat dampak dan sertifikat |
| (tanpa login) | Tamu | Melihat halaman pohon dari QR dan tautan dampak |

Daftar halaman tiap peran ada di
[docs/STRUCTURE.md](docs/STRUCTURE.md#halaman-dan-peran).

## Teknologi

| Teknologi | Fungsi | Versi |
|---|---|---|
| React | Membangun tampilan | ^19.2.6 |
| React Router | Perpindahan halaman | ^7.18.0 |
| Vite | Server pengembangan dan pembuat hasil akhir (build) | ^8.0.12 |
| Tailwind CSS | Gaya tampilan | ^4.3.1 |
| Recharts | Grafik | ^3.8.1 |
| Leaflet + react-leaflet | Peta | ^1.9.4, ^5.0.0 |
| qrcode.react | Membuat QR | ^4.2.0 |
| html5-qrcode | Memindai QR dengan kamera | ^2.3.8 |
| lucide-react | Ikon | ^1.21.0 |
| ESLint | Pemeriksa kode | ^10.3.0 |

Daftar lengkapnya ada di [package.json](package.json).

## Tangkapan layar

Gambar diambil dari aplikasi yang sebenarnya pada 16 Desember 2026.

**Halaman masuk**

![Halaman masuk](docs/images/masuk.webp)

**Koperasi GJR: Ringkasan**

![Ringkasan Koperasi GJR](docs/images/admin-ringkasan.webp)

**Kopdes: daftar pohon**

![Daftar pohon di akun Kopdes](docs/images/kopdes-pohon.webp)

**Pendukung: memilih pohon**

![Ringkasan pendukung](docs/images/pendukung-ringkasan.webp)

**Di ponsel**

| Petani: Ringkasan | Petani: Cara mengukur | Tamu: hasil pindai QR |
|---|---|---|
| ![Ringkasan petani](docs/images/petani-ringkasan.webp) | ![Cara mengukur pohon](docs/images/petani-cara-ukur.webp) | ![Kartu pohon publik](docs/images/publik-pohon.webp) |

## Mulai cepat

Butuh Node.js 20.19+ atau 22.12+, dan
[backend](https://github.com/jomblok/giricahyo_backend) yang berjalan di
`http://127.0.0.1:8000`.

```bash
git clone https://github.com/jomblok/giricahyo_frontend.git
cd giricahyo_frontend
npm ci
npm run dev
```

Buka <http://localhost:5173>. Panduan rinci ada di
[docs/SETUP.md](docs/SETUP.md).

## Struktur singkat

```text
src/
├── App.jsx        daftar halaman dan siapa yang boleh membukanya
├── main.jsx       titik mulai aplikasi
├── index.css      warna, huruf, dan aturan cetak
├── pages/         satu berkas per halaman
├── components/    bagian tampilan; ui/ berisi komponen dasar
├── lib/           pemanggil API, login, bahasa, format angka
└── dev/           alat pemeriksa tampilan, hanya saat pengembangan
public/            ikon, foto jenis pohon, service worker
docs/              dokumentasi
```

Penjelasan lengkap: [docs/STRUCTURE.md](docs/STRUCTURE.md).

## Dokumentasi lain

| Dokumen | Isi |
|---|---|
| [docs/SETUP.md](docs/SETUP.md) | Memasang dan menjalankan dari nol |
| [docs/STRUCTURE.md](docs/STRUCTURE.md) | Isi folder, halaman tiap peran, urutan membaca kode |
| [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) | Cara kerja aplikasi: data, login, tanpa sinyal, foto |
| [docs/DEPLOYMENT.md](docs/DEPLOYMENT.md) | Pemasangan di Vercel |
| [DESIGN.md](DESIGN.md) | Aturan desain. Baca sebelum mengubah tampilan |
| [CONTRIBUTING.md](CONTRIBUTING.md) | Cara ikut mengerjakan |
| [API backend](https://github.com/jomblok/giricahyo_backend/blob/main/docs/API.md) | Daftar endpoint |
| [Basis data](https://github.com/jomblok/giricahyo_backend/blob/main/docs/DATABASE.md) | Tabel dan relasi |

## Lisensi

© 2026 Koperasi Griya Jati Rasa, Desa Giricahyo. Hak cipta dilindungi.

Kode ini bukan kode terbuka. Jangan memakai, menyalin, atau menyebarkannya tanpa
izin pemilik.
