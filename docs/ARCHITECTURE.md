# Cara kerja aplikasi

## Daftar isi

- [Gambaran besar](#gambaran-besar)
- [Susunan aplikasi](#susunan-aplikasi)
- [Cara data diambil](#cara-data-diambil)
- [Login dan peran](#login-dan-peran)
- [Saat tidak ada sinyal](#saat-tidak-ada-sinyal)
- [Foto pohon](#foto-pohon)
- [Label QR](#label-qr)
- [Keamanan peramban](#keamanan-peramban)
- [Kecepatan](#kecepatan)
- [Aturan tampilan](#aturan-tampilan)

## Gambaran besar

```mermaid
flowchart LR
    U[Pengguna] --> V["Frontend React<br/>(Vercel)"]
    V -->|"JSON"| B["Backend Laravel<br/>(Railway)"]
    V -->|"/foto/…"| R["Cloudflare R2"]
    B --> D[("MySQL")]
    B -->|simpan foto| R
```

Frontend hanya menampilkan dan mengirim data. Aturan, perhitungan karbon, harga,
dan izin akses ditentukan backend
([penjelasannya](https://github.com/jomblok/giricahyo_backend/blob/main/docs/ARCHITECTURE.md)).

## Susunan aplikasi

Data yang dipakai banyak komponen disimpan di **React Context** (cara bawaan
React untuk membagikan data). Tidak ada pustaka tambahan untuk ini.

```mermaid
flowchart TD
    M[main.jsx] --> T[Tema]
    T --> L[Bahasa]
    L --> TO[Pesan singkat di layar]
    TO --> A[Sesi login]
    A --> P[Periode]
    P --> PR[Mode presentasi]
    PR --> APP["App.jsx: memilih halaman"]
    APP --> H["pages/"]
    H --> C["components/"]
    C --> API["lib/useApi.jsx → lib/api.js"]
```

## Cara data diambil

```mermaid
sequenceDiagram
    participant K as Komponen
    participant A as api.js
    participant B as Backend
    K->>A: Minta data lewat useApi
    alt Simpanan kurang dari 30 detik
        A-->>K: Langsung dari simpanan
    else 30 detik sampai 5 menit
        A-->>K: Tampilkan simpanan dulu
        A->>B: Minta data baru di belakang layar
        B-->>A: Data baru
        A-->>K: Layar diperbarui
    else Lebih lama atau belum ada
        A->>B: Minta data
        B-->>A: Data
        A-->>K: Tampilkan
    end
```

- Simpanan dikosongkan setiap ada data yang diubah, saat masuk, dan saat keluar.
- Permintaan yang sama pada saat bersamaan digabung menjadi satu.
- Semua permintaan **harus** lewat `src/lib/api.js`. Jangan memakai `fetch()`
  langsung di komponen.

Di laptop, `/api` diteruskan Vite ke `127.0.0.1:8000`. Di server, alamatnya
diambil dari `VITE_API_URL`.

## Login dan peran

1. Setelah masuk, token disimpan di `localStorage` (penyimpanan peramban) dan
   dikirim di setiap permintaan.
2. Halaman langsung tampil dari akun yang tersimpan. Token diperiksa di belakang
   layar.
3. Jawaban 401 (token tidak berlaku) atau akun yang dinonaktifkan membuat
   pengguna keluar. Sinyal yang hilang **tidak** membuat pengguna keluar.

Penjaga peran di `App.jsx` dan `izin.js` hanya mengatur **tampilan**. Penjaga
sebenarnya ada di backend.

## Saat tidak ada sinyal

Dua kiriman petani disimpan di ponsel lalu dikirim otomatis saat sinyal kembali:

- laporan (kondisi dan pohon baru);
- foto pohon.

Kiriman lain sengaja tidak disimpan. Menghapus pohon atau membuat sertifikat
yang baru terkirim berjam-jam kemudian akan mengejutkan.

Kiriman yang tertunda hanya dikirim oleh akun yang membuatnya. Kodenya di
`src/lib/offlineQueue.js` dan `src/components/OfflineIndicator.jsx`.

Service worker (`public/sw.js`) menyimpan berkas aplikasi agar web tetap bisa
dibuka. Data dari `/api/` dan foto dari `/foto/` tidak disimpan. Kalau ikon atau
berkas di `public/` diganti, naikkan `VERSI` di `sw.js` agar pengguna tidak
melihat berkas lama. Service worker hanya aktif di hasil build.

## Foto pohon

Foto tersimpan di Cloudflare R2, tetapi dimuat lewat alamat web sendiri
(`/foto/…`). Alasannya, sebagian penyedia internet di Indonesia memblokir alamat
`r2.dev`.

| Tempat | Yang meneruskan `/foto/` ke R2 |
|---|---|
| Server | `vercel.json` |
| Laptop | Proxy di `vite.config.js`. Alamatnya dibaca dari `vercel.json` |

Selalu pakai `alamatFoto()` dari `src/lib/alamatFoto.js` untuk menampilkan foto.

## Label QR

QR berisi alamat `/pohon/:id`. Label ini dicetak dan dipasang di pohon, jadi
alamatnya harus bertahan bertahun-tahun.

> Isi `VITE_PUBLIC_BASE_URL` dengan alamat tetap **sebelum** mencetak label.
> Kalau kosong, QR memakai alamat yang sedang dibuka. Label yang dicetak dari
> `localhost` tidak akan pernah bisa dipakai.

## Keamanan peramban

Header keamanan ditulis di dua berkas: `vite.config.js` (laptop) dan
`vercel.json` (server). Build sengaja gagal kalau keduanya berbeda.

Satu pengecualian: **Content-Security-Policy (CSP) belum ada di `vercel.json`**,
jadi belum aktif di server. CSP adalah daftar alamat yang boleh dihubungi
halaman. Cara memasangnya ada di
[DEPLOYMENT.md](DEPLOYMENT.md#memasang-csp).

Akibatnya di laptop: kalau menambah layanan luar (peta, gambar, API lain),
alamatnya harus ditambahkan ke CSP di `vite.config.js`. Kalau tidak, peramban
memblokirnya.

## Kecepatan

| Yang dilakukan | Alasan |
|---|---|
| Setiap halaman dimuat saat dibuka | Unduhan pertama tetap kecil |
| Berkas halaman diunduh saat menunya disorot atau disentuh | Halaman terasa langsung terbuka |
| Grafik, peta, dan kamera dimuat saat dibutuhkan | Ketiganya berkas besar |
| `memo` pada tabel, grafik, dan peta | Mengurangi penggambaran ulang Ringkasan 30–50% |
| Bagian Ringkasan di ponsel bisa dibuka-tutup | Permintaan turun dari 11 ke 7 |

## Aturan tampilan

Rinciannya ada di [DESIGN.md](../DESIGN.md). Yang paling sering dibutuhkan:

- Di bawah 1024 px, menu samping berganti menjadi menu bawah.
- Halaman tidak boleh bergeser ke samping di lebar 375 px.
- Angka memakai koma desimal. Koordinat GPS tetap memakai titik.
- Semua teks lewat kamus (`t("kunci")`), dalam dua bahasa.
- Sertifikat dicetak tepat satu lembar A4 mendatar.
