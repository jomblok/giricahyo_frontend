// src/components/BuyerProfileDrawer.jsx
//
// Pasangan dari FarmerProfileDrawer, untuk sisi buyer/pendukung. Dibuka dari
// daftar sertifikat supaya admin bisa melihat seluruh dukungan satu buyer
// tanpa berpindah halaman dan kehilangan filter yang sedang aktif.

import { X, Building2, Mail, Leaf, Wind, Award, TreeDeciduous } from "lucide-react";
import { useApi, ApiState } from "../lib/useApi.jsx";
import { buyerApi } from "../lib/api";
import { formatNumber, formatDate } from "../lib/format";
import { useLanguage } from "../lib/LanguageContext";
import { useModalBehavior } from "../lib/useModalBehavior";
import { menungguVerifikasi } from "../lib/basicCarbon";
import { labelPaketAdopsi } from "../lib/packageCatalog";
import { IconButton, Badge, HealthBadge, EmptyState, Skeleton } from "./ui";
import { ModalPortal } from './ui/ModalPortal';

function Stat({ icon: Icon, label, value }) {
  return (
    <div className="bg-surface-sub rounded-xl p-3">
      <div className="flex items-center gap-1.5 text-ink-faint mb-1">
        <Icon size={12} />
        <span className="text-xs font-bold ">{label}</span>
      </div>
      <p className="text-lg font-bold text-ink tabular leading-tight">{value}</p>
    </div>
  );
}

export default function BuyerProfileDrawer({ buyerId, onClose }) {
  const { t } = useLanguage();
  const panelRef = useModalBehavior(true, onClose);
  const { data, loading, error } = useApi(() => buyerApi.get(buyerId), [buyerId]);

  const buyer = data?.buyer ?? data;
  const adoptions = data?.adoptions ?? [];
  const terverifikasi = adoptions.filter((a) => a.verified_at);
  const totalCo2 = data?.total_co2_kg ?? 0;
  // Pohon & CO₂ hanya dari Tree Adoption yang sudah diverifikasi; Basic Carbon
  // dukungan kolektif tanpa pohon.
  const jumlahPohon = data?.trees_supported ?? terverifikasi.filter((a) => a.tree).length;
  const certCount = data?.active_certificates ?? terverifikasi.length;

  return (
    <ModalPortal onClose={onClose}>
      <div className="gjr-overlay-in fixed inset-0 z-[95] flex justify-end" role="dialog" aria-modal="true" aria-label={t("profile_panel")}>
        <div className="absolute inset-0 bg-forest-950/50 backdrop-blur-sm" onClick={onClose} />
        <aside ref={panelRef} className="gjr-drawer-r relative w-full max-w-md bg-surface border-l border-line shadow-2xl flex flex-col">
          <div className="flex items-center justify-between gap-3 p-5 border-b border-line shrink-0">
            <div className="min-w-0">
              <p className="text-xs font-bold text-ink-faint">
                {t("buyer_donor")}
              </p>
              <h3 className="font-bold text-ink truncate">{buyer?.name ?? buyerId}</h3>
            </div>
            <IconButton icon={X} label={t("close")} onClick={onClose} variant="secondary" />
          </div>

          <div className="flex-1 overflow-y-auto p-5 space-y-5">
            <ApiState
              loading={loading}
              error={error}
              skeleton={<div className="space-y-3">{Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-16" />)}</div>}
            >
              <div className="space-y-1.5 text-sm">
                <p className="flex items-center gap-2 text-ink-muted">
                  <Building2 size={13} className="text-ink-faint shrink-0" />
                  {buyer?.organization ?? buyer?.company ?? t("buyer_donor")}
                </p>
                {buyer?.email && (
                  <p className="flex items-center gap-2 text-ink-muted">
                    <Mail size={13} className="text-ink-faint shrink-0" />
                    <span className="truncate">{buyer.email}</span>
                  </p>
                )}
                <p className="font-mono-id text-xs text-ink-faint pt-1">{buyer?.id ?? buyerId}</p>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <Stat icon={Leaf}  label={t("trees_supported")} value={jumlahPohon} />
                <Stat icon={Wind}  label="CO₂ (kg)"             value={formatNumber(totalCo2, 1)} />
                <Stat icon={Award} label={t("certificates")}     value={certCount} />
              </div>

              <div>
                <p className="text-xs font-bold text-ink-faint mb-2">
                  {t("nav_my_support")}
                </p>
                {adoptions.length === 0 ? (
                  <EmptyState icon={TreeDeciduous} title={t("no_adopted_trees")} compact />
                ) : (
                  <div className="space-y-2">
                    {adoptions.map((a) => {
                      const tree = a.tree ?? {};
                      const kolektif = !a.tree_id && !a.tree;
                      const status = tree.health_status ?? tree.healthStatus;
                      return (
                        <div
                          key={a.id ?? a.certificate_no ?? tree.id}
                          className="flex items-center justify-between gap-3 bg-surface-sub rounded-xl px-3 py-2.5"
                        >
                          <div className="min-w-0">
                            <p className="font-mono-id text-xs font-bold text-ink">{kolektif ? t("collective_support") : (tree.id ?? "—")}</p>
                            <p className="text-xs text-ink-muted truncate">
                              {kolektif ? labelPaketAdopsi(a.package_name, a.package_tier) : (tree.species ?? "—")}
                              {a.adopted_date ? ` · ${formatDate(a.adopted_date)}` : ""}
                            </p>
                          </div>
                          <div className="flex flex-col items-end gap-1 shrink-0">
                            {status && <HealthBadge status={status} label={t(`health_${status}`)} />}
                            {a.certificate_no && (
                              <Badge tone="warn">
                                <span className="font-mono-id">{a.certificate_no}</span>
                              </Badge>
                            )}
                            {menungguVerifikasi(a) && (
                              <Badge tone="neutral" capitalize={false}>{t("unverified_label")}</Badge>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </ApiState>
          </div>
        </aside>
      </div>
    </ModalPortal>
  );
}
