import { useToast } from "../lib/ToastContext";
import { useAuth } from "../lib/AuthContext";
import { isGjr } from "../lib/izin";
import BuyerProfileDrawer from "../components/BuyerProfileDrawer";
import AppShell from "../components/AppShell";
import { useState } from "react";
import { Award, Search, Plus, CheckCircle2, AlertCircle, UserPlus, FileCheck, X, Eye, ShieldCheck, Trash2 } from "lucide-react";
import CertificateModal from "../components/CertificateModal";
import CertificateLifecycleBadge from "../components/CertificateLifecycleBadge";
import BasicCarbonTierPicker from "../components/BasicCarbonTierPicker";
import TreeAdoptionTierPicker from "../components/TreeAdoptionTierPicker";
import { useApi, ApiState } from "../lib/useApi.jsx";
import { adoptionApi, treeApi, buyerApi, accountApi } from "../lib/api";
import { formatDate, formatNumber, formatRupiah, hariIniLokal } from "../lib/format";
import { useLanguage } from "../lib/LanguageContext";
import { BASIC_CARBON_LABEL, encodeBasicCarbonPackage } from "../lib/basicCarbon";
import { TREE_ADOPTION_LABEL, findTier, labelPaketAdopsi } from "../lib/packageCatalog";
import { Badge, IconButton, ConfirmDialog, Select, FormStep, EmptyState } from "../components/ui";
import { ModalPortal } from '../components/ui/ModalPortal';
import DateField from "../components/ui/DateField";
import CertificateExpiryCard from "../components/CertificateExpiryCard";

// Paket yang dijual menurut Tarif v2 (Nov 2026): Basic Carbon Contribution dan
// Tree Adoption Package. Carbon Tourism dan ESG/CSR sudah dihapus.
const PACKAGE_OPTIONS = [
  BASIC_CARBON_LABEL,
  TREE_ADOPTION_LABEL,
];

export default function ManageCertificatesPage() {
  const { t } = useLanguage();
  const toast = useToast();
  const { user } = useAuth();
  // Halaman ini admin saja: Koperasi GJR menerbitkan, memverifikasi, dan
  // membatalkan sertifikat; kopdes tidak melihat sertifikat maupun buyer.
  const bisaBuat = isGjr(user);
  const bisaPutuskan = isGjr(user);
  const [openBuyerId, setOpenBuyerId] = useState(null);
  const { data: adoptions, loading, error, refetch } = useApi(() => adoptionApi.list());
  const { data: trees }  = useApi(() => treeApi.list());
  const { data: buyers } = useApi(() => buyerApi.list());

  const [showForm, setShowForm] = useState(false);
  const [selectedAdoption, setSelectedAdoption] = useState(null);
  const [query, setQuery] = useState("");
  const [verifyingId, setVerifyingId] = useState(null);
  const [adoptionToVerify, setAdoptionToVerify] = useState(null);

  async function handleVerify(id) {
    setVerifyingId(id);
    try {
      await adoptionApi.verify(id);
      toast.success(t("toast_certificate_verified"));
      refetch();
    } catch (e) {
      toast.error(e.message || t("toast_failed"));
    } finally {
      setVerifyingId(null);
      setAdoptionToVerify(null);
    }
  }

  // ── Hapus sertifikat ──────────────────────────────────────────────────────
  // Sertifikat yang dipilih untuk dihapus disimpan di state, BUKAN langsung
  // dikirim: dialog konfirmasinya perlu membacakan apa saja yang ikut hilang
  // (nomor, buyer, dana masuknya, pohon yang jadi bebas lagi), dan itu hanya
  // bisa disusun kalau barisnya masih ada di tangan.
  const [adoptionToDelete, setAdoptionToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);

  async function handleDelete() {
    if (!adoptionToDelete) return;
    setDeleting(true);
    try {
      const res = await adoptionApi.remove(adoptionToDelete.id);
      toast.success(res.message || t("toast_certificate_deleted"));
      setAdoptionToDelete(null);
      refetch();
    } catch (e) {
      toast.error(e.message || t("toast_failed"));
    } finally {
      setDeleting(false);
    }
  }

  // Daftar akibat yang dibacakan dialog. Disusun dari data barisnya sendiri —
  // angka rupiahnya nyata, bukan peringatan umum yang lama-lama diabaikan.
  function deleteConsequences(a) {
    const out = [];
    if (a.price != null) {
      out.push(`Dana masuk ${formatRupiah(a.price)} dari sertifikat ini ikut dihapus dari Dana Karbon.`);
    }
    if (a.tree_id) out.push(`Pohon ${a.tree_id} kembali bebas, bisa diberi sertifikat lagi.`);
    out.push(`Nomor ${a.certificate_no} tidak dipakai lagi. Sertifikat berikutnya memakai nomor baru.`);
    return out;
  }

  const filtered = (adoptions ?? []).filter((a) => {
    const haystack = `${a.tree_id ?? ""} ${a.tree?.species ?? ""} ${a.tree?.farmer?.name ?? ""} ${a.buyer_name} ${a.certificate_no}`.toLowerCase();
    return haystack.includes(query.toLowerCase());
  });

  return (
    <AppShell title={t("nav_certificates")} showPeriod={false}>

      {/* Dulu <main>, padahal AppShell sudah punya <main> sendiri —
          <main> bersarang bukan HTML yang sah. */}
      <div className="gjr-stagger max-w-4xl mx-auto px-4 py-8 space-y-6">
        {/* Sertifikat yang mendekati jatuh tempo. Tanpa tombol perpanjang:
            membayar perpanjangan adalah keputusan pembeli, jadi tombolnya
            hanya ada di halaman buyer. Admin perlu melihat daftarnya untuk
            tahu siapa yang harus dihubungi sebelum terlambat. */}
        {/* level=2: halaman ini tidak punya SectionHeader. */}
        <CertificateExpiryCard bisaPerpanjang={bisaPutuskan} days={90} level={2} onRenewed={refetch} />
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-2">
          <div>
            <h1 className="font-bold text-ink text-lg">{t("certificates_page_title")}</h1>
            <p className="text-xs text-ink-muted mt-0.5">{t("certificates_page_desc")}</p>
          </div>
          {bisaBuat && (
            <button onClick={() => setShowForm(true)}
              className="flex items-center justify-center gap-2 bg-gold-500 hover:bg-gold-600 text-forest-950 text-sm font-semibold rounded-xl px-4 py-2.5 transition-colors shrink-0">
              <Plus size={15}/>{t("new_certificate")}
            </button>
          )}
        </div>

        <div className="relative">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-ink-faint"/>
          <input type="text" placeholder={t("search_certificates_placeholder")}
            value={query} onChange={(e) => setQuery(e.target.value)}
            className="w-full text-sm bg-surface border border-line rounded-xl pl-9 pr-3 py-2.5 focus:outline-none focus:ring-2 focus:ring-brand/40 text-ink"/>
        </div>

        <ApiState loading={loading} error={error}>
          <div className="space-y-3">
            {filtered.length === 0 && (
              // Kosong karena memang belum ada sertifikat, atau karena
              // pencarian? Dulu keduanya memakai kalimat "tidak cocok".
              query.trim() ? (
                <div className="bg-surface rounded-2xl border border-line p-8 text-center text-sm text-ink-faint">
                  {t("no_certificates_match")}
                </div>
              ) : (
                <div className="bg-surface rounded-2xl border border-line p-8">
                  <EmptyState
                    icon={FileCheck}
                    title={t("no_certificates_yet")}
                    description={bisaBuat ? t("no_certificates_yet_admin_desc") : t("no_certificates_yet_desc")}
                    action={bisaBuat ? (
                      <button onClick={() => setShowForm(true)}
                        className="inline-flex items-center justify-center gap-2 bg-gold-500 hover:bg-gold-600 text-forest-950 text-sm font-semibold rounded-xl px-4 py-2.5 transition-colors">
                        <Plus size={15}/>{t("new_certificate")}
                      </button>
                    ) : null}
                  />
                </div>
              )
            )}
            {filtered.map((a) => (
              <div key={a.id} className="bg-surface rounded-2xl border border-line p-5 shadow-sm space-y-3 transition-colors">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-2 flex-wrap">
                    <FileCheck size={16} className="text-warn shrink-0"/>
                    <p className="font-mono-id text-warn text-xs font-semibold">{a.certificate_no}</p>
                    {/* Satu status saja: kalau belum diverifikasi, lencana ini
                        sendiri yang menulis "Menunggu verifikasi" dan tidak
                        ada "Aktif" di sebelahnya. */}
                    <CertificateLifecycleBadge adoption={a} />
                    {a.verified_at && (
                      <Badge tone="good">
                        <ShieldCheck size={11} className="shrink-0" />
                        {t("verified_at_label")}
                      </Badge>
                    )}
                  </div>
                  <span className="text-xs text-ink-faint tabular shrink-0">{formatDate(a.adopted_date)}</span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-sm">
                  {a.tree_id ? (
                    <>
                      <InfoBlock label="Pohon"          value={`${a.tree_id} — ${a.tree?.species ?? "—"}`} mono />
                      <InfoBlock label="Petani Pemilik" value={a.tree?.farmer?.name ?? "—"} />
                    </>
                  ) : (
                    // Basic Carbon tidak terikat pohon (dukungan kolektif).
                    <div className="sm:col-span-2">
                      <InfoBlock label="Jenis dukungan" value={`${t("collective_support")} — ${labelPaketAdopsi(a.package_name, a.package_tier)}`} />
                    </div>
                  )}
                  <div>
                    <p className="text-xs font-bold text-ink-faint mb-0.5">Pendukung</p>
                    <button
                      type="button"
                      onClick={() => setOpenBuyerId(a.buyer_id ?? a.buyer?.id)}
                      disabled={!(a.buyer_id ?? a.buyer?.id)}
                      className="text-sm font-bold text-warn hover:underline disabled:no-underline disabled:cursor-default text-left break-words"
                    >
                      {a.buyer_name}
                    </button>
                  </div>
                </div>
                <div className="flex items-center justify-between pt-2 gap-3 flex-wrap">
                  <p className="text-xs text-ink-muted bg-surface-sub rounded-lg px-3 py-1.5 inline-flex items-center gap-1.5 flex-wrap">
                    <span>Paket: <span className="font-medium text-ink">{a.package_name}</span></span>
                    {a.package_tier && findTier(a.package_tier) && (
                      <span className="text-ink-faint">· {findTier(a.package_tier).name}</span>
                    )}
                    {a.price != null && (
                      <span className="font-semibold text-warn">· {formatRupiah(a.price)}</span>
                    )}
                  </p>
                  <div className="flex items-center gap-2">
                    {bisaPutuskan && !a.verified_at && (
                      <IconButton
                        icon={ShieldCheck}
                        label={t("verify_certificate")}
                        variant="secondary"
                        disabled={verifyingId === a.id}
                        onClick={() => setAdoptionToVerify(a)}
                      />
                    )}
                    <button
                      onClick={() => setSelectedAdoption(a)}
                      className="flex items-center gap-1.5 px-3 py-1.5 bg-forest-900 hover:bg-forest-800 text-cream-50 font-semibold text-xs rounded-xl transition-colors"
                    >
                      <Eye size={13} />
                      <span>Cetak PDF</span>
                    </button>
                    {bisaPutuskan && (
                      <IconButton
                        icon={Trash2}
                        label={t("delete_certificate")}
                        variant="danger"
                        onClick={() => setAdoptionToDelete(a)}
                      />
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </ApiState>
      </div>

      {openBuyerId && (
        <BuyerProfileDrawer buyerId={openBuyerId} onClose={() => setOpenBuyerId(null)} />
      )}

      {bisaBuat && showForm && (
        <NewCertificateModal
          trees={trees ?? []}
          buyers={buyers ?? []}
          adoptions={adoptions ?? []}
          onClose={() => setShowForm(false)}
          // TIDAK menutup formulir. Dulu baris ini memanggil setShowForm(false),
          // sehingga modal dilepas pada render yang sama dengan saat layar
          // "Sertifikat Berhasil Dibuat" hendak tampil — nomor sertifikatnya
          // tidak pernah terlihat. Kini layar itu juga satu-satunya tempat
          // kata sandi awal pembeli baru diperlihatkan; tombol Tutup di sana
          // yang menutup modal.
          onSuccess={() => refetch()}
        />
      )}

      {/* Official Certificate Modal */}
      <CertificateModal
        isOpen={Boolean(selectedAdoption)}
        onClose={() => setSelectedAdoption(null)}
        adoption={selectedAdoption}
      />

      {adoptionToVerify && (
        <ConfirmDialog
          tone="brand"
          title={t("verify_confirm_title")}
          message={`${adoptionToVerify.certificate_no} · ${adoptionToVerify.buyer_name}${adoptionToVerify.price != null ? ` · ${formatRupiah(adoptionToVerify.price)}` : ""}`}
          consequences={[t("verify_confirm_paid"), t("verify_confirm_active"), t("verify_confirm_undo")]}
          confirmLabel={t("verify_certificate")}
          cancelLabel={t("cancel")}
          closeLabel={t("close")}
          loading={verifyingId === adoptionToVerify.id}
          onConfirm={() => handleVerify(adoptionToVerify.id)}
          onClose={() => setAdoptionToVerify(null)}
        />
      )}

      {adoptionToDelete && (
        <ConfirmDialog
          title={t("delete_certificate")}
          message={`${adoptionToDelete.certificate_no} atas nama ${adoptionToDelete.buyer_name}. Tindakan ini tidak bisa dibatalkan.`}
          consequences={deleteConsequences(adoptionToDelete)}
          confirmLabel={t("delete")}
          cancelLabel={t("cancel")}
          loading={deleting}
          onConfirm={handleDelete}
          onClose={() => setAdoptionToDelete(null)}
        />
      )}
    </AppShell>
  );
}

function InfoBlock({ label, value, mono, highlight }) {
  return (
    <div>
      <p className="text-xs font-semibold text-ink-faint mb-0.5">{label}</p>
      <p className={`font-medium break-words ${mono ? "font-mono-id text-xs" : ""} ${highlight ? "text-warn font-bold" : "text-ink"}`}>{value}</p>
    </div>
  );
}

// Kata sandi awal untuk akun pembeli yang dibuat dari formulir sertifikat.
//
// MENGGANTIKAN "buyer123" YANG DITULIS MATI. Dulu setiap pembeli baru yang
// didaftarkan lewat sini memakai kata sandi yang sama — dan kata sandi itu
// tercantum di repositori publik serta ikut terkirim di JavaScript produksi.
// Siapa pun yang tahu email seorang pembeli bisa masuk ke akunnya.
//
// Abjadnya tanpa karakter yang mudah tertukar saat dibacakan atau ditulis
// ulang (0/O, 1/l/I), karena admin akan meneruskannya ke pembeli. Diulang
// sampai memuat huruf DAN angka: aturan Password::min(8)->letters()->numbers()
// di AccountController menolak sisanya, dan 12 karakter acak dari abjad ini
// tidak memuat angka sama sekali sekitar 16% dari waktu.
//
// crypto.getRandomValues tersedia juga di konteks tidak aman (http:// lewat
// LAN), tidak seperti crypto.subtle.
function kataSandiAcak(panjang = 12) {
  const abjad = "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghjkmnpqrstuvwxyz23456789";
  for (;;) {
    const acak = crypto.getRandomValues(new Uint32Array(panjang));
    const hasil = Array.from(acak, (n) => abjad[n % abjad.length]).join("");
    if (/[A-Za-z]/.test(hasil) && /\d/.test(hasil)) return hasil;
  }
}

function NewCertificateModal({ trees, buyers, adoptions, onClose, onSuccess }) {
  const { t } = useLanguage();
  // Bug lama: handleSubmit sudah memanggil toast.success di bawah, tapi
  // komponen ini tidak pernah punya hook-nya sendiri (beda scope dari
  // ManageCertificatesPage) — akan throw "toast is not defined" persis saat
  // sertifikat berhasil dibuat, untuk SEMUA paket. Diperbaiki sekalian.
  const toast = useToast();
  const { user } = useAuth();
  // Membuat buyer baru berarti membuat akun, dan itu hanya boleh admin (GJR).
  const bisaBuatAkun = isGjr(user);
  const [mode, setMode]             = useState("existing");
  const [treeId, setTreeId]         = useState("");
  const [buyerId, setBuyerId]       = useState("");
  const [newBuyerName, setNewBuyerName] = useState("");
  const [newBuyerEmail, setNewBuyerEmail] = useState("");
  const [packageName, setPackageName]   = useState(PACKAGE_OPTIONS[0]);
  const [basicTier, setBasicTier]       = useState("small");
  const [treeTier, setTreeTier]         = useState("tree_1");
  const [adoptedDate, setAdoptedDate]   = useState(hariIniLokal());
  // Pesan galat hilang begitu ada isian yang diubah, supaya tidak terus meminta
  // sesuatu yang sudah diisi.
  const isian = [mode, treeId, buyerId, newBuyerName, newBuyerEmail, packageName, basicTier, treeTier, adoptedDate].join("|");
  const [galat, setGalat]           = useState({ pesan: "", isian: "" });
  const setError = (pesan) => setGalat({ pesan, isian });
  const error = galat.isian === isian ? galat.pesan : "";
  const [success, setSuccess]       = useState(null);
  // { email, sandi } akun pembeli yang baru dibuat — ditampilkan SEKALI di
  // layar sukses, karena hanya di sinilah keduanya diketahui.
  const [akunBaru, setAkunBaru]     = useState(null);
  const [loading, setLoading]       = useState(false);

  // Satu pohon hanya boleh punya satu sertifikat Tree Adoption: yang sudah
  // dipakai tidak ditawarkan lagi.
  const terpakai = new Set(adoptions.map((a) => a.tree_id).filter(Boolean));
  const isBasicCarbon = packageName === BASIC_CARBON_LABEL;
  const isTreeAdoption = packageName === TREE_ADOPTION_LABEL;
  // Basic Carbon = kontribusi kolektif, bukan dukungan ke satu pohon tertentu
  // — tanpa pohon sama sekali.
  const isInstitutional = isBasicCarbon;

  async function handleSubmit() {
    setError("");
    if (!isInstitutional && !treeId) { setError(t("cert_choose_tree")); return; }
    if (isBasicCarbon && !basicTier) { setError(t("basic_carbon_choose_tier") + "."); return; }
    if (isTreeAdoption && !treeTier) { setError(t("cert_choose_tap_tier")); return; }

    let finalBuyerId = buyerId;

    if (mode === "new") {
      if (!newBuyerName.trim()) { setError(t("cert_fill_new_supporter")); return; }
      try {
        // Email bawaan tetap dibuat kalau dikosongkan, tapi kini IKUT
        // DITAMPILKAN di layar sukses — dulu ia dibuat diam-diam, sehingga
        // pembeli tidak pernah tahu alamat untuk masuk ke akunnya sendiri.
        const email = newBuyerEmail.trim() || `buyer_${Date.now()}@giricahyo.id`;
        const sandi = kataSandiAcak();
        const { account } = await accountApi.create({
          name:     newBuyerName.trim(),
          email,
          password: sandi,
          role:     "buyer",
        });
        finalBuyerId = account.linked_id;
        setAkunBaru({ email, sandi });
      } catch (e) {
        setError(e.message); return;
      }
    } else if (!buyerId) {
      // "Pendukung Baru" hanya ada untuk yang boleh membuat akun (admin).
      setError(bisaBuatAkun ? t("cert_choose_supporter_or_new") : t("cert_choose_supporter")); return;
    }

    let finalTreeId = treeId;
    let finalPackageName = packageName;
    let finalPackageTier = null;
    // Tree Adoption tetap terikat pohon nyata (bukan kontribusi kelembagaan),
    // jadi tingkatnya dikirim TANPA melewati cabang pemilihan pohon otomatis.
    if (isTreeAdoption) finalPackageTier = treeTier;

    if (isInstitutional) {
      // Dukungan kolektif ke Dana Karbon, bukan per-pohon: tidak ada pohon
      // yang dipilih ataupun dikirim (server menyimpannya kosong).
      finalTreeId = null;
      if (isBasicCarbon) {
        finalPackageName = encodeBasicCarbonPackage(basicTier);
        finalPackageTier = basicTier;
      }
    }

    setLoading(true);
    try {
      const res = await adoptionApi.create({
        tree_id: finalTreeId,
        buyer_id: finalBuyerId,
        package_name: finalPackageName,
        package_tier: finalPackageTier,
        adopted_date: adoptedDate,
      });
      toast.success(t("toast_certificate_created"));
      setSuccess(res.adoption);
      onSuccess?.();
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }

  if (success) {
    return (
      <ModalPortal onClose={onClose}>
      <div className="gjr-overlay-in fixed inset-0 bg-forest-950/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
        <div className="gjr-panel-in bg-surface rounded-2xl max-w-sm w-full p-6 text-center shadow-2xl">
          <CheckCircle2 size={32} className="text-brand mx-auto mb-3"/>
          <p className="font-bold text-ink mb-1">Sertifikat Berhasil Dibuat</p>
          <p className="font-mono-id text-warn text-sm mb-4">{success.certificate_no}</p>
          {/* Terbitan admin langsung terverifikasi. Kalau suatu saat belum,
              jangan bilang "sudah bisa dilihat". */}
          <p className="text-xs text-ink-muted mb-5">
            {success.verified_at ? t("cert_created_verified") : t("cert_created_pending")}
          </p>
          {akunBaru && (
            <div className="mb-5 rounded-xl border border-line bg-surface-sub p-3 text-left">
              <p className="text-xs font-semibold text-ink mb-2">Akun pendukung baru</p>
              <p className="text-xs text-ink-muted">Email</p>
              <p className="font-mono-id text-sm text-ink break-all select-all mb-2">{akunBaru.email}</p>
              <p className="text-xs text-ink-muted">Kata sandi awal</p>
              <p className="font-mono-id text-sm text-ink select-all mb-2">{akunBaru.sandi}</p>
              <p className="text-xs text-warn">
                Catat dan berikan ke pendukung sekarang. Kata sandi ini tidak
                akan ditampilkan lagi.
              </p>
            </div>
          )}
          <button onClick={onClose} className="w-full bg-forest-900 text-cream-50 text-sm font-semibold rounded-xl py-2.5 hover:bg-forest-800 transition-colors">Tutup</button>
        </div>
      </div>
      </ModalPortal>
    );
  }

  const inputCls = "w-full text-sm bg-surface-sub border border-line rounded-lg px-3 py-2.5 focus:outline-none focus:ring-2 focus:ring-brand/40 text-ink";

  return (
    <ModalPortal onClose={onClose}>
    <div className="gjr-overlay-in fixed inset-0 bg-forest-950/60 backdrop-blur-sm z-50 flex items-center justify-center p-4" onClick={onClose}>
      {/* Panel dirombak jadi kolom fleks tiga bagian: kepala tetap, ISI yang
          bergulir, kaki tetap. Sebelumnya seluruh panel yang bergulir
          (`overflow-y-auto` di panel ber-`rounded-3xl`), dan itu menimbulkan
          dua hal yang terlihat berantakan: batang gulirnya terpotong sudut
          membulat panel lalu menempel persis di lengkungannya, dan tombol
          "Buat Sertifikat" ikut hanyut ke bawah sehingga harus dicari dengan
          menggulir. Sekarang batang gulir hidup di dalam kotak isi yang
          bersudut siku, jauh dari lengkungan, dan tombolnya selalu terlihat.

          Lebarnya max-w-md (448px) → max-w-3xl (768px). Pada 448px, tiga
          kartu tingkatan cuma kebagian ~120px masing-masing sehingga judul
          sependek "CARBON DISCOVERY" pun patah jadi dua baris. Ruang layarnya
          memang ada; yang membuatnya sempit cuma angka itu. */}
      <div className="gjr-panel-in bg-surface rounded-3xl max-w-3xl w-full max-h-[88vh] flex flex-col overflow-hidden shadow-2xl" onClick={(e)=>e.stopPropagation()}>
        <div className="shrink-0 bg-forest-900 text-cream-50 px-6 py-5 flex items-center justify-between">
          <div className="flex items-center gap-2"><Award size={17} className="text-warn"/><span className="font-semibold text-sm">Sertifikat Baru</span></div>
          <button onClick={onClose} aria-label={t("close")} title={t("close")} className="text-cream-50/60 hover:text-cream-50 transition-colors"><X size={18}/></button>
        </div>
        {/* min-h-0 wajib: tanpa itu anak fleks menolak menyusut lebih kecil
            daripada isinya, dan panel ikut melewati batas 88vh. */}
        <div className="min-h-0 flex-1 overflow-y-auto px-6 py-5 space-y-4">
          <p className="text-xs text-ink-muted bg-surface-sub rounded-lg p-3">Buat setelah pembayaran pendukung diterima koperasi.</p>

          {/* ── Urutan pengisian: SIAPA → KAPAN → APA ───────────────────────
              Sebelumnya urutannya Pohon → Buyer → Paket → (kartu tingkat) →
              Tanggal, dan itu menyulitkan karena dua hal.

              Pertama, "Pohon yang Didukung" berada DI ATAS pemilih paket
              padahal kemunculannya ditentukan oleh paket: admin memilih paket
              di bawah, lalu sebuah kolom baru menyembul di atas — di luar arah
              pandangnya. Sekarang kolom itu berada tepat di bawah paket yang
              memunculkannya.

              Kedua, Tanggal Adopsi terletak SESUDAH deretan kartu tingkatan,
              blok paling besar di form ini. Mengisi dari atas ke bawah berarti
              menabrak blok besar itu dulu, baru menemukan satu kolom kecil di
              seberangnya.

              Urutan sekarang mengikuti pertanyaan yang wajar: siapa yang
              berkontribusi, kapan, lalu paket apa — dan keputusan terbesar
              (paket) berada persis di atas tombol simpan. */}
          <div className="grid gap-4 md:grid-cols-2">
            <FormStep n={1} label="Pendukung" wajib>
              <div className="flex gap-2 mb-2">
                {(bisaBuatAkun ? ["existing","new"] : ["existing"]).map((m)=>(
                  <button key={m} onClick={()=>setMode(m)}
                    className={`flex-1 text-xs font-medium rounded-lg py-2 transition-colors ${mode===m?"bg-forest-900 text-cream-50":"bg-surface-sub text-ink-muted"}`}>
                    {m==="existing"?"Sudah Terdaftar":<><UserPlus size={12} className="inline mr-1"/>Pendukung Baru</>}
                  </button>
                ))}
              </div>
              {mode==="existing"
                ? <Select
                    value={buyerId}
                    onChange={(e)=>setBuyerId(e.target.value)}
                    options={buyers.map(b=>({ value: b.id, label: b.name }))}
                    placeholder="Pilih pendukung..."
                    ariaLabel="Pendukung"
                  />
                : <div className="space-y-2">
                    <input type="text" placeholder="Nama pendukung (orang/perusahaan)" value={newBuyerName} onChange={(e)=>setNewBuyerName(e.target.value)} className={inputCls}/>
                    <input type="email" placeholder="Email (opsional)" value={newBuyerEmail} onChange={(e)=>setNewBuyerEmail(e.target.value)} className={inputCls}/>
                  </div>
              }
            </FormStep>

            <FormStep n={2} label="Tanggal Adopsi">
              <DateField value={adoptedDate} onChange={(e)=>setAdoptedDate(e.target.value)}/>
            </FormStep>
          </div>

          <FormStep n={3} label="Paket Kontribusi" wajib>
            <Select
              value={packageName}
              onChange={(e)=>setPackageName(e.target.value)}
              options={PACKAGE_OPTIONS.map(p=>({ value: p, label: p }))}
              ariaLabel="Paket Kontribusi"
            />

            {/* Semua yang bergantung pada paket hidup DI DALAM langkah 3, jadi
                apa pun yang muncul selalu tampil di bawah pilihan yang
                memunculkannya. */}
            <div className="mt-3 space-y-3">
              {!isInstitutional && (
                <div>
                  <label className="block text-xs font-medium text-ink-muted mb-1.5">Pohon yang Didukung <span className="text-bad">*</span></label>
                  <Select
                    value={treeId}
                    onChange={(e)=>setTreeId(e.target.value)}
                    options={trees.filter((tr) => !terpakai.has(tr.id)).map((tr)=>({
                      value: tr.id,
                      label: `${tr.id} — ${tr.species}`,
                      hint: `${formatNumber(tr.co2_eq_kg??tr.co2EqKg??0,1)} kg CO₂`,
                    }))}
                    placeholder="Pilih pohon..."
                    ariaLabel="Pohon yang Didukung"
                  />
                </div>
              )}
              {isBasicCarbon && (
                <BasicCarbonTierPicker value={basicTier} onChange={setBasicTier} />
              )}
              {isTreeAdoption && (
                <TreeAdoptionTierPicker value={treeTier} onChange={setTreeTier} />
              )}
            </div>
          </FormStep>
        </div>

        {/* Kaki tetap. Galat dan tombol simpan tidak lagi ikut hanyut ke bawah
            bersama isi form. */}
        <div className="shrink-0 border-t border-line px-6 py-4 space-y-3">
          {error && (
            <div className="flex items-center gap-2 bg-bad-soft text-bad text-xs rounded-lg p-3">
              <AlertCircle size={13} className="shrink-0"/>{error}
            </div>
          )}

          <button onClick={handleSubmit} disabled={loading}
            className="w-full flex items-center justify-center gap-2 bg-forest-900 hover:bg-forest-800 disabled:opacity-60 text-cream-50 font-semibold text-sm rounded-xl py-3 transition-colors">
            {loading && <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"/>}
            {loading ? "Menyimpan…" : "Buat Sertifikat"}
          </button>
        </div>
      </div>
    </div>
    </ModalPortal>
  );
}

