// src/components/CertificateExpiryCard.jsx — sertifikat yang akan habis.
//
// Kolom `expires_at` sudah ada di tabel dan sudah ditampilkan CertificateModal,
// tapi TIDAK ADA YANG MENGAWASINYA: sertifikat kedaluwarsa diam-diam, dan itu
// pendapatan berulang yang hilang tanpa seorang pun tahu.
//
// Dipakai dua peran dengan data yang berbeda — backend menyaringnya: admin
// melihat semua sertifikat yang mendekati jatuh tempo, pendukung hanya
// miliknya sendiri. Tombol perpanjang hanya muncul untuk pendukung, karena
// membayar perpanjangan adalah keputusan pembeli, bukan koperasi.
//
// Perpanjang TIDAK langsung mencatat dana: tombolnya membuka dialog yang
// menyebut paket, harga, masa tambahan, dan tanggal berakhir yang baru.
// Angkanya dari server (a.renewal) — rumus yang sama dengan yang dipakai saat
// perpanjangan dicatat.

import { useState } from "react";
import { Clock, RefreshCw, Loader2, AlertTriangle } from "lucide-react";
import { adoptionApi } from "../lib/api";
import { useApi, ApiState } from "../lib/useApi.jsx";
import { useAuth } from "../lib/AuthContext";
import { isGjr } from "../lib/izin";
import { useLanguage } from "../lib/LanguageContext";
import { useToast } from "../lib/ToastContext";
import { formatDate, formatRupiah, sisaHari } from "../lib/format";
import { labelPaketAdopsi } from "../lib/packageCatalog";
import { Card, CardHeader, Badge, Button, ConfirmDialog, SkeletonTable } from "./ui";

// `level` diteruskan ke CardHeader: kartu ini dipakai di halaman yang punya
// SectionHeader (h2) dan di halaman yang tidak, jadi tingkat judulnya
// ditentukan pemanggil. Lihat CardHeader di ui/Card.jsx.
//
// `onRenewed`: dipanggil setelah perpanjangan berhasil, supaya halaman
// pemanggil memuat ulang kartu tanggal miliknya (dulu kartu di dasbor tetap
// menampilkan tanggal lama).
export default function CertificateExpiryCard({ bisaPerpanjang = false, days = 90, level = 3, onRenewed }) {
  const { t, lang } = useLanguage();
  const toast = useToast();
  // Pendukung mengajukan; admin menyetujui setelah memeriksa pembayaran.
  const admin = isGjr(useAuth().user);
  const { data, loading, error, refetch } = useApi(() => adoptionApi.expiring(days), [days]);
  const [sibukId, setSibukId] = useState(null);
  const [tanya, setTanya] = useState(null);

  const daftar = data?.adoptions ?? [];

  async function perpanjang() {
    if (!tanya) return;
    setSibukId(tanya.id);
    try {
      const res = await adoptionApi.renew(tanya.id);
      toast.success(res?.message ?? t("renew_success"));
      setTanya(null);
      refetch();
      onRenewed?.();
    } catch (err) {
      toast.error(err?.message ?? t("toast_failed"));
    } finally {
      setSibukId(null);
    }
  }

  // Isi dialog konfirmasi: paket, harga, masa tambahan, tanggal baru.
  function rincian(a) {
    const r = a.renewal;
    const baris = [`${t("renew_confirm_package")}: ${labelPaketAdopsi(a.package_name, a.package_tier)}`];
    if (r) {
      if (r.price != null) baris.push(`${t("renew_confirm_price")}: ${formatRupiah(r.price)}`);
      baris.push(`${t("renew_confirm_months")}: ${r.months} ${lang === "en" ? (r.months > 1 ? "months" : "month") : "bulan"}`);
      baris.push(`${t("renew_confirm_until")}: ${formatDate(r.new_expires_at)}`);
    }
    return baris;
  }

  return (
    <Card>
      <CardHeader
        icon={Clock}
        title={t("expiring_soon")}
        level={level}
        count={daftar.length || undefined}
        actions={
          data?.expired > 0 ? (
            <Badge tone="bad" capitalize={false}>
              {data.expired} {t("expired").toLowerCase()}
            </Badge>
          ) : null
        }
      />

      <ApiState loading={loading} error={error} skeleton={<SkeletonTable rows={3} cols={4} />}>
        {daftar.length === 0 ? (
          // Satu baris, bukan EmptyState berikon. Kabar "tidak ada yang
          // akan berakhir" bukan hal yang perlu dilihat lebih dulu, tapi
          // versi besarnya memakan setengah layar di atas tabel pohon yang
          // justru dicari pembeli (temuan F27 laporan uji UI/UX).
          <p className="flex items-center gap-2 text-sm text-ink-muted">
            <Clock size={14} className="shrink-0 text-ink-faint" />
            {`${t("no_expiring_certificates_desc")} ${days} ${t("days_short")}.`}
          </p>
        ) : (
          <ul className="space-y-2.5">
            {daftar.map((a) => {
              const sisa = sisaHari(a.expires_at) ?? 0;
              const habis = sisa < 0;
              // 30 hari: di bawah itu perpanjangan perlu dibicarakan
              // sekarang, bukan "nanti". Di atasnya masih terasa jauh dan
              // peringatan merah hanya jadi kebisingan.
              const mendesak = sisa >= 0 && sisa <= 30;
              const namaPaket = a.tree?.species ?? labelPaketAdopsi(a.package_name, a.package_tier);

              return (
                // Ponsel: tersusun ke bawah (nomor → tanggal & lencana →
                // tombol selebar kartu). Layar lebar: satu baris. Dulu semuanya
                // satu baris yang membungkus sendiri, dan di 375 px teksnya
                // terpecah per suku kata dan saling menimpa.
                <li
                  key={a.id}
                  className="flex flex-col gap-3 rounded-2xl bg-surface-sub px-4 py-3 sm:flex-row sm:items-center sm:gap-4"
                >
                  <div className="min-w-0 sm:flex-1">
                    <p className="font-mono-id text-sm text-ink break-all">{a.certificate_no}</p>
                    <p className="text-xs text-ink-muted break-words">
                      {namaPaket} · {a.buyer_name}
                    </p>
                  </div>

                  <div className="flex items-center justify-between gap-3 sm:justify-end">
                    <div className="sm:text-right">
                      <p className="text-xs font-semibold text-ink-faint">
                        {t("expires_on")}
                      </p>
                      <p className="text-sm tabular-nums text-ink">{formatDate(a.expires_at)}</p>
                    </div>

                    {habis ? (
                      <Badge tone="bad" capitalize={false}>
                        <AlertTriangle size={11} /> {t("expired")}
                      </Badge>
                    ) : (
                      <Badge tone={mendesak ? "warn" : "neutral"} capitalize={false}>
                        {sisa} {t("days_short")}
                      </Badge>
                    )}
                  </div>

                  {a.renewal_requested_at && (
                    <p className="text-sm font-semibold text-warn">
                      {t(admin ? "renew_requested_admin" : "renew_requested_buyer")}
                    </p>
                  )}

                  {bisaPerpanjang && (admin || !a.renewal_requested_at) && (
                    <Button
                      size="sm"
                      type="button"
                      variant={habis || mendesak || a.renewal_requested_at ? "primary" : "ghost"}
                      className="w-full sm:w-auto sm:shrink-0"
                      disabled={sibukId === a.id}
                      onClick={() => setTanya(a)}
                    >
                      {sibukId === a.id
                        ? <Loader2 size={14} className="animate-spin" />
                        : <RefreshCw size={14} />}
                      {t(admin && a.renewal_requested_at ? "renew_approve" : "renew_certificate")}
                    </Button>
                  )}
                </li>
              );
            })}
          </ul>
        )}
      </ApiState>

      {tanya && (
        <ConfirmDialog
          tone="brand"
          title={t(admin ? "renew_approve_title" : "renew_request_title")}
          message={`${tanya.certificate_no}. ${t(admin ? "renew_approve_note" : "renew_request_note")}`}
          consequences={rincian(tanya)}
          confirmLabel={t(admin ? "renew_confirm_button" : "renew_request_button")}
          cancelLabel={t("cancel")}
          closeLabel={t("close")}
          loading={sibukId === tanya.id}
          onConfirm={perpanjang}
          onClose={() => setTanya(null)}
        />
      )}
    </Card>
  );
}
