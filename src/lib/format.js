export function formatRupiah(value) {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(value);
}

export function formatNumber(value, decimals = 0) {
  return new Intl.NumberFormat("id-ID", {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(value);
}

// Ukuran fisik (DBH cm, tinggi m): sampai dua desimal, tanpa nol di ujung.
// Dulu ditampilkan mentah — "28.98" bertitik — di samping CO₂ yang sudah
// lewat formatNumber dan berkoma, "706,27" (temuan F20 laporan uji UI/UX).
export function formatUkuran(value) {
  if (value == null || value === "" || !Number.isFinite(Number(value))) return "—";
  return new Intl.NumberFormat("id-ID", { maximumFractionDigits: 2 }).format(Number(value));
}

// Bahasa tanggal mengikuti pilihan bahasa antarmuka. Angka sengaja TIDAK:
// koma desimal Indonesia tetap dipakai di mode EN supaya angka di layar sama
// dengan di laporan cetak dan Excel tim lapangan. Tanggal lain soal — "26 Okt"
// di antarmuka berbahasa Inggris terbaca sebagai terjemahan yang terlewat
// (temuan F30). Diatur oleh LanguageProvider setiap kali bahasanya berganti.
let lokalTanggal = "id-ID";
export function aturBahasaTanggal(lang) {
  lokalTanggal = lang === "en" ? "en-GB" : "id-ID";
}

// "YYYY-MM-DD" adalah tanggal KALENDER, bukan saat UTC. new Date("2027-12-14")
// membacanya sebagai tengah malam UTC: di zona waktu negatif jadi 13 Des, dan
// di WIB jamnya bergeser. Dibaca di sini sebagai tengah malam LOKAL. Timestamp
// ISO berjam tetap lewat new Date(), jadi perilakunya tidak berubah.
export function parseTanggal(nilai) {
  if (typeof nilai === "string") {
    const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(nilai);
    if (m) return new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]));
  }
  return new Date(nilai);
}

// Sisa hari menuju sebuah TANGGAL KALENDER, dihitung dari selisih tanggal lokal
// (bukan selisih milidetik). SATU-SATUNYA fungsi hitung sisa hari di aplikasi:
// dulu kartu yang satu membulatkan ke atas dari akhir hari dan kartu lain dari
// tengah malam, sehingga angkanya beda sehari (32 vs 31). Hari ini = 0,
// kemarin = -1. Mengembalikan null kalau tanggalnya tidak terbaca.
export function sisaHari(tanggal, sekarang = new Date()) {
  if (!tanggal) return null;
  const t = parseTanggal(tanggal);
  if (Number.isNaN(t.getTime())) return null;
  const a = Date.UTC(t.getFullYear(), t.getMonth(), t.getDate());
  const b = Date.UTC(sekarang.getFullYear(), sekarang.getMonth(), sekarang.getDate());
  return Math.round((a - b) / 86_400_000);
}

// Hari ini menurut jam perangkat sebagai "YYYY-MM-DD", untuk isian tanggal
// bawaan form. new Date().toISOString() memakai UTC, jadi antara 00:00 dan
// 07:00 WIB hasilnya tanggal kemarin.
export function hariIniLokal() {
  const d = new Date();
  const dua = (n) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${dua(d.getMonth() + 1)}-${dua(d.getDate())}`;
}

export function formatDate(dateStr) {
  return parseTanggal(dateStr).toLocaleDateString(lokalTanggal, {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

// Tanggal BESERTA jam. Dipakai jejak audit, satu-satunya tempat di aplikasi
// ini yang jamnya penting: dua perubahan pada hari yang sama tidak bisa
// diurutkan kalau yang tercatat cuma tanggalnya.
export function formatDateTime(dateStr) {
  if (!dateStr) return "—";
  const d = new Date(dateStr);
  if (Number.isNaN(d.getTime())) return "—";
  return d.toLocaleString(lokalTanggal, {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}
