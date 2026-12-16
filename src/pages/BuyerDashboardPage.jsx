import { useState, useEffect } from "react";
import { Leaf, Wind, Award, TreeDeciduous, FileCheck, Camera, Eye, ImageOff, User, Sprout, Clock, Check, Calendar, Ruler, MapPin, ShieldQuestion } from "lucide-react";
import AppShell from "../components/AppShell";
import CertificateModal from "../components/CertificateModal";
import AdoptTreeModal from "../components/AdoptTreeModal";
import TreeGrowthChart from "../components/TreeGrowthChart";
import FarmerBadgeCard from "../components/FarmerBadgeCard";
import CertificateLifecycleBadge from "../components/CertificateLifecycleBadge";
import RingkasanKomunitas from "../components/RingkasanKomunitas";
import CarbonEquivalents from "../components/CarbonEquivalents";
import { useAuth } from "../lib/AuthContext";
import { useApi, ApiState } from "../lib/useApi.jsx";
import { buyerApi, treeApi } from "../lib/api";
import { formatNumber, formatDate, formatUkuran } from "../lib/format";
import { useLanguage } from "../lib/LanguageContext";
import { parseBasicCarbonTier, getCertificateLifecycle, menungguVerifikasi, formatRupiahShort } from "../lib/basicCarbon";
import { labelPaketAdopsi } from "../lib/packageCatalog";
import { Card, HealthBadge, StatCard, EmptyState, SkeletonCards } from "../components/ui";
import { pakaiFotoTidakAda } from "../lib/fotoTidakAda";
import { alamatFoto } from "../lib/alamatFoto";
import { gambarJenis } from "../lib/fotoJenis";

// Katalog pohon yang belum diadopsi.
//
// Diekstrak dari badan halaman karena harus muncul di DUA tempat. Sebelumnya
// katalog ini hanya ada di tampilan utama, yang baru dirender kalau buyer
// SUDAH punya minimal satu adopsi — di atasnya ada keluar-awal yang
// menampilkan "hubungi koperasi". Jadi buyer baru tidak punya jalan sama
// sekali untuk mengadopsi dari aplikasi: katalognya ada, tapi terkunci di
// balik syarat yang justru hanya bisa dipenuhi lewat katalog itu.
// Kartu katalog dimuat bertahap, 12 sekali tekan.
//
// Sebelumnya ke-179 pohon dirender sekaligus. Di ponsel kartunya tersusun
// satu kolom, dan halamannya terukur 65.921 piksel — sekitar 80 layar
// gulir sebelum mencapai bagian bawah. 12 dipilih karena habis dibagi 1, 2,
// dan 3 kolom, jadi baris terakhir selalu penuh di ponsel, tablet, maupun
// desktop.
const KATALOG_PER_MUAT = 12;

function KatalogAdopsi({ trees, onPilih }) {
  const { t } = useLanguage();
  const [jumlahTampil, setJumlahTampil] = useState(KATALOG_PER_MUAT);
  const terlihat = trees.slice(0, jumlahTampil);
  const sisa = trees.length - terlihat.length;

  return (
    <section id="pohon-tersedia" className="pt-6 border-t border-line scroll-mt-20">
      <div className="flex items-end justify-between mb-4 px-1">
        <div>
          <h2 className="text-sm font-bold text-ink flex items-center gap-2">
            <Leaf size={15} className="text-brand" />
            {t("trees_available_for_adoption")}
          </h2>
          <p className="text-xs text-ink-muted mt-0.5 max-w-sm">
            {t("trees_available_for_adoption_desc")}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {trees.length > 0 ? (
          terlihat.map((tree) => {
            const healthStatus = tree.health_status ?? "baik";
            const co2EqKg = tree.co2_eq_kg;
            const heightM = tree.height_m;
            const farmerName = tree.farmer_name;
            const gambar = gambarJenis(tree.species);
            return (
            <Card key={tree.id} hoverable className="flex flex-col gap-4 overflow-hidden">
              {/* Pita gambar jenis — bahasa visual yang sama dengan kartu jenis
                  di Ringkasan. Katalog ini sebelumnya teks penuh, dan kartu
                  adopsi tanpa gambar sulit dibedakan satu sama lain saat
                  calon pendukung menelusurinya.

                  Ilustrasi, bukan foto pohon ini. Menampilkan gambar pohon
                  lain tepat di atas ID "GJR-L2-003" dan angka CO2-nya akan
                  terbaca sebagai foto pohon tersebut — lihat lib/fotoTidakAda.js. */}
              <div className="relative -mx-5 -mt-5 h-24 overflow-hidden bg-surface-sub">
                <img
                  src={gambar.src}
                  alt=""
                  aria-hidden="true"
                  loading="lazy"
                  className="h-full w-full object-cover"
                />
                {/* SELALU ADA DI SINI, beda dengan kartu di Ringkasan.
                    Kartu itu berjudul "Jati — 86 pohon", jadi gambar jenis
                    memang isinya. Kartu INI berjudul "GJR-L1-001": sebuah
                    pohon tertentu, lengkap dengan petani dan serapan CO2-nya.
                    Foto jenis tanpa keterangan di posisi itu akan terbaca
                    sebagai foto pohon tersebut — dan pembeli memutuskan
                    mendanai berdasarkan apa yang mereka lihat.

                    Isinya mengikuti gambarnya. Menyebut foto sungguhan
                    sebagai "ilustrasi" sama menyesatkannya dengan tidak
                    memberi keterangan sama sekali. */}
                <span className="pointer-events-none absolute right-2 top-2 rounded-full bg-ink/70 px-2 py-0.5 text-xs font-semibold text-surface">
                  {gambar.sementara ? t("illustration") : t("species_photo_not_this_tree")}
                </span>
              </div>

              {/* Header */}
              <div className="flex justify-between items-start">
                <div>
                  <p className="text-xs text-brand font-mono-id tracking-widest">{tree.id}</p>
                  <h3 className="font-bold text-ink text-xl">{tree.species}</h3>
                  <div className="flex items-center gap-1.5 mt-1 text-xs text-ink-muted">
                    <User size={12} />
                    <span className="truncate">{farmerName || t("farmer")}</span>
                  </div>
                </div>
                <HealthBadge
                  status={healthStatus}
                  label={t(`health_${healthStatus}`)}
                />
              </div>

              {/* Metrics */}
              <div className="grid grid-cols-2 gap-2 bg-surface-sub p-3 rounded-xl border border-line">
                <div>
                  <p className="text-xs font-semibold text-ink-faint">Serapan Karbon</p>
                  <p className="font-semibold text-ink">{formatNumber(co2EqKg, 1)} <span className="text-xs font-normal opacity-70">kg</span></p>
                </div>
                <div>
                  <p className="text-xs font-semibold text-ink-faint">Tinggi</p>
                  <p className="font-semibold text-ink">{formatNumber(heightM, 1)} <span className="text-xs font-normal opacity-70">m</span></p>
                </div>
              </div>

              {/* CTA Button */}
              <button
                onClick={() => onPilih(tree)}
                className="w-full mt-2 py-2.5 rounded-xl bg-brand hover:opacity-90 text-surface font-medium text-sm transition-colors flex items-center justify-center gap-2"
              >
                <Leaf size={16} />
                {t("adopt_now")}
              </button>
            </Card>
            );
          })
        ) : (
          <div className="col-span-full">
            <EmptyState
              icon={TreeDeciduous}
              title={t("no_trees_available")}
              description={t("all_trees_adopted")}
            />
          </div>
        )}
      </div>

      {sisa > 0 && (
        <div className="mt-6 flex flex-col items-center gap-2">
          <p className="text-xs text-ink-muted">
            {t("catalog_showing")} {terlihat.length} {t("of")} {trees.length} {t("catalog_trees_unit")}
          </p>
          <button
            type="button"
            onClick={() => setJumlahTampil((n) => n + KATALOG_PER_MUAT)}
            className="rounded-xl border border-line bg-surface px-5 py-2.5 text-sm font-semibold text-ink hover:border-line-strong transition-colors"
          >
            {t("catalog_show_more")} {Math.min(KATALOG_PER_MUAT, sisa)} {t("catalog_more")}
          </button>
        </div>
      )}
    </section>
  );
}

function ImpactCard({ icon, label, value, sub, accent }) {
  return <StatCard layout="inline" icon={icon} label={label} value={value} sub={sub} accent={accent} />;
}

// Komponen Timeline Foto Pohon
function PhotoTimeline({ photos = [] }) {
  const { t } = useLanguage();
  const [expanded, setExpanded] = useState(null);

  if (photos.length === 0) {
    return (
      <div className="flex items-center gap-2 py-3 px-1 text-xs text-ink-faint italic">
        <ImageOff size={14} className="shrink-0" />
        <span>{t("no_growth_photos_yet")}</span>
      </div>
    );
  }

  return (
    <div className="mt-2 space-y-2">
      {/* Thumbnail row (scrollable) */}
      <div className="flex gap-2 overflow-x-auto pb-1">
        {photos.map((p, idx) => (
          <button
            key={idx}
            onClick={() => setExpanded(expanded === idx ? null : idx)}
            aria-label={`${t("photo")} ${idx + 1}`}
            className={`shrink-0 w-20 rounded-xl overflow-hidden border-2 transition-all ${
              expanded === idx
                ? "border-brand shadow-md scale-105"
                : "border-line hover:border-brand/60 hover:scale-105"
            }`}
          >
            {/* Versi kecil 320 px (±15 KB, lihat PhotoStorage di backend); versi
                besar baru diunduh saat foto ini dipilih. */}
            <img
              src={alamatFoto(p.thumb_url ?? p.photo_url)}
              alt={p.caption || "Foto pohon"}
              loading="lazy"
              decoding="async"
              className="w-full h-14 object-cover"
              onError={(e) => pakaiFotoTidakAda(e, `Foto ${idx + 1} tidak tersedia`)}
            />
            <div className="px-1.5 py-1 bg-surface">
              <p className="text-xs text-ink-faint truncate">{p.measurement_date ? formatDate(p.measurement_date) : ""}</p>
            </div>
          </button>
        ))}
      </div>

      {/* Expanded View */}
      {expanded !== null && photos[expanded] && (
        <div className="bg-surface border border-line rounded-2xl p-4 space-y-3 shadow-sm gjr-content-in">
          <img
            src={alamatFoto(photos[expanded].photo_url)}
            alt={photos[expanded].caption || "Foto pohon"}
            decoding="async"
            className="w-full h-auto rounded-xl shadow-sm border border-line"
            onError={(e) => pakaiFotoTidakAda(e, "Foto pertumbuhan tidak tersedia")}
          />
          <div>
            <p className="font-semibold text-sm text-ink">
              {photos[expanded].caption || "Foto Perkembangan Pohon"}
            </p>
            <div className="flex gap-4 mt-1 text-xs text-ink-muted">
              {photos[expanded].measurement_date && (
                <span className="inline-flex items-center gap-1"><Calendar size={11} />{formatDate(photos[expanded].measurement_date)}</span>
              )}
              {photos[expanded].dbh_cm && (
                <span className="inline-flex items-center gap-1"><Ruler size={11} />Diameter: {formatUkuran(photos[expanded].dbh_cm)} cm</span>
              )}
              {photos[expanded].height_m && (
                <span className="inline-flex items-center gap-1"><TreeDeciduous size={11} />Tinggi: {formatUkuran(photos[expanded].height_m)} m</span>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// Kartu untuk sertifikat Basic Carbon — dukungan KOLEKTIF ke Dana Karbon, bukan
// dukungan ke satu pohon. Tidak ada pohon, spesies, foto, maupun CO₂ satu pohon
// di sini (sertifikatnya memang tidak terikat pohon); yang tampil adalah
// tingkat, manfaat, masa berlaku dari server (expires_at), dan gambaran dampak
// komunitas.
function BasicCarbonBuyerCard({ adoption, tier, onViewCertificate }) {
  const { t, lang } = useLanguage();
  // Kartu ini memakai expires_at dari server (sudah digeser perpanjangan),
  // BUKAN durasi paket. Jangan menulis durasi paket di sebelah tanggalnya:
  // setelah diperpanjang angkanya tidak lagi cocok dengan tanggalnya.
  const lifecycle = getCertificateLifecycle(adoption);
  const menunggu = menungguVerifikasi(adoption);

  return (
    <Card className="space-y-4">
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="bg-brand-soft rounded-xl p-2 shrink-0">
            <Sprout size={18} className="text-brand-ink" />
          </div>
          <div className="min-w-0">
            <p className="font-bold text-ink text-base">{lang === "en" ? tier.nameEn ?? tier.name : tier.name}</p>
            <p className="text-xs text-ink-muted">{t("collective_support")}</p>
          </div>
        </div>
        <p className="text-sm font-bold text-warn tabular shrink-0">{formatRupiahShort(tier.price)}</p>
      </div>

      <p className="text-xs text-ink-muted leading-relaxed">{t("collective_support_desc")}</p>

      {(lifecycle || menunggu) && (
        <div className="flex flex-wrap items-center gap-2">
          <CertificateLifecycleBadge adoption={adoption} size="md" />
          {lifecycle && !menunggu && (
            <span className="text-xs text-ink-faint flex items-center gap-1">
              <Clock size={11} />
              {t("valid_until")} {formatDate(lifecycle.expiresAt)}
            </span>
          )}
        </div>
      )}

      <RingkasanKomunitas />

      <div>
        <p className="text-xs font-bold text-ink-faint mb-1.5">
          {t("your_benefits")}
        </p>
        <ul className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
          {tier.benefits.map((bKey) => (
            <li key={bKey} className="text-xs text-ink flex items-center gap-1.5">
              <Check size={12} className="text-brand shrink-0" />
              {t(bKey)}
            </li>
          ))}
        </ul>
      </div>

      {adoption.certificate_no && (
        <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-2 bg-warn-soft border border-line rounded-xl p-3">
          <div className="flex items-center gap-2 min-w-0">
            <FileCheck size={16} className="text-warn shrink-0" />
            <div className="min-w-0">
              <p className="text-xs text-warn font-semibold">
                {t("official_certificate")}
              </p>
              <p className="font-mono-id text-xs font-bold text-ink whitespace-nowrap">{adoption.certificate_no}</p>
            </div>
          </div>
          <button
            onClick={onViewCertificate}
            className="flex items-center gap-1 px-3 py-1.5 bg-forest-900 hover:bg-forest-800 text-cream-50 font-semibold text-xs rounded-xl transition-colors shrink-0"
          >
            <Eye size={13} />
            <span>{t("view_certificate")}</span>
          </button>
        </div>
      )}
    </Card>
  );
}

export default function BuyerDashboardPage() {
  const { user } = useAuth();
  const { t } = useLanguage();
  const buyerId = user?.linked_id ?? user?.linkedId ?? "B001";

  const [selectedAdoption, setSelectedAdoption] = useState(null);
  const [availableTrees, setAvailableTrees] = useState([]);
  // Pohon yang sedang ditawarkan di modal adopsi. Sebelumnya di sini ada
  // `adoptingId` untuk memutar spinner pada kartu, karena menekan tombol
  // LANGSUNG membuat adopsi paket 1 pohon tanpa buyer pernah melihat harganya.
  // Sekarang tombol hanya membuka modal; paket dan harganya dipilih di sana.
  const [pohonDiadopsi, setPohonDiadopsi] = useState(null);

  // Diekstrak jadi fungsi tersendiri (bukan cuma isi useEffect) supaya bisa
  // dipanggil ulang setelah buyer berhasil adopsi — pohon yang baru diadopsi
  // harus langsung hilang dari katalog tanpa perlu reload halaman.
  function loadAvailableTrees() {
    treeApi.available()
      .then((res) => setAvailableTrees(res))
      .catch(() => {
        // Katalog DIKOSONGKAN saat API gagal, tidak diisi data contoh.
        //
        // Sebelumnya baris ini jatuh ke lib/joins (data contoh lokal) tanpa
        // penjaga apa pun — termasuk di produksi. Data contohnya memakai ID
        // bergaya GJR-001-001 sementara pohon sungguhan GJR-L1-001, jadi yang
        // tampil adalah sepuluh pohon yang TIDAK ADA, lengkap dengan tombol
        // "Adopsi Sekarang" yang bisa ditekan. Buyer tidak punya cara
        // membedakannya dari katalog asli.
        //
        // Katalog kosong jujur; katalog berisi pohon fiktif tidak.
        setAvailableTrees([]);
      });
  }

  useEffect(() => { loadAvailableTrees(); }, []);

  const { data, loading, error, refetch } = useApi(() => buyerApi.get(buyerId), [buyerId]);

  // Dipanggil modal setelah adopsi berhasil: katalog dan ringkasan dampak
  // keduanya harus segar, karena pohonnya pindah dari satu daftar ke daftar
  // lain. Pesan sukses/gagal ditangani modal (galat tampil di dalam modal,
  // supaya buyer bisa langsung memperbaiki pilihan tanpa mengulang dari awal).
  function setelahAdopsi() {
    loadAvailableTrees();
    refetch();
  }

  const adoptions = data?.adoptions ?? [];
  // Angka dampak dihitung server dari sertifikat yang SUDAH diverifikasi dan
  // berpohon (Tree Adoption). Basic Carbon tidak punya pohon, dan sertifikat
  // yang menunggu verifikasi belum menambah apa pun. Cadangan di sisi klien
  // hanya untuk server lama yang belum mengirim angka ini.
  const terverifikasi = adoptions.filter((a) => a.verified_at);
  const totalCo2 = data?.total_co2_kg ?? 0;
  const jumlahPohon = data?.trees_supported ?? terverifikasi.filter((a) => a.tree).length;
  const sertifikatAktif = data?.active_certificates ?? terverifikasi.length;
  const menungguCount = data?.pending_certificates ?? (adoptions.length - terverifikasi.length);

  // Buyer yang belum punya adopsi tetap melihat katalog dan modalnya. Tanpa
  // ini, layar ini jadi jalan buntu: satu-satunya jalan ke katalog adalah
  // tampilan utama di bawah, yang hanya dirender kalau adopsinya sudah ada.
  if (!loading && !error && adoptions.length === 0) {
    return (
      <AppShell title={t("nav_overview")} showPeriod={false}>
        <div className="gjr-stagger space-y-8">
          <div className="py-10 flex flex-col items-center text-center gap-4">
            <div className="bg-surface-sub border border-line rounded-2xl p-5">
              <TreeDeciduous size={40} className="text-ink-faint mx-auto" strokeWidth={1.5} />
            </div>
            <h2 className="font-bold text-ink text-lg">{t("no_adopted_trees")}</h2>
            <p className="text-sm text-ink-muted max-w-xs">{t("contact_coop_for_adoption")}</p>
            {/* Jalan keluar yang bisa diklik. Dulu blok ini hanya menyuruh
                menghubungi koperasi, padahal katalog adopsinya ada tepat di
                bawah — di HP di luar layar (temuan F17 laporan uji UI/UX). */}
            {availableTrees.length > 0 && (
              <button
                type="button"
                onClick={() => document.getElementById("pohon-tersedia")?.scrollIntoView({ behavior: "smooth" })}
                className="mt-1 inline-flex items-center gap-2 rounded-xl bg-brand px-5 py-2.5 text-sm font-semibold text-surface hover:opacity-90 transition-opacity"
              >
                <Leaf size={16} />
                {t("choose_tree_to_support")}
              </button>
            )}
          </div>

          <KatalogAdopsi trees={availableTrees} onPilih={setPohonDiadopsi} />
        </div>

        <AdoptTreeModal
          isOpen={Boolean(pohonDiadopsi)}
          onClose={() => setPohonDiadopsi(null)}
          tree={pohonDiadopsi}
          onAdopted={setelahAdopsi}
        />
      </AppShell>
    );
  }

  return (
    <AppShell title={t("nav_overview")} showPeriod={false}>
      <div className="gjr-stagger space-y-8">

        {/* Welcome */}
        <div className="flex items-center gap-3">
          <div className="bg-warn-soft rounded-xl p-2.5">
            <Leaf size={20} className="text-warn" />
          </div>
          <div>
            <h2 className="font-bold text-ink text-lg">
              {t("buyer_welcome")} {user?.name}
            </h2>
            <p className="text-xs text-ink-muted">
              {t("buyer_welcome_sub")}
            </p>
          </div>
        </div>

        {/* Impact Cards */}
        <section>
          <h2 className="text-xs font-semibold text-ink-faint mb-3 px-1">
            {t("support_impact")}
          </h2>
          <ApiState
            loading={loading}
            error={error}
            skeleton={<SkeletonCards count={3} cols="grid-cols-1 sm:grid-cols-3" />}
          >
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <ImpactCard
                icon={TreeDeciduous}
                label={t("trees_supported")}
                value={jumlahPohon}
                sub={t("active_carbon_trees")}
                accent="sage"
              />
              <ImpactCard
                icon={Wind}
                label={t("total_co2_absorbed")}
                value={`${formatNumber(totalCo2, 1)} kg`}
                sub={t("absorbed_from_your_trees")}
                accent="forest"
              />
              <ImpactCard
                icon={Award}
                label={t("active_certificates")}
                value={sertifikatAktif}
                sub={t("verified_carbon_credits")}
                accent="gold"
              />
            </div>
            {menungguCount > 0 && (
              <p className="mt-3 flex items-start gap-1.5 px-1 text-xs text-warn">
                <ShieldQuestion size={13} className="mt-0.5 shrink-0" />
                <span>{t("pending_certs_note").replace("{n}", menungguCount)}</span>
              </p>
            )}
          </ApiState>
        </section>

        {/* Main Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">

          {/* Tree List with Photo Timeline */}
          <div className="lg:col-span-3 space-y-4">
            <h2 className="text-xs font-semibold text-ink-faint px-1">
              {t("supported_trees_timeline")}
            </h2>

            <ApiState loading={loading} error={error}>
              <div className="space-y-4">
                {adoptions.map((a) => {
                  const basicTier = parseBasicCarbonTier(a.package_name);
                  if (basicTier) {
                    return (
                      <BasicCarbonBuyerCard
                        key={a.id}
                        adoption={a}
                        tier={basicTier}
                        onViewCertificate={() => setSelectedAdoption(a)}
                      />
                    );
                  }

                  const tree = a.tree;
                  const farmer = a.farmer;
                  const hs = tree?.health_status ?? tree?.healthStatus;
                  const photos = a.photos ?? tree?.photos ?? [];

                  return (
                    <Card key={a.id} className="space-y-4">
                      {/* Tree Header */}
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <p className="font-mono-id text-warn text-xs font-bold mb-1">{a.tree_id}</p>
                          <p className="font-bold text-ink text-base">{tree?.species ?? "—"}</p>
                          <p className="text-xs text-ink-muted mt-0.5">
                            {t("farmer")}: {farmer?.name ?? "—"}{farmer?.group_coop ? ` · ${farmer.group_coop}` : ""}
                          </p>
                        </div>
                        <div className="flex flex-col items-end gap-1.5 shrink-0">
                          {hs && <HealthBadge status={hs} label={t(`health_${hs}`)} />}
                          <CertificateLifecycleBadge adoption={a} />
                        </div>
                      </div>

                      {/* Tree Stats */}
                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                        {[
                          [t("co2_absorbed"), `${tree ? formatNumber(tree.co2_eq_kg ?? tree.co2EqKg, 1) : "—"} kg`],
                          [t("adoption_date"), a.adopted_date ? formatDate(a.adopted_date) : "—"],
                          [t("adoption_package"), labelPaketAdopsi(a.package_name, a.package_tier)],
                          // Tanggal dari expires_at server, bukan durasi paket.
                          [t("valid_until"), getCertificateLifecycle(a) ? formatDate(getCertificateLifecycle(a).expiresAt) : "—"],
                        ].map(([lbl, val]) => (
                          <div key={lbl} className="bg-surface-sub rounded-xl p-3 text-center">
                            <p className="text-xs font-semibold text-ink-faint mb-1">{lbl}</p>
                            <p className="text-xs font-bold text-ink leading-tight">{val}</p>
                          </div>
                        ))}
                      </div>

                      {/* Koordinat pohon sudah lama ada di data tapi tidak
                          pernah ditawarkan sebagai tujuan. Buyer yang ingin
                          melihat pohonnya harus menyalin angka desimalnya
                          sendiri. Tautan ini membuka peta pada titik itu.
                          target="_blank" + rel noopener: halaman peta tidak
                          boleh memegang referensi ke dasbor ini. */}
                      {tree?.latitude != null && tree?.longitude != null && (
                        <a
                          href={`https://www.google.com/maps/search/?api=1&query=${tree.latitude},${tree.longitude}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex items-center justify-center gap-2 rounded-xl border border-line bg-surface-sub px-3 py-2 text-xs font-medium text-ink-muted transition-colors hover:bg-surface-hover hover:text-ink"
                        >
                          <MapPin size={14} className="shrink-0" />
                          {t("visit_my_tree")}
                          <span className="font-mono-id text-xs tabular-nums text-ink-faint">
                            {Number(tree.latitude).toFixed(4)}, {Number(tree.longitude).toFixed(4)}
                          </span>
                        </a>
                      )}

                      {/* Riwayat serapan karbon. Deretnya diambil saat panel
                          dibuka saja — kartu ini bisa muncul puluhan kali di
                          satu layar. */}
                      <TreeGrowthChart treeId={a.tree_id} />

                      <FarmerBadgeCard
                        farmerId={tree?.farmer_id ?? farmer?.id}
                        farmerName={farmer?.name ?? tree?.farmer?.name}
                      />

                      {/* === FOTO PERKEMBANGAN POHON (Bisa Dilihat Buyer) === */}
                      <div className="bg-brand-soft/60 rounded-2xl p-4 border border-line">
                        <div className="flex items-center gap-2 mb-2">
                          <Camera size={15} className="text-brand shrink-0" />
                          <h4 className="font-semibold text-sm text-ink">
                            {t("tree_growth_photo_timeline")}
                          </h4>
                          {photos.length > 0 && (
                            <span className="ml-auto text-xs bg-brand-soft text-brand-ink px-2 py-0.5 rounded-full font-semibold">
                              {photos.length} foto
                            </span>
                          )}
                        </div>
                        <PhotoTimeline photos={photos} />
                      </div>

                      {/* Certificate */}
                      {a.certificate_no && (
                        <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-2 bg-warn-soft border border-line rounded-xl p-3">
                          <div className="flex items-center gap-2">
                            <FileCheck size={16} className="text-warn shrink-0" />
                            <div>
                              <p className="text-xs text-warn font-semibold">
                                {t("official_certificate")}
                              </p>
                              <p className="font-mono-id text-xs font-bold text-ink whitespace-nowrap">{a.certificate_no}</p>
                            </div>
                          </div>
                          <button
                            onClick={() => setSelectedAdoption(a)}
                            className="flex items-center gap-1 px-3 py-1.5 bg-forest-900 hover:bg-forest-800 text-cream-50 font-semibold text-xs rounded-xl transition-colors"
                          >
                            <Eye size={13} />
                            <span>{t("view_certificate")}</span>
                          </button>
                        </div>
                      )}
                    </Card>
                  );
                })}
              </div>
            </ApiState>
          </div>

          {/* Environmental Impact */}
          <div className="lg:col-span-2 space-y-4">
            <h2 className="text-xs font-semibold text-ink-faint px-1">
              {t("environmental_equivalents")}
            </h2>
            <CarbonEquivalents totalCo2={totalCo2} />
          </div>
        </div>

        <KatalogAdopsi trees={availableTrees} onPilih={setPohonDiadopsi} />

        {/* Ucapan terima kasih saja — nama aplikasi dan pemiliknya kini ada di
            baris hak cipta AppShell tepat di bawahnya. */}
        <p className="text-center text-xs text-ink-faint pt-4">
          {t("buyer_footer")}
        </p>
      </div>

      {/* Certificate Modal */}
      <CertificateModal
        isOpen={Boolean(selectedAdoption)}
        onClose={() => setSelectedAdoption(null)}
        adoption={selectedAdoption}
      />

      <AdoptTreeModal
        isOpen={Boolean(pohonDiadopsi)}
        onClose={() => setPohonDiadopsi(null)}
        tree={pohonDiadopsi}
        onAdopted={setelahAdopsi}
      />
    </AppShell>
  );
}
