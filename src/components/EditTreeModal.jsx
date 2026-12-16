// src/components/EditTreeModal.jsx
//
// Kopdes membetulkan data pohon yang salah catat. Yang dikirim hanya isian
// yang berubah; CO₂ dihitung ulang server kalau ukuran atau jenisnya berubah.
// Pengukuran baru di lapangan tetap lewat Tambah Foto, bukan dari sini.
import { useState } from "react";
import { Loader2, X } from "lucide-react";
import { farmerApi, speciesApi, treeApi } from "../lib/api";
import { ApiState, useApi } from "../lib/useApi.jsx";
import { useLanguage } from "../lib/LanguageContext";
import { useToast } from "../lib/ToastContext";
import { DIAMETER_MAKS, TINGGI_MAKS, galatUkuran } from "../lib/ukuranPohon";
import DateField from "./ui/DateField";
import LokasiInput from "./LokasiInput";
import PeringatanUkuran from "./PeringatanUkuran";
import { Button, FormStep, Select, SkeletonCards } from "./ui";
import { ModalPortal } from "./ui/ModalPortal";

const KELAS_ISIAN =
  "w-full rounded-xl border border-line bg-surface-sub px-3.5 py-3 text-base tabular-nums text-ink focus:outline-none focus:ring-2 focus:ring-brand/40";

function FormUbah({ tree, farmers, species, onClose, onSaved }) {
  const { t } = useLanguage();
  const toast = useToast();
  const awal = {
    farmer_id: tree.farmer_id,
    species: tree.species,
    planted_date: String(tree.planted_date ?? "").slice(0, 10),
    dbh_cm: String(Number(tree.dbh_cm)),
    height_m: String(Number(tree.height_m)),
    lokasi: { lat: Number(tree.latitude), lon: Number(tree.longitude) },
  };
  const [f, setF] = useState(awal);
  const [galat, setGalat] = useState("");
  const [menyimpan, setMenyimpan] = useState(false);
  const ubah = (k, v) => setF((p) => ({ ...p, [k]: v }));

  // Jenis lama yang sudah tidak ada di katalog tetap bisa dipilih.
  const namaJenis = species.map((s) => s.name);
  const pilihanJenis = namaJenis.includes(tree.species) ? namaJenis : [tree.species, ...namaJenis];

  function perubahan() {
    const d = {};
    for (const k of ["farmer_id", "species", "planted_date"]) if (f[k] !== awal[k]) d[k] = f[k];
    for (const k of ["dbh_cm", "height_m"]) if (Number(f[k]) !== Number(awal[k])) d[k] = Number(f[k]);
    if (f.lokasi.lat !== awal.lokasi.lat) d.latitude = f.lokasi.lat;
    if (f.lokasi.lon !== awal.lokasi.lon) d.longitude = f.lokasi.lon;
    // Kepadatan kayu melekat pada jenisnya, jadi ikut berganti.
    if (d.species) d.density_rho = Number(species.find((s) => s.name === d.species).density_rho);
    return d;
  }

  async function simpan(e) {
    e.preventDefault();
    const ukuran = galatUkuran(f.dbh_cm, f.height_m);
    const kunci = !f.planted_date ? "val_planted_date" : !f.lokasi ? "val_location" : ukuran.dbh ?? ukuran.tinggi;
    if (kunci) return setGalat(t(kunci));
    const data = perubahan();
    if (Object.keys(data).length === 0) return setGalat(t("nothing_changed"));

    setGalat("");
    setMenyimpan(true);
    try {
      const res = await treeApi.update(tree.id, data);
      toast.success(res.message);
      onSaved();
    } catch (err) {
      setGalat(err.message || t("toast_failed"));
      setMenyimpan(false);
    }
  }

  return (
    <form onSubmit={simpan} noValidate className="space-y-5 p-5">
      <FormStep n={1} label={t("farmer")} wajib>
        <Select
          value={f.farmer_id} onChange={(e) => ubah("farmer_id", e.target.value)} ariaLabel={t("farmer")} size="lg"
          options={farmers.map((p) => ({ value: p.id, label: p.name, hint: p.group_coop || undefined }))}
        />
      </FormStep>

      <FormStep n={2} label={t("planted_date")} wajib>
        <DateField value={f.planted_date} onChange={(e) => ubah("planted_date", e.target.value)} required />
      </FormStep>

      <FormStep n={3} label={t("coordinates")} wajib>
        <LokasiInput value={f.lokasi} onChange={(v) => ubah("lokasi", v)} />
      </FormStep>

      <FormStep n={4} label={t("species")} wajib>
        <Select
          value={f.species} onChange={(e) => ubah("species", e.target.value)} ariaLabel={t("species")} size="lg"
          options={pilihanJenis.map((n) => ({ value: n, label: n }))}
        />
      </FormStep>

      <FormStep n={5} label={`Diameter (cm) & ${t("height")} (m)`} wajib>
        <div className="grid grid-cols-2 gap-3">
          <input type="number" step="any" min="0.1" max={DIAMETER_MAKS} aria-label="Diameter (cm)"
                 value={f.dbh_cm} onChange={(e) => ubah("dbh_cm", e.target.value)} className={KELAS_ISIAN} />
          <input type="number" step="any" min="0.1" max={TINGGI_MAKS} aria-label={`${t("height")} (m)`}
                 value={f.height_m} onChange={(e) => ubah("height_m", e.target.value)} className={KELAS_ISIAN} />
        </div>
        <PeringatanUkuran dbh={f.dbh_cm} tinggi={f.height_m} />
        <p className="mt-2 text-sm text-ink-muted">{t("edit_tree_size_hint")}</p>
      </FormStep>

      {galat && <p role="alert" className="rounded-xl bg-bad-soft px-4 py-3 text-sm text-bad">{galat}</p>}

      <div className="grid grid-cols-2 gap-3">
        <Button type="button" size="lg" onClick={onClose}>{t("cancel")}</Button>
        <Button type="submit" size="lg" variant="primary" disabled={menyimpan}>
          {menyimpan && <Loader2 size={16} className="animate-spin" />}
          {t("save")}
        </Button>
      </div>
    </form>
  );
}

export default function EditTreeModal({ treeId, onClose, onSaved }) {
  const { t } = useLanguage();
  const { data, loading, error } = useApi(
    () => Promise.all([treeApi.get(treeId), farmerApi.list(), speciesApi.list()]),
    [treeId]
  );

  return (
    <ModalPortal onClose={onClose}>
      <div role="dialog" aria-modal="true" aria-label={`${t("edit_tree")} ${treeId}`}
           className="gjr-overlay-in fixed inset-0 z-[9999] flex items-center justify-center bg-forest-950/60 p-3 backdrop-blur-sm">
        <div className="max-h-[92vh] w-full max-w-lg overflow-y-auto rounded-3xl border border-line bg-surface shadow-2xl">
          <div className="sticky top-0 z-10 flex items-center justify-between border-b border-line bg-surface px-5 py-4">
            <div>
              <h3 className="text-base font-bold text-ink">{t("edit_tree")}</h3>
              <p className="font-mono-id text-sm text-ink-muted">{treeId}</p>
            </div>
            <button type="button" onClick={onClose} aria-label={t("close")} className="rounded-full p-2 text-ink-muted hover:text-ink">
              <X size={20} />
            </button>
          </div>
          <ApiState loading={loading} error={error} skeleton={<div className="p-5"><SkeletonCards count={2} /></div>}>
            {data && <FormUbah tree={data[0].tree} farmers={data[1]} species={data[2]} onClose={onClose} onSaved={onSaved} />}
          </ApiState>
        </div>
      </div>
    </ModalPortal>
  );
}
