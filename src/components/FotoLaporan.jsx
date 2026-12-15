// Foto bukti laporan lapangan. Daftar hanya memuat versi kecil (thumb_url),
// lazy; foto format lama (base64) dimuat atas permintaan lewat GET /reports/{id}
// karena sengaja tidak ikut daftar (bisa berukuran megabita per laporan).
import { useState } from "react";
import { ImageOff, Loader2 } from "lucide-react";
import { reportApi } from "../lib/api";
import { useLanguage } from "../lib/LanguageContext";
import { alamatFoto } from "../lib/alamatFoto";

const UKURAN = {
  kartu: "h-40 w-40 sm:h-48 sm:w-48",
  kecil: "h-14 w-14 sm:h-16 sm:w-16",
  mini:  "h-10 w-10",
};

export default function FotoLaporan({ laporan, ukuran = "kecil", className = "" }) {
  const { t } = useLanguage();
  const [lama, setLama] = useState(null);
  const [memuat, setMemuat] = useState(false);
  const [gagal, setGagal] = useState(false);
  const kotak = `${UKURAN[ukuran] ?? UKURAN.kecil} shrink-0 rounded-xl border border-line object-cover ${className}`;

  async function muat() {
    setMemuat(true);
    setGagal(false);
    try {
      setLama(alamatFoto((await reportApi.get(laporan.id))?.report?.photo_url) ?? null);
    } catch {
      setGagal(true);
    } finally {
      setMemuat(false);
    }
  }

  if (lama) return <img src={lama} alt={t("report_photo")} className={kotak} />;

  if (laporan.thumb_url) {
    return (
      <a
        href={alamatFoto(laporan.photo_url ?? laporan.thumb_url)}
        target="_blank"
        rel="noopener noreferrer"
        onClick={(e) => e.stopPropagation()}
        className="shrink-0"
        title={t("open_full_photo")}
      >
        <img src={alamatFoto(laporan.thumb_url)} alt={t("report_photo")} loading="lazy" decoding="async" className={kotak} />
      </a>
    );
  }

  // Foto format lama tidak punya versi kecil. Ukuran "mini" terlalu sempit
  // untuk tombol, jadi tidak ditampilkan di sana.
  if (laporan.foto_lama && ukuran !== "mini") {
    return (
      <button
        type="button"
        onClick={muat}
        disabled={memuat}
        className={`${kotak} flex flex-col items-center justify-center gap-1 bg-surface-sub text-xs font-semibold text-ink-muted hover:bg-surface-hover`}
      >
        {memuat ? <Loader2 size={16} className="animate-spin" /> : <ImageOff size={16} />}
        {gagal ? t("toast_failed") : t("load_photo")}
      </button>
    );
  }

  return null;
}
