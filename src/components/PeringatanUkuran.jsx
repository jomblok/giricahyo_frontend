// src/components/PeringatanUkuran.jsx
//
// Peringatan, BUKAN pemblokir: pohon sebesar itu memang ada, tapi angka yang
// tidak biasa paling sering salah ukur (keliling terisi sebagai diameter).
import { useLanguage } from "../lib/LanguageContext";
import { DIAMETER_JANGGAL, TINGGI_JANGGAL } from "../lib/ukuranPohon";

export default function PeringatanUkuran({ dbh, tinggi }) {
  const { t } = useLanguage();
  return (
    <>
      {Number(dbh) > DIAMETER_JANGGAL && (
        <p role="status" className="mt-1.5 text-sm text-warn">{t("dbh_unusual_warning")}</p>
      )}
      {Number(tinggi) > TINGGI_JANGGAL && (
        <p role="status" className="mt-1.5 text-sm text-warn">{t("height_unusual_warning")}</p>
      )}
    </>
  );
}
