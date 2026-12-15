// src/lib/packageCatalog.js
//
// Katalog Tree Adoption Package (TAP). Basic Carbon Contribution ada di
// lib/basicCarbon.js. Sesuai Tarif v2 (Nov 2026) hanya dua paket ini yang
// dijual; Carbon Tourism dan ESG/CSR sudah dihapus.

import { parseBasicCarbonTier } from "./basicCarbon";

export const TREE_ADOPTION_LABEL = "Tree Adoption Package";

// Package 2 — Tree Adoption, halaman 13 PDF ("PILIH PAKET ADOPSI ANDA").
//
// Sebelumnya ketiga ukuran ini muncul sebagai TIGA baris terpisah di daftar
// paket ("Tree Adoption — 1 Pohon", "— 5 Pohon", "— 10 Pohon"), padahal PDF
// menempatkannya sebagai SATU paket dengan tiga tingkatan — persis seperti
// Basic Carbon, Carbon Tourism, dan ESG. Akibatnya daftar paket berisi enam
// baris untuk empat paket, dan Tree Adoption jadi satu-satunya paket tanpa
// kartu tingkat sehingga harga dan manfaatnya tidak pernah terlihat sebelum
// sertifikat dibuat.
//
// Harganya angka pasti (bukan rentang seperti Tourism/ESG), langsung dari PDF.
// Tarif v2 "Carbon Fund dan Penentuan Tarif Paket" Tabel 3.2 (Nov 2026):
// setiap paket = adopsi pohon eksisting + penanaman bibit baru. Harga & masa
// kontrak harus sama dengan TreeAdoption::TIER_PRICES/TIER_MONTHS di backend.
export const TREE_ADOPTION_TIERS = [
  {
    key: "tree_1",
    name: "TAP Dasar",
    nameEn: "TAP Basic",
    trees: 1,
    seedlings: 1,
    months: 6,
    subtitle: "tree_adoption_1_subtitle",
    price: 1240000,
    benefits: [
      "tap_benefit_dasar",
      "tree_adoption_benefit_qr",
      "tree_adoption_benefit_growth",
      "tree_adoption_benefit_farmer",
      "tree_adoption_benefit_cert",
    ],
  },
  {
    key: "tree_2",
    name: "TAP Plus",
    nameEn: "TAP Plus",
    trees: 2,
    seedlings: 3,
    months: 9,
    subtitle: "tree_adoption_5_subtitle",
    price: 1365000,
    featured: true,
    benefits: [
      "tap_benefit_plus",
      "tree_adoption_benefit_qr",
      "tree_adoption_benefit_growth",
      "tree_adoption_benefit_impact_wider",
      "tree_adoption_benefit_cert",
    ],
  },
  {
    key: "tree_3",
    name: "TAP Premium",
    nameEn: "TAP Premium",
    trees: 3,
    seedlings: 5,
    months: 12,
    subtitle: "tree_adoption_10_subtitle",
    price: 1500000,
    benefits: [
      "tap_benefit_premium",
      "tree_adoption_benefit_qr",
      "tree_adoption_benefit_research",
      "tree_adoption_benefit_growth",
      "tree_adoption_benefit_impact_wider",
      "tree_adoption_benefit_cert",
    ],
  },
];

// Tingkat lama yang sudah tidak dijual, hanya untuk menampilkan nama pada
// sertifikat yang terbit sebelum Tarif v2.
const TREE_ADOPTION_LEGACY_TIERS = [
  { key: "tree_5", name: "5 Pohon", nameEn: "5 Trees", trees: 5 },
  { key: "tree_10", name: "10 Pohon", nameEn: "10 Trees", trees: 10 },
];

export function formatRupiahShort(value) {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(value);
}

// Cari definisi tier dari kuncinya, termasuk tingkat lama — dipakai untuk
// menampilkan nama tingkat yang manusiawi dari package_tier (yang di
// database cuma menyimpan kuncinya, mis. "tree_2").
export function findTier(tierKey) {
  if (!tierKey) return null;
  return (
    TREE_ADOPTION_TIERS.find((t) => t.key === tierKey) ??
    TREE_ADOPTION_LEGACY_TIERS.find((t) => t.key === tierKey) ??
    null
  );
}

// Label paket adopsi untuk ditampilkan ke buyer.
//
// Ada dua bentuk nama di basis data. Yang lama menaruh tingkatnya di dalam
// nama ("Tree Adoption — 1 Pohon"), yang baru memakai satu nama untuk
// ketiganya ("Tree Adoption Package") dan menyimpan tingkat di kolom
// tersendiri. Tanpa fungsi ini kartu adopsi menampilkan nama mentah
// berbahasa Inggris untuk paket baru, padahal paket lama tampil rapi.
export function labelPaketAdopsi(packageName, packageTier) {
  // Basic Carbon: nama paket di basis data memuat tingkat DAN harga mentah
  // ("Basic Carbon Contribution — Basic Standard (Rp610.000)"); yang
  // ditampilkan cukup nama tingkatnya.
  const basic = parseBasicCarbonTier(packageName);
  if (basic) return basic.name;
  if (packageName === TREE_ADOPTION_LABEL) {
    const tingkat = [...TREE_ADOPTION_TIERS, ...TREE_ADOPTION_LEGACY_TIERS].find((x) => x.key === packageTier);
    if (tingkat) return tingkat.name;
  }
  return packageName?.replace("Tree Adoption — ", "") ?? "—";
}
