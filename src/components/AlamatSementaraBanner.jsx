// src/components/AlamatSementaraBanner.jsx — peringatan label QR beralamat sementara.
//
// Dipakai halaman Tambah Pohon dan Cetak QR Massal. Dulu teksnya ditulis mati
// dalam bahasa Indonesia di kedua halaman, sehingga tetap Indonesia di mode EN.

import { AlertTriangle } from "lucide-react";
import { useLanguage } from "../lib/LanguageContext";
import { alamatSementara, asalPublik } from "../lib/tautanPublik";

export default function AlamatSementaraBanner({ className = "" }) {
  const { t } = useLanguage();
  if (!alamatSementara()) return null;

  return (
    <div className={`flex items-start gap-2.5 rounded-2xl border border-warn/40 bg-warn-soft px-4 py-3 print:hidden ${className}`}>
      <AlertTriangle size={16} className="mt-0.5 shrink-0 text-warn" />
      <div className="min-w-0 text-xs leading-relaxed text-ink">
        <p className="font-semibold">{t("temp_address_title")}</p>
        <p className="mt-0.5 text-ink-muted">
          {t("temp_address_pointing")} <span className="font-mono-id break-all">{asalPublik()}</span>
          {t("temp_address_body")}{" "}
          <span className="font-mono-id">VITE_PUBLIC_BASE_URL</span> {t("temp_address_tail")}
        </p>
      </div>
    </div>
  );
}
