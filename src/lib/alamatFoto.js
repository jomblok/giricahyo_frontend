// src/lib/alamatFoto.js — foto pohon dimuat lewat alamat website sendiri.
//
// Basis data menyimpan alamat publik bucket R2 (https://pub-….r2.dev/…).
// Sebagian penyedia internet di Indonesia memblokir r2.dev (terbukti di
// MyRepublic: DNS-nya dibelokkan ke block.myrepublic.co.id), sehingga foto
// kosong padahal berkasnya ada. Di sini alamatnya diubah jadi /foto/…, yang
// diteruskan ke R2 oleh Vercel (vercel.json) atau proxy Vite (vite.config.js).
//
// Data URI lama, foto di disk lokal, dan URL luar dikembalikan apa adanya.
const FOTO_R2 = /^https:\/\/pub-[0-9a-f]+\.r2\.dev\/foto-pohon\//;

export function alamatFoto(url) {
  return url?.replace(FOTO_R2, "/foto/");
}
