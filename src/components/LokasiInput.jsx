// src/components/LokasiInput.jsx
//
// Lokasi pohon dengan dua pilihan setara: GPS ponsel atau ketik koordinat.
// Dipakai di Tambah Pohon, Daftarkan Pohon (petani), dan Ubah Data Pohon.
//
// `value` berupa { lat, lon } atau null; `onChange` menerima bentuk yang sama.
import { useEffect, useRef, useState } from "react";
import { CheckCircle2, Keyboard, Loader2, MapPin } from "lucide-react";
import { useLanguage } from "../lib/LanguageContext";
import { formatNumber } from "../lib/format";

// Koma atau titik sama-sama diterima. null bila kosong, bukan angka, atau di luar rentang.
function bacaDerajat(teks, maks) {
  const bersih = String(teks).trim().replace(",", ".");
  if (bersih === "") return null;
  const n = Number(bersih);
  return Number.isFinite(n) && Math.abs(n) <= maks ? n : null;
}

// Salinan Google Maps berisi dua angka sekaligus: "-8.0270, 110.3690".
const PASANGAN = /^\s*(-?\d+\.\d+)\s*,\s*(-?\d+\.\d+)\s*$/;

// Kira-kira 60 km dari Giricahyo. Menangkap tanda minus yang lupa diketik.
const jauhDariDesa = ({ lat, lon }) => Math.abs(lat + 8.03) > 0.6 || Math.abs(lon - 110.36) > 0.6;

const PILIHAN = [
  { id: "gps", ikon: MapPin, label: "loc_use_gps" },
  { id: "ketik", ikon: Keyboard, label: "loc_type_coords" },
];

export default function LokasiInput({ value, onChange, error }) {
  const { t } = useLanguage();
  const [cara, setCara] = useState(null); // null | "gps" | "ketik"
  const [status, setStatus] = useState("idle"); // idle | ambil | gagal
  const [ketelitian, setKetelitian] = useState(null);
  const [lat, setLat] = useState("");
  const [lon, setLon] = useState("");
  // Jawaban GPS yang datang terlambat diabaikan kalau orangnya sudah pindah cara.
  const permintaan = useRef(0);
  useEffect(() => () => { permintaan.current = -1; }, []);

  function pakaiGps() {
    setCara("gps");
    setKetelitian(null);
    if (!navigator.geolocation) {
      setStatus("gagal");
      return;
    }
    setStatus("ambil");
    const nomor = ++permintaan.current;
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => {
        if (nomor !== permintaan.current) return;
        setStatus("idle");
        setKetelitian(Math.round(coords.accuracy));
        onChange({ lat: Number(coords.latitude.toFixed(6)), lon: Number(coords.longitude.toFixed(6)) });
      },
      () => { if (nomor === permintaan.current) setStatus("gagal"); },
      { enableHighAccuracy: true, timeout: 15000 }
    );
  }

  function pakaiKetik() {
    permintaan.current++;
    setCara("ketik");
    setStatus("idle");
    setKetelitian(null);
    setLat(value ? String(value.lat) : "");
    setLon(value ? String(value.lon) : "");
  }

  function ketik(a, b) {
    const pasangan = PASANGAN.exec(a);
    if (pasangan) [, a, b] = pasangan;
    setLat(a);
    setLon(b);
    const y = bacaDerajat(a, 90);
    const x = bacaDerajat(b, 180);
    onChange(y !== null && x !== null ? { lat: y, lon: x } : null);
  }

  const latSalah = lat.trim() !== "" && bacaDerajat(lat, 90) === null;
  const lonSalah = lon.trim() !== "" && bacaDerajat(lon, 180) === null;
  const kelasIsian = (salah) =>
    `w-full rounded-xl border bg-surface-sub px-3.5 py-3 text-base tabular-nums text-ink placeholder:text-ink-faint focus:outline-none focus:ring-2 focus:ring-brand/40 ${salah ? "border-bad" : "border-line"}`;

  return (
    <div className="space-y-3">
      <div className="grid grid-cols-2 gap-2.5">
        {PILIHAN.map(({ id, ikon: Ikon, label }) => (
          <button
            key={id}
            type="button"
            onClick={id === "gps" ? pakaiGps : pakaiKetik}
            disabled={id === "gps" && status === "ambil"}
            aria-pressed={cara === id}
            className={`flex min-h-14 flex-col items-center justify-center gap-1.5 rounded-xl border-2 px-2 py-3 text-center text-sm font-semibold transition-colors ${
              cara === id ? "border-brand bg-brand-soft text-brand-ink" : "border-line bg-surface-sub text-ink hover:border-brand/50"
            }`}
          >
            {id === "gps" && status === "ambil" ? <Loader2 size={20} className="animate-spin" /> : <Ikon size={20} />}
            {t(label)}
          </button>
        ))}
      </div>

      {status === "ambil" && <p role="status" className="text-sm text-ink-muted">{t("taking_location")}</p>}
      {status === "gagal" && <p role="alert" className="text-sm text-bad">{t("location_failed")}</p>}

      {cara === "ketik" && (
        <div className="space-y-2">
          <p className="text-sm text-ink-muted">{t("manual_coords_hint")}</p>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {/* Tanpa inputMode angka: papan angka iPhone tidak punya tanda minus. */}
            <label className="block text-sm font-medium text-ink-muted">
              {t("latitude_label")}
              <input
                type="text" autoComplete="off" value={lat} placeholder="-8.0270" aria-invalid={latSalah}
                onChange={(e) => ketik(e.target.value, lon)} className={`mt-1 ${kelasIsian(latSalah)}`}
              />
            </label>
            <label className="block text-sm font-medium text-ink-muted">
              {t("longitude_label")}
              <input
                type="text" autoComplete="off" value={lon} placeholder="110.3690" aria-invalid={lonSalah}
                onChange={(e) => ketik(lat, e.target.value)} className={`mt-1 ${kelasIsian(lonSalah)}`}
              />
            </label>
          </div>
          {latSalah && <p role="alert" className="text-sm text-bad">{t("latitude_range_error")}</p>}
          {lonSalah && <p role="alert" className="text-sm text-bad">{t("longitude_range_error")}</p>}
        </div>
      )}

      {value && status !== "ambil" && (
        <div className="rounded-xl bg-good-soft px-3.5 py-2.5 text-sm text-good">
          <p className="flex items-center gap-2">
            <CheckCircle2 size={16} className="shrink-0" />
            <span className="tabular-nums">{formatNumber(value.lat, 5)}; {formatNumber(value.lon, 5)}</span>
          </p>
          {ketelitian !== null && <p className="mt-0.5 pl-6">{t("loc_accuracy").replace("{m}", formatNumber(ketelitian))}</p>}
        </div>
      )}
      {value && jauhDariDesa(value) && <p role="status" className="text-sm text-warn">{t("loc_far_warning")}</p>}
      {error && !value && <p role="alert" className="text-sm text-bad">{error}</p>}
    </div>
  );
}
