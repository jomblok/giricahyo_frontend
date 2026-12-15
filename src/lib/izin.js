// src/lib/izin.js — satu tempat aturan "siapa boleh apa" di antarmuka.
//
// Pembagian tugas: kopdes (Koperasi Desa) MENGINPUT data lapangan; admin
// (Koperasi GJR) MEMANTAU dan MEMUTUSKAN, serta memegang keuangan dan
// penjualan (dana masuk, sertifikat, buyer) — kopdes tidak melihat ketiganya.
// Aturan ini hanya merapikan tampilan — penjaga sesungguhnya tetap middleware route di backend (tombol yang pasti 403
// sekadar tidak ditampilkan).

// Boleh MELIHAT seluruh data (admin + kopdes).
export const isPengelola = (u) => u?.role === "admin" || u?.role === "kopdes";
export const isKopdes = (u) => u?.role === "kopdes";
// Koperasi GJR.
export const isGjr = (u) => u?.role === "admin";

// aksi:
//   "input"    → pohon, foto, jenis, status petani, periode ukur, review
//                laporan                                     → kopdes
//   "putuskan" → dana masuk, buat/verifikasi/batal/perpanjang sertifikat,
//                hitung gaji, kelola akun, audit             → admin
export function boleh(user, aksi) {
  if (aksi === "input") return isKopdes(user);
  if (aksi === "putuskan") return isGjr(user);
  return false;
}
