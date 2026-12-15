import { lazy, Suspense } from "react";

// PANEL AUDIT TAMPILAN — hanya saat pengembangan.
//
// lazy() + import.meta.env.DEV: Rollup mengganti DEV dengan konstanta
// `false` saat build, sehingga cabang di bawah mati dan SELURUH src/dev/
// tidak ikut ke bundel produksi. Diperiksa dengan menggeledah hasil build.
const PanelAudit = import.meta.env.DEV ? lazy(() => import("./dev/PanelAudit")) : null;
import { BrowserRouter, Routes, Route, Navigate, useParams, useLocation } from "react-router-dom";
import { useAuth } from "./lib/AuthContext";
import { tujuanSetelahMasuk } from "./lib/tujuanMasuk";
import LoginPage from "./pages/LoginPage";
import NotFoundPage from "./pages/NotFoundPage";
import PageFallback from "./components/PageFallback";
import { HALAMAN } from "./lib/halaman";

// Ketiga dashboard ini dimuat sesuai peran. Sebelumnya ketiganya diimpor
// serentak, jadi seorang petani ikut mengunduh dashboard admin lengkap dengan
// Recharts + Leaflet-nya — dan halaman LOGIN pun menyeret keduanya (terukur
// 962 kB JS sebelum orang sempat memasukkan password). Sekarang tiap peran
// hanya mengunduh dashboard-nya sendiri.
const DashboardPage         = lazy(() => import("./pages/DashboardPage"));
const FarmerDashboardPage   = lazy(() => import("./pages/FarmerDashboardPage"));
const BuyerDashboardPage    = lazy(() => import("./pages/BuyerDashboardPage"));

// Halaman berat dimuat saat dibutuhkan saja: peta (Leaflet), QR, dan kamera
// tidak perlu ikut bundel awal yang dilihat semua orang saat login.
const PublicTreePage        = lazy(() => import("./pages/PublicTreePage"));
const GenerateQrPage        = lazy(HALAMAN["/generate-qr"]);
const BulkQrPage        = lazy(HALAMAN["/qr-massal"]);
const NeedsActionPage        = lazy(HALAMAN["/perlu-tindakan"]);
const AuditLogPage        = lazy(HALAMAN["/audit"]);
const MeasurementCyclesPage        = lazy(HALAMAN["/periode-ukur"]);
const GroupComparisonPage        = lazy(HALAMAN["/perbandingan"]);
const MyCertificatesSheetPage        = lazy(HALAMAN["/sertifikat-saya"]);
const PublicImpactPage        = lazy(() => import("./pages/PublicImpactPage"));
const ManageCertificatesPage= lazy(HALAMAN["/sertifikat"]);
const ManageUsersPage       = lazy(HALAMAN["/pengguna"]);
const TreesPage             = lazy(HALAMAN["/pohon"]);
const SpeciesCatalogPage    = lazy(HALAMAN["/jenis-pohon"]);
const FarmersPage           = lazy(HALAMAN["/petani"]);
const MapPage               = lazy(HALAMAN["/peta"]);
const MyGardenMapPage               = lazy(HALAMAN["/peta-kebun"]);
const FundTransparencyPage               = lazy(HALAMAN["/dana-desa"]);
const MeasurementGuidePage               = lazy(HALAMAN["/cara-ukur"]);
const FundPage              = lazy(HALAMAN["/dana"]);
const MyTreesPage           = lazy(HALAMAN["/pohon-saya"]);
const MySalaryPage          = lazy(HALAMAN["/gaji"]);
const RegisterTreePage      = lazy(HALAMAN["/daftar-pohon"]);
const MyReportsPage         = lazy(HALAMAN["/laporan-saya"]);
const VerifyReportsPage     = lazy(HALAMAN["/laporan"]);
const PrintReportPage       = lazy(HALAMAN["/laporan-cetak"]);
const SupportedTreesPage    = lazy(HALAMAN["/dukungan"]);
const MyImpactPage          = lazy(HALAMAN["/dampak"]);

// Route guard: redirect ke /login kalau belum login
function PrivateRoute({ children }) {
  const { user } = useAuth();
  return user ? children : <Navigate to="/login" replace />;
}

// Guard per role. `roles` berisi daftar role yang boleh masuk.
function RoleOnly({ roles, children }) {
  const { user } = useAuth();
  return roles.includes(user?.role) ? children : <Navigate to="/" replace />;
}

// Router ke dashboard sesuai role
function DashboardRouter() {
  const { user } = useAuth();
  if (user?.role === "farmer") return <FarmerDashboardPage />;
  if (user?.role === "buyer")  return <BuyerDashboardPage />;
  return <DashboardPage />; // admin & kopdes
}

// Halaman publik pohon DIPASANG ULANG setiap kali ID-nya berganti.
//
// Tanpa key, berpindah dari /pohon/A ke /pohon/B memakai ulang komponen yang
// sama beserta seluruh state-nya: data pohon A tetap tersimpan selama data B
// dimuat, dan kalau B gagal dimuat, kartu A tetap terpampang di bawah alamat
// B tanpa peringatan apa pun. Mengosongkan state satu per satu mudah terlewat
// satu (foto, modal, status simpan); key membuang semuanya sekaligus.
function RutePohonPublik() {
  const { id } = useParams();
  return <PublicTreePage key={id} />;
}

const admin  = (el) => <PrivateRoute><RoleOnly roles={["admin"]}>{el}</RoleOnly></PrivateRoute>;
// Halaman bersama: admin (GJR) memantau, kopdes menginput.
const pengelola = (el) => <PrivateRoute><RoleOnly roles={["admin", "kopdes"]}>{el}</RoleOnly></PrivateRoute>;
const farmer = (el) => <PrivateRoute><RoleOnly roles={["farmer"]}>{el}</RoleOnly></PrivateRoute>;
const buyer  = (el) => <PrivateRoute><RoleOnly roles={["buyer"]}>{el}</RoleOnly></PrivateRoute>;

export default function App() {
  return (
    <BrowserRouter>
      <div className="relative min-h-screen bg-ground text-ink transition-colors">
        <Suspense fallback={<PageFallback />}>
          <Routes>
            {/* Publik */}
            <Route path="/login"     element={<LoginRedirect />} />
            <Route path="/pohon/:id" element={<RutePohonPublik />} />
            {/* Publik, tanpa login — dibuka lewat token acak. */}
            <Route path="/dampak-publik/:token" element={<PublicImpactPage />} />

            {/* Ringkasan — isinya tetap lengkap seperti sebelumnya */}
            <Route path="/" element={<PrivateRoute><DashboardRouter /></PrivateRoute>} />

            {/* Admin & Kopdes */}
            <Route path="/pohon"       element={pengelola(<TreesPage />)} />
            <Route path="/jenis-pohon" element={pengelola(<SpeciesCatalogPage />)} />
            <Route path="/petani"      element={pengelola(<FarmersPage />)} />
            <Route path="/peta"        element={pengelola(<MapPage />)} />
            {/* Dana dan sertifikat: keuangan & penjualan dipegang Koperasi GJR
                (admin). Kopdes tidak melihat buyer, sertifikat, maupun dana. */}
            <Route path="/dana"        element={admin(<FundPage />)} />
            <Route path="/sertifikat"  element={admin(<ManageCertificatesPage />)} />
            <Route path="/generate-qr" element={pengelola(<GenerateQrPage />)} />
            <Route path="/qr-massal"   element={pengelola(<BulkQrPage />)} />
            {/* Admin saja: kelola akun dan jejak audit (selain dana dan sertifikat di atas). */}
            <Route path="/pengguna"    element={admin(<ManageUsersPage />)} />
            <Route path="/audit" element={admin(<AuditLogPage />)} />
            {/* Menyetujui laporan mengubah data karbon resmi, jadi hanya kopdes yang menginput;
                admin melihatnya dalam mode lihat saja. */}
            <Route path="/laporan"       element={pengelola(<VerifyReportsPage />)} />
            <Route path="/perlu-tindakan" element={pengelola(<NeedsActionPage />)} />
            <Route path="/periode-ukur" element={pengelola(<MeasurementCyclesPage />)} />
            <Route path="/perbandingan" element={pengelola(<GroupComparisonPage />)} />
            <Route path="/laporan-cetak" element={pengelola(<PrintReportPage />)} />

            {/* Petani */}
            <Route path="/pohon-saya" element={farmer(<MyTreesPage />)} />
            <Route path="/gaji"       element={farmer(<MySalaryPage />)} />
            {/* Petani mencatat dari lapangan; keduanya masuk antrean verifikasi. */}
            <Route path="/daftar-pohon" element={farmer(<RegisterTreePage />)} />
            <Route path="/laporan-saya" element={farmer(<MyReportsPage />)} />
            <Route path="/peta-kebun" element={farmer(<MyGardenMapPage />)} />
            <Route path="/dana-desa" element={farmer(<FundTransparencyPage />)} />
            <Route path="/cara-ukur" element={farmer(<MeasurementGuidePage />)} />

            {/* Buyer */}
            <Route path="/dukungan" element={buyer(<SupportedTreesPage />)} />
            <Route path="/dampak"   element={buyer(<MyImpactPage />)} />
            <Route path="/sertifikat-saya" element={buyer(<MyCertificatesSheetPage />)} />

            <Route path="*" element={<NotFoundPage />} />
          </Routes>
        </Suspense>

        {/* Di luar <Suspense> rute: panel harus tetap bisa dibuka walau
            halamannya sendiri sedang memuat atau gagal. */}
        {PanelAudit && (
          <Suspense fallback={null}>
            <PanelAudit />
          </Suspense>
        )}
      </div>
    </BrowserRouter>
  );
}

function LoginRedirect() {
  const { user } = useAuth();
  const location = useLocation();
  // Tujuan yang sama dengan LoginPage setelah masuk — kalau tidak, komponen
  // ini yang lebih dulu bereaksi pada user yang baru terisi, dan pengguna
  // yang datang dari halaman pohon tetap terlempar ke dashboard.
  return user ? <Navigate to={tujuanSetelahMasuk(location)} replace /> : <LoginPage />;
}
