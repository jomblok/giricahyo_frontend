// src/components/CertificateLifecycleBadge.jsx
//
// Lencana "Aktif / Segera Berakhir / Berakhir" + hitung mundur untuk satu
// sertifikat. Dipakai di ManageCertificatesPage, dasbor pendukung, dan
// CertificateModal supaya statusnya selalu tampil identik di mana pun.
//
// Sertifikat yang BELUM diverifikasi belum aktif: yang tampil hanya
// "Menunggu verifikasi", tidak pernah "Aktif" (dan tidak pernah keduanya).
// Tidak merender apa-apa kalau sertifikatnya tidak punya masa berlaku.

import { Clock, ShieldQuestion } from "lucide-react";
import { Badge } from "./ui";
import { getCertificateLifecycle, menungguVerifikasi, LIFECYCLE_TONE, LIFECYCLE_LABEL_KEY, formatCountdown } from "../lib/basicCarbon";
import { useLanguage } from "../lib/LanguageContext";

export default function CertificateLifecycleBadge({ adoption, size = "sm" }) {
  const { t } = useLanguage();

  if (menungguVerifikasi(adoption)) {
    return (
      <Badge tone="warn" size={size} style={{ textTransform: "none" }}>
        <ShieldQuestion size={size === "md" ? 12 : 10} className="shrink-0" />
        {t("unverified_label")}
      </Badge>
    );
  }

  const lifecycle = getCertificateLifecycle(adoption);
  if (!lifecycle) return null;

  const { status } = lifecycle;

  return (
    // Badge menerapkan `capitalize` secara default (cocok untuk status
    // satu-kata seperti HealthBadge), tapi di sini isinya punya bagian
    // hitung mundur multi-kata ("23 hari lagi") yang tidak boleh ikut
    // dikapital tiap katanya. style inline dipakai (bukan class
    // "normal-case") supaya override-nya pasti menang terlepas urutan
    // pembangkitan utility Tailwind — tidak bergantung pada asumsi cascade.
    <Badge tone={LIFECYCLE_TONE[status]} size={size} style={{ textTransform: "none" }}>
      <Clock size={size === "md" ? 12 : 10} className="shrink-0" />
      {t(LIFECYCLE_LABEL_KEY[status])} · {formatCountdown(lifecycle, t)}
    </Badge>
  );
}
