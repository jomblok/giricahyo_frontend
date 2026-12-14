// src/lib/izin.js — satu tempat aturan "siapa boleh apa" di antarmuka.
//
// Pembagian tugas: kopdes (Koperasi Desa) MENGINPUT data; admin (Koperasi GJR)
// MEMANTAU dan MEMUTUSKAN. Aturan ini hanya merapikan tampilan — penjaga
// sesungguhnya tetap middleware route di backend (tombol yang pasti 403
// sekadar tidak ditampilkan).

// Boleh MELIHAT seluruh data (admin + kopdes).
export const isPengelola = (u) => u?.role === "admin" || u?.role === "kopdes";
export const isKopdes = (u) => u?.role === "kopdes";
// Koperasi GJR.
export const isGjr = (u) => u?.role === "admin";

// aksi:
//   "input"    → pohon, foto, jenis, status petani, periode ukur, review
//                laporan, dana masuk, buat sertifikat       → kopdes
//   "putuskan" → verifikasi/batal sertifikat, hitung gaji,
//                kelola akun, audit                          → admin
export function boleh(user, aksi) {
  if (aksi === "input") return isKopdes(user);
  if (aksi === "putuskan") return isGjr(user);
  return false;
}
