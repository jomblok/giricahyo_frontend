// src/lib/ukuranPohon.js
//
// Batas ukuran pohon, sama dengan validasi di server.
// MAKS menolak isian; JANGGAL hanya mengingatkan, karena pohon sebesar itu ada.
export const DIAMETER_MAKS = 999;
export const TINGGI_MAKS = 150;
export const DIAMETER_JANGGAL = 150;
export const TINGGI_JANGGAL = 40;

/** Kunci pesan galat untuk diameter (cm) dan tinggi (m); null kalau benar. */
export function galatUkuran(dbh, tinggi) {
  const d = Number(dbh), h = Number(tinggi);
  return {
    dbh: !(d > 0) ? "val_dbh" : d > DIAMETER_MAKS ? "val_dbh_max" : null,
    tinggi: !(h > 0) ? "val_height" : h > TINGGI_MAKS ? "val_height_max" : null,
  };
}
