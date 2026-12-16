# Struktur folder

## Daftar isi

- [Pohon folder](#pohon-folder)
- [Berkas penting di lib](#berkas-penting-di-lib)
- [Komponen dasar](#komponen-dasar)
- [Halaman dan peran](#halaman-dan-peran)
- [Mulai baca dari mana](#mulai-baca-dari-mana)
- [Mau mengubah sesuatu?](#mau-mengubah-sesuatu)

## Pohon folder

```text
.
├── docs/                   dokumentasi; images/ berisi tangkapan layar
├── public/
│   ├── foto-jenis/         gambar contoh jenis pohon
│   ├── favicon.svg         ikon di tab peramban
│   ├── manifest.webmanifest  nama dan ikon saat dipasang di ponsel
│   └── sw.js               service worker, agar web terbuka tanpa sinyal
├── src/
│   ├── App.jsx             daftar halaman dan penjaga peran
│   ├── main.jsx            titik mulai aplikasi
│   ├── index.css           warna, huruf, aturan cetak
│   ├── pages/              32 halaman
│   ├── components/         59 komponen fitur
│   │   └── ui/             komponen dasar yang dipakai ulang
│   ├── lib/                API, login, bahasa, format, dan pembantu
│   └── dev/                pemeriksa tampilan, tidak ikut ke hasil build
├── .env.example            contoh pengaturan
├── .npmrc                  pengaman saat memasang paket npm
├── DESIGN.md               aturan desain
├── eslint.config.js        aturan pemeriksa kode
├── index.html              halaman HTML tempat React dipasang
├── vercel.json             aturan alamat dan header di Vercel
└── vite.config.js          pengaturan Vite, proxy, dan header keamanan
```

Service worker adalah skrip yang berjalan di belakang halaman dan menyimpan
berkas aplikasi di peramban.

## Berkas penting di lib

| Berkas di `src/lib/` | Fungsi |
|---|---|
| `api.js` | Satu-satunya pintu ke backend: token, galat, dan simpanan data |
| `useApi.jsx` | Mengambil data untuk komponen, plus tampilan memuat, galat, dan kosong |
| `AuthContext.jsx` | Sesi login |
| `izin.js` | Aturan siapa boleh melakukan apa di tampilan |
| `navConfig.js` | Isi menu tiap peran |
| `halaman.js` | Pemuat halaman, supaya halaman terbuka lebih cepat |
| `LanguageContext.jsx` | Kamus teks Indonesia dan Inggris |
| `format.js` | Format angka, rupiah, ukuran, dan tanggal |
| `packageCatalog.js` | Paket dukungan dan harganya. Harus sama dengan backend |
| `offlineQueue.js` | Antrean kiriman saat tidak ada sinyal |
| `draf.js` | Menyimpan isian yang belum terkirim |
| `alamatFoto.js` | Mengubah alamat foto agar dimuat lewat `/foto/` |
| `tautanPublik.js` | Alamat yang dicetak di QR |

## Komponen dasar

Folder `src/components/ui/` berisi tombol, kartu, tabel, isian tanggal, pilihan,
dan dialog. Pakai yang sudah ada sebelum membuat yang baru. Aturannya ada di
[DESIGN.md](../DESIGN.md).

## Halaman dan peran

Sumbernya [src/App.jsx](../src/App.jsx).

### Tanpa login

| Alamat | Berkas di `src/pages/` | Isi |
|---|---|---|
| `/login` | `LoginPage.jsx` | Masuk |
| `/pohon/:id` | `PublicTreePage.jsx` | Info pohon dari QR |
| `/dampak-publik/:token` | `PublicImpactPage.jsx` | Dampak yang dibagikan pendukung |

### Koperasi GJR dan Kopdes

| Alamat | Berkas di `src/pages/` | Isi | Siapa |
|---|---|---|---|
| `/` | `DashboardPage.jsx` | Ringkasan | Keduanya |
| `/pohon` | `TreesPage.jsx` | Daftar pohon | Keduanya |
| `/jenis-pohon` | `SpeciesCatalogPage.jsx` | Katalog jenis pohon | Keduanya |
| `/petani` | `FarmersPage.jsx` | Daftar petani | Keduanya |
| `/perbandingan` | `GroupComparisonPage.jsx` | Perbandingan antarlokasi | Keduanya |
| `/peta` | `MapPage.jsx` | Peta sebaran pohon | Keduanya |
| `/perlu-tindakan` | `NeedsActionPage.jsx` | Hal yang menunggu ditangani | Keduanya |
| `/periode-ukur` | `MeasurementCyclesPage.jsx` | Periode ukur | Keduanya |
| `/laporan` | `VerifyReportsPage.jsx` | Meninjau laporan petani | Keduanya. Hanya Kopdes yang memutuskan |
| `/generate-qr` | `GenerateQrPage.jsx` | Tambah pohon dan buat QR | Keduanya |
| `/qr-massal` | `BulkQrPage.jsx` | Cetak banyak QR | Keduanya |
| `/laporan-cetak` | `PrintReportPage.jsx` | Laporan siap cetak | Keduanya |
| `/dana` | `FundPage.jsx` | Dana karbon | Koperasi GJR |
| `/sertifikat` | `ManageCertificatesPage.jsx` | Sertifikat | Koperasi GJR |
| `/pengguna` | `ManageUsersPage.jsx` | Akun | Koperasi GJR |
| `/audit` | `AuditLogPage.jsx` | Catatan perubahan | Koperasi GJR |

### Petani

| Alamat | Berkas di `src/pages/` | Isi |
|---|---|---|
| `/` | `FarmerDashboardPage.jsx` | Ringkasan |
| `/pohon-saya` | `MyTreesPage.jsx` | Pohon miliknya |
| `/gaji` | `MySalaryPage.jsx` | Gaji karbon |
| `/daftar-pohon` | `RegisterTreePage.jsx` | Mendaftarkan pohon baru |
| `/laporan-saya` | `MyReportsPage.jsx` | Laporan yang pernah dikirim |
| `/peta-kebun` | `MyGardenMapPage.jsx` | Peta pohon miliknya |
| `/dana-desa` | `FundTransparencyPage.jsx` | Transparansi dana |
| `/cara-ukur` | `MeasurementGuidePage.jsx` | Panduan mengukur pohon |

### Pendukung

| Alamat | Berkas di `src/pages/` | Isi |
|---|---|---|
| `/` | `BuyerDashboardPage.jsx` | Ringkasan dan pohon yang bisa didukung |
| `/dukungan` | `SupportedTreesPage.jsx` | Pohon yang didukung |
| `/dampak` | `MyImpactPage.jsx` | Dampak dukungannya |
| `/sertifikat-saya` | `MyCertificatesSheetPage.jsx` | Lembar sertifikat |

Alamat lain menampilkan `NotFoundPage.jsx`.

## Mulai baca dari mana

1. [src/App.jsx](../src/App.jsx) — semua halaman dan siapa yang boleh
   membukanya.
2. [src/lib/izin.js](../src/lib/izin.js) — beda tugas Koperasi GJR dan Kopdes.
   Berkasnya pendek.
3. [src/lib/api.js](../src/lib/api.js) — cara data diminta dan disimpan.
4. [src/lib/useApi.jsx](../src/lib/useApi.jsx) — cara komponen memakai data itu.
5. [src/pages/TreesPage.jsx](../src/pages/TreesPage.jsx) — contoh satu halaman.
6. [DESIGN.md](../DESIGN.md) — sebelum mengubah tampilan apa pun.

Setelah itu lanjut ke [ARCHITECTURE.md](ARCHITECTURE.md).

## Mau mengubah sesuatu?

| Kalau ingin… | Buka |
|---|---|
| Menambah halaman | `src/pages/`, lalu daftarkan di `halaman.js`, `App.jsx`, dan `navConfig.js` |
| Mengubah teks | `src/lib/LanguageContext.jsx`, untuk **kedua** bahasa |
| Mengubah warna atau huruf | `src/index.css`, setelah membaca `DESIGN.md` |
| Memanggil endpoint baru | `src/lib/api.js` |
| Menyembunyikan tombol untuk peran tertentu | `src/lib/izin.js` |
| Mengubah harga paket | `src/lib/packageCatalog.js` **dan** `TreeAdoption.php` di backend |
