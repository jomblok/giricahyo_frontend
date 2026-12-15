// src/components/RingkasanKomunitas.jsx — ringkasan dampak KOMUNITAS satu baris.
//
// Dipakai kartu dan sertifikat Basic Carbon. Basic Carbon adalah dukungan
// kolektif ke Dana Karbon, bukan dukungan ke satu pohon, jadi yang pantas
// ditampilkan adalah gambaran seluruh kebun yang ditopang dana itu — BUKAN
// serapan CO₂ satu pohon yang kebetulan dipasangkan.
//
// Angkanya agregat publik (GET /public/stats), tanpa nama dan tanpa lokasi.

import { Users } from "lucide-react";
import { useApi } from "../lib/useApi.jsx";
import { publicApi } from "../lib/api";
import { useLanguage } from "../lib/LanguageContext";
import { formatNumber } from "../lib/format";

export default function RingkasanKomunitas({ className = "" }) {
  const { t } = useLanguage();
  const { data } = useApi(() => publicApi.stats());
  if (!data || !data.total_trees) return null;

  const teks = t("community_impact_line")
    .replace("{trees}", formatNumber(data.total_trees))
    .replace("{ton}", formatNumber((data.total_co2_kg ?? 0) / 1000, 1));

  return (
    <p className={`flex items-start gap-1.5 text-xs leading-relaxed text-ink-muted ${className}`}>
      <Users size={13} className="mt-0.5 shrink-0 text-ink-faint" />
      <span>{teks}</span>
    </p>
  );
}
