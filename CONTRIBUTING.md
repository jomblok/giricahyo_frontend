# Cara ikut mengerjakan

Terima kasih sudah membantu. Sebelum mulai, jalankan proyek di laptop Anda
dengan [docs/SETUP.md](docs/SETUP.md), lalu baca
[docs/STRUCTURE.md](docs/STRUCTURE.md#mulai-baca-dari-mana).

## Alur kerja

1. Ambil versi terbaru dan buat cabang baru.

   ```bash
   git switch main
   git pull
   git switch -c fix/nama-singkat
   ```

2. Kerjakan perubahan.
3. Periksa hasilnya ([daftar periksa](#sebelum-membuat-pr)).
4. Commit dan kirim cabang Anda.

   ```bash
   git add nama-berkas
   git commit -m "Perbaiki tabel pohon di layar ponsel"
   git push -u origin fix/nama-singkat
   ```

5. Buka Pull Request (PR, permintaan penggabungan kode) ke `main` di GitHub.

> **Jangan langsung push ke `main`.** Setiap push ke `main` langsung tayang di
> web sungguhan.

## Nama cabang

Ikuti pola yang sudah ada di repo:

| Awalan | Untuk | Contoh |
|---|---|---|
| `feat/` | Fitur baru | `feat/ekspor-laporan` |
| `fix/` | Perbaikan | `fix/map-cluster-tooltip` |
| `docs/` | Dokumentasi | `docs/panduan-setup` |

## Pesan commit

Riwayat repo memakai dua gaya. Sampai November 2026: gaya Inggris berawalan,
misalnya `fix(map): …`. Sejak Desember 2026: kalimat pendek berbahasa Indonesia.
**Ikuti gaya terbaru:**

- Satu kalimat pendek yang menyebut hasilnya, tanpa titik di akhir.
- Kalau perlu rincian, beri satu baris kosong lalu tulis poin-poin.

```text
Pakai versi kecil foto pohon di daftar dan linimasa
```

## Aturan kode

- **Baca [DESIGN.md](DESIGN.md) sebelum mengubah tampilan.** Pakai komponen di
  `src/components/ui/` dan warna dari `src/index.css`.
- **Teks.** Semua teks lewat `t("kunci")` di `src/lib/LanguageContext.jsx`, dalam
  dua bahasa. Kalimatnya pendek dan sederhana, karena banyak pembacanya lansia.
- **Angka dan tanggal.** Pakai fungsi di `src/lib/format.js`, jangan `toFixed()`.
- **Data.** Semua permintaan lewat `src/lib/api.js`.
- **Izin.** Aturan tampil atau tidaknya tombol ada di `src/lib/izin.js`. Backend
  tetap harus memeriksa izin yang sama.
- **Paket npm.** Pasang dengan `npm ci`. Kalau menambah paket, jelaskan alasannya
  di PR dan sertakan `package-lock.json`. Jangan jalankan `npm audit fix` tanpa
  memeriksa hasilnya.
- **Rahasia.** Jangan commit `.env`. Jangan menaruh rahasia di variabel `VITE_*`.
- **Dokumentasi.** Kalau halaman, variabel, atau perintah berubah, perbarui juga
  `docs/`.

## Sebelum membuat PR

```bash
npm run lint
npm run build
```

- [ ] Keduanya selesai tanpa galat.
- [ ] Tampilan sudah dicoba di lebar 375 px dan 1280 px.
- [ ] Sudah dicoba dengan setiap peran yang terpengaruh.
- [ ] Sudah dicoba dalam Bahasa Indonesia **dan** Inggris.
- [ ] Tidak ada rahasia atau data pribadi yang ikut.

Di PR, tulis: apa yang berubah, alasannya, dan cara mengujinya. Sertakan tangkapan
layar sebelum dan sesudah kalau tampilan berubah.

TODO: tentukan siapa yang meninjau dan menggabungkan PR. Repo ini belum punya
pemeriksaan otomatis di GitHub.
