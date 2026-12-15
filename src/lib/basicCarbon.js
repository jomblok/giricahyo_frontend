// src/lib/basicCarbon.js
//
// Basic Carbon Contribution — Package 1 dari PDF "Penguatan Manajemen Bisnis
// Karbon". Tiga tingkatan kontribusi UMUM ke Dana Karbon komunitas, TIDAK
// terikat satu pohon (tree_id di sertifikatnya kosong; beda dari Tree
// Adoption). Tier & harga di-encode ke `package_name`
// ("Basic Carbon Contribution — Basic Standard (Rp50.000)"), dan masa
// berlaku dibaca dari `expires_at` server. Satu sumber kebenaran ini dipakai
// bersama oleh form sertifikat, halaman Dana Karbon, dashboard pendukung,
// sertifikat cetak, dan notifikasi.

import { parseTanggal, sisaHari } from "./format";

export const BASIC_CARBON_LABEL = "Basic Carbon Contribution";

// Harga & masa berlaku: Tarif v2 "Carbon Fund dan Penentuan Tarif Paket"
// Tabel 3.2 (Nov 2026). Harus sama dengan TreeAdoption::TIER_PRICES/MONTHS.
export const BASIC_CARBON_TIERS = [
  {
    key: "small",
    name: "Basic Small",
    price: 260000,
    months: 1,
    benefits: ["basic_carbon_benefit_thanks", "basic_carbon_benefit_monthly"],
  },
  {
    key: "standard",
    name: "Basic Standard",
    price: 610000,
    months: 2,
    featured: true,
    benefits: ["basic_carbon_benefit_thanks", "basic_carbon_benefit_monthly", "basic_carbon_benefit_summary"],
  },
  {
    key: "plus",
    name: "Basic Plus",
    price: 870000,
    months: 3,
    benefits: [
      "basic_carbon_benefit_monthly",
      "basic_carbon_benefit_summary",
      "basic_carbon_benefit_certificate",
    ],
  },
];

export function formatRupiahShort(value) {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(value);
}

export function formatDuration(months, lang) {
  if (lang === "en") return `${months} month${months > 1 ? "s" : ""}`;
  return `${months} bulan`;
}

// "Basic Carbon Contribution — Basic Standard (Rp50.000)" — dikirim sebagai
// package_name, tanpa perlu kolom baru di tree_adoptions.
export function encodeBasicCarbonPackage(tierKey) {
  const tier = BASIC_CARBON_TIERS.find((tr) => tr.key === tierKey);
  if (!tier) return BASIC_CARBON_LABEL;
  return `${BASIC_CARBON_LABEL} — ${tier.name} (${formatRupiahShort(tier.price)})`;
}

// Mengenali & mem-parsing package_name apapun bentuknya. Mengembalikan null
// untuk paket lain (Tree Adoption/Tourism/ESG) DAN untuk sertifikat Basic
// Carbon lama yang dibuat sebelum fitur tier ini ada (package_name persis
// "Basic Carbon Contribution" tanpa tingkatan) — degradasi anggun, bukan error.
export function parseBasicCarbonTier(packageName) {
  if (!packageName || !packageName.startsWith(BASIC_CARBON_LABEL)) return null;
  return BASIC_CARBON_TIERS.find((tr) => packageName.includes(tr.name)) ?? null;
}

const DAY_MS = 86_400_000;
const EXPIRING_SOON_MS = 3 * DAY_MS;

// Sertifikat yang sudah diterbitkan tapi BELUM diverifikasi admin belum aktif.
// Hanya dianggap menunggu kalau sumber datanya memang membawa kolom
// verified_at (bernilai kosong) — sumber lama yang tidak membawanya tidak
// boleh tiba-tiba semuanya tampil "menunggu".
export function menungguVerifikasi(adoption) {
  return Boolean(adoption) && "verified_at" in adoption && !adoption.verified_at;
}

// Info masa-berlaku lengkap untuk satu sertifikat, atau null kalau bukan
// Basic Carbon / tier-nya tidak bisa dikenali (lihat parseBasicCarbonTier).
export function getCertificateLifecycle(adoption, now = Date.now()) {
  if (!adoption) return null;

  // Sumber utama: expires_at dari server, yang DITETAPKAN saat sertifikat
  // dibuat dan digeser saat diperpanjang (lihat TreeAdoption::resolveExpiry
  // dan renew di backend). Berlaku untuk SEMUA paket.
  //
  // Cadangan di bawahnya menghitung ulang dari nama paket, khusus untuk
  // sertifikat lama yang dibuat sebelum kolom expires_at ada. Setiap sumber
  // data yang menampilkan kartu sertifikat WAJIB membawa expires_at; kalau
  // tidak, kartunya menampilkan tanggal lama setelah diperpanjang.
  const raw = adoption.expires_at ?? adoption.expiresAt;
  const tier = parseBasicCarbonTier(adoption.package_name);
  let expiresAt = raw ? parseTanggal(raw) : null;

  if (!expiresAt || Number.isNaN(expiresAt.getTime())) {
    if (!tier) return null;
    const adopted = parseTanggal(adoption.adopted_date ?? adoption.adoptedDate);
    if (Number.isNaN(adopted.getTime())) return null;
    expiresAt = new Date(adopted);
    expiresAt.setMonth(expiresAt.getMonth() + tier.months);
  }

  // Sisa hari: fungsi tunggal sisaHari (selisih tanggal kalender lokal).
  const daysLeft = sisaHari(expiresAt, new Date(now));

  // Berlaku sampai AKHIR hari kedaluwarsa — sertifikat yang berakhir hari ini
  // tidak boleh mendadak tidak berlaku sejak lewat tengah malam.
  expiresAt.setHours(23, 59, 59, 999);

  const msRemaining = expiresAt.getTime() - now;
  const status = msRemaining <= 0 ? "expired" : msRemaining <= EXPIRING_SOON_MS ? "soon" : "active";

  return { tier, expiresAt, msRemaining, daysLeft, status };
}

export const LIFECYCLE_TONE = { active: "good", soon: "warn", expired: "neutral" };
export const LIFECYCLE_LABEL_KEY = { active: "status_active", soon: "status_expiring_soon", expired: "status_expired" };

// "23 hari lagi" · "14 jam lagi" · "5 hari lalu". Jumlah hari SELALU dari
// lifecycle.daysLeft (selisih tanggal kalender), sama dengan semua kartu lain.
// Hari terakhir (0 hari) dinyatakan dalam jam sisa.
export function formatCountdown(lifecycle, t) {
  const { daysLeft, msRemaining } = lifecycle;
  if (daysLeft < 0) return `${-daysLeft} ${t("days_ago_suffix")}`;
  if (daysLeft >= 1) return `${daysLeft} ${t("days_left_suffix")}`;
  const hours = Math.max(1, Math.ceil(Math.max(0, msRemaining) / 3_600_000));
  return `${hours} ${t("hours_left_suffix")}`;
}
