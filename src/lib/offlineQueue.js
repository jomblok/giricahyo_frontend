// src/lib/offlineQueue.js — antrean kiriman saat tidak ada sinyal.
//
// MASALAH YANG DIPECAHKAN. Petani berdiri di depan pohon di Gunungkidul. Tanpa
// sinyal, setiap tombol kirim gagal dan apa yang sudah diukur hilang — harus
// diingat sampai pulang, lalu dimasukkan ulang dari memori. Itu persis cara
// angka lapangan berubah di perjalanan.
//
// ATURAN YANG TIDAK BOLEH DILANGGAR: antrean ini TIDAK PERNAH diam-diam.
// Pengguna yang menekan "Kirim" dan melihat pesan sukses akan percaya
// kiriman itu sudah sampai. Jadi setiap jalur yang mengantre WAJIB mengatakan
// bahwa kirimannya tertunda, dan jumlah yang menunggu harus terlihat terus.
//
// Memakai IndexedDB, bukan localStorage: satu laporan bisa membawa foto
// base64 beberapa ratus KB, dan localStorage dibatasi ~5 MB untuk seluruh
// origin — penuh diam-diam, lalu melempar galat di tempat yang tidak terduga.

const DB_NAMA = "gjr_luring";
const DB_VERSI = 1;
const TOKO = "antrean";

function bukaDb() {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAMA, DB_VERSI);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(TOKO)) {
        db.createObjectStore(TOKO, { keyPath: "id", autoIncrement: true });
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

async function transaksi(mode, fn) {
  const db = await bukaDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(TOKO, mode);
    const hasil = fn(tx.objectStore(TOKO));
    tx.oncomplete = () => resolve(hasil?.result ?? hasil);
    tx.onerror = () => reject(tx.error);
  });
}

// Status yang berarti DATANYA sendiri salah: mengulang tidak akan pernah
// berhasil, jadi item dibuang dan pengguna diberi tahu pesan servernya.
// 401/403/408/429/5xx BUKAN kesalahan data (sesi habis, izin, atau server
// sibuk), jadi item itu TETAP di antrean.
const DIBUANG = new Set([400, 404, 409, 422]);

/** Menambahkan satu kiriman ke antrean. `label` dibaca manusia di daftar tunggu. */
export async function antrekan({ method, url, body, label, akun }) {
  return transaksi("readwrite", (toko) =>
    toko.add({ method, url, body, label, akun: akun ?? null, dibuat: Date.now(), percobaan: 0 })
  );
}

/**
 * Item ini boleh dikirim oleh akun ini? Antrean tinggal di ponsel, bukan di
 * akun: tanpa pemeriksaan ini kiriman petani A terkirim memakai token akun B
 * yang kebetulan masuk berikutnya. Item lama tanpa kolom akun dianggap milik
 * akun yang sedang masuk (perilaku sebelum kolom ini ada).
 */
export function milikAkun(item, akunId) {
  return Boolean(akunId) && (item.akun == null || item.akun === akunId);
}

/** Pesan penolakan server untuk dibaca pengguna: galat per kolom, atau pesan umum. */
async function bacaPesan(res) {
  try {
    const data = await res.json();
    const perKolom = data?.errors && typeof data.errors === "object" ? Object.values(data.errors).flat() : [];
    if (perKolom.length) return perKolom.join(" • ");
    return data?.message || `Ditolak server (kode ${res.status}).`;
  } catch {
    return `Ditolak server (kode ${res.status}).`;
  }
}

export async function daftarAntrean() {
  return transaksi("readonly", (toko) => toko.getAll());
}

export async function hapusDariAntrean(id) {
  return transaksi("readwrite", (toko) => toko.delete(id));
}


/**
 * Mengirim ulang seluruh antrean.
 *
 * Dipanggil saat koneksi kembali dan saat pengguna menekan kirim ulang.
 *
 * Hanya item milik `akunId` yang dikirim; item akun lain dilewati dan
 * dihitung di `akunLain`.
 *
 * KEGAGALAN DIBEDAKAN, bukan disamakan:
 *   - Gagal jaringan  -> biarkan di antrean, coba lagi nanti.
 *   - 400/404/409/422 (datanya sendiri salah) -> BUANG dari antrean, dan
 *     pesan servernya dikembalikan di `ditolak`. Mengulangnya tidak akan
 *     pernah berhasil dan hanya membuat antrean macet permanen.
 *   - 401 (sesi habis) -> biarkan, `perluMasukLagi` menyala.
 *   - 403 (tanpa izin) -> biarkan, dihitung di `tanpaIzin`.
 *   - 408/429/5xx -> biarkan, itu sementara.
 */
export async function kirimUlangAntrean(fetcher, akunId) {
  const semua = await daftarAntrean();
  const hasil = { terkirim: 0, ditolak: [], tertunda: 0, akunLain: 0, perluMasukLagi: false, tanpaIzin: 0 };

  for (const item of semua) {
    if (!milikAkun(item, akunId)) {
      hasil.akunLain += 1;
      continue;
    }
    try {
      const res = await fetcher(item);
      if (res.ok) {
        await hapusDariAntrean(item.id);
        hasil.terkirim += 1;
      } else if (DIBUANG.has(res.status)) {
        const pesan = await bacaPesan(res);
        await hapusDariAntrean(item.id);
        hasil.ditolak.push({ label: item.label, pesan });
      } else {
        hasil.tertunda += 1;
        if (res.status === 401) hasil.perluMasukLagi = true;
        if (res.status === 403) hasil.tanpaIzin += 1;
      }
    } catch {
      // Masih tidak ada jaringan. Dibiarkan di antrean.
      hasil.tertunda += 1;
    }
  }

  return hasil;
}

/** Apakah kegagalan ini karena jaringan, bukan karena server menolak. */
export function galatJaringan(err) {
  // fetch() melempar TypeError saat tidak ada koneksi. Pemeriksaan
  // navigator.onLine saja tidak cukup: ia bisa true sementara jaringannya
  // tersambung tapi tidak sampai ke mana-mana (hotspot desa yang menuntut
  // login, misalnya).
  return err instanceof TypeError || !navigator.onLine;
}
