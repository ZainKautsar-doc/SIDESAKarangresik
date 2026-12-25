import { lazy, Suspense } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { Loader2 } from 'lucide-react';
import { ProtectedRoute } from './components/common/ProtectedRoute';
import { ToastProvider } from './components/common/ToastContext';
import { PublicLayout } from './components/layout/PublicLayout';
import { HomePage } from './pages/public/HomePage';

const ProfilPage = lazy(() =>
  import('./pages/public/ProfilPage').then((m) => ({ default: m.ProfilPage }))
);
const UmkmPage = lazy(() =>
  import('./pages/public/UmkmPage').then((m) => ({ default: m.UmkmPage }))
);
const PetaPage = lazy(() =>
  import('./pages/public/PetaPage').then((m) => ({ default: m.PetaPage }))
);
const LayananPage = lazy(() =>
  import('./pages/public/LayananPage').then((m) => ({ default: m.LayananPage }))
);
const BeritaListPage = lazy(() =>
  import('./pages/public/BeritaListPage').then((m) => ({
    default: m.BeritaListPage,
  }))
);
const BeritaDetailPage = lazy(() =>
  import('./pages/public/BeritaDetailPage').then((m) => ({
    default: m.BeritaDetailPage,
  }))
);
const AgendaPage = lazy(() =>
  import('./pages/public/AgendaPage').then((m) => ({ default: m.AgendaPage }))
);
const GaleriPage = lazy(() =>
  import('./pages/public/GaleriPage').then((m) => ({ default: m.GaleriPage }))
);
const KontakPage = lazy(() =>
  import('./pages/public/KontakPage').then((m) => ({ default: m.KontakPage }))
);
const PanduanWargaPage = lazy(() =>
  import('./pages/public/PanduanWargaPage').then((m) => ({
    default: m.PanduanWargaPage,
  }))
);
const NotFoundPage = lazy(() =>
  import('./pages/public/NotFoundPage').then((m) => ({ default: m.NotFoundPage }))
);

const AdminLayout = lazy(() =>
  import('./components/layout/AdminLayout').then((m) => ({
    default: m.AdminLayout,
  }))
);
const LoginPage = lazy(() =>
  import('./pages/admin/LoginPage').then((m) => ({ default: m.LoginPage }))
);
const DashboardPage = lazy(() =>
  import('./pages/admin/DashboardPage').then((m) => ({
    default: m.DashboardPage,
  }))
);
const ManageUmkmPage = lazy(() =>
  import('./pages/admin/ManageUmkmPage').then((m) => ({
    default: m.ManageUmkmPage,
  }))
);
const ManageBeritaPage = lazy(() =>
  import('./pages/admin/ManageBeritaPage').then((m) => ({
    default: m.ManageBeritaPage,
  }))
);
const ManagePetaPage = lazy(() =>
  import('./pages/admin/ManagePetaPage').then((m) => ({
    default: m.ManagePetaPage,
  }))
);
const ManageLayananPage = lazy(() =>
  import('./pages/admin/ManageLayananPage').then((m) => ({
    default: m.ManageLayananPage,
  }))
);
const ManagePerangkatPage = lazy(() =>
  import('./pages/admin/ManagePerangkatPage').then((m) => ({
    default: m.ManagePerangkatPage,
  }))
);
const ManageProfilDesaPage = lazy(() =>
  import('./pages/admin/ManageProfilDesaPage').then((m) => ({
    default: m.ManageProfilDesaPage,
  }))
);
const ManageAgendaPage = lazy(() =>
  import('./pages/admin/ManageAgendaPage').then((m) => ({
    default: m.ManageAgendaPage,
  }))
);
const ManageGaleriPage = lazy(() =>
  import('./pages/admin/ManageGaleriPage').then((m) => ({
    default: m.ManageGaleriPage,
  }))
);
const ManageKontakPage = lazy(() =>
  import('./pages/admin/ManageKontakPage').then((m) => ({
    default: m.ManageKontakPage,
  }))
);
const PanduanOperatorPage = lazy(() =>
  import('./pages/admin/PanduanOperatorPage').then((m) => ({
    default: m.PanduanOperatorPage,
  }))
);
const SettingsPage = lazy(() =>
  import('./pages/admin/SettingsPage').then((m) => ({ default: m.SettingsPage }))
);

function PageLoader() {
  return (
    <div className="flex min-h-[50vh] items-center justify-center">
      <Loader2 className="h-7 w-7 animate-spin text-forest-700" />
    </div>
  );
}

export default function App() {
  return (
    <ToastProvider>
      <BrowserRouter>
        <Suspense fallback={<PageLoader />}>
          <Routes>
            {/* Halaman Publik */}
            <Route element={<PublicLayout />}>
              <Route path="/" element={<HomePage />} />
              <Route path="/profil" element={<ProfilPage />} />
              <Route path="/umkm" element={<UmkmPage />} />
              <Route path="/peta" element={<PetaPage />} />
              <Route path="/layanan" element={<LayananPage />} />
              <Route path="/berita" element={<BeritaListPage />} />
              <Route path="/berita/:slug" element={<BeritaDetailPage />} />
              <Route path="/agenda" element={<AgendaPage />} />
              <Route path="/galeri" element={<GaleriPage />} />
              <Route path="/kontak" element={<KontakPage />} />
              <Route path="/panduan" element={<PanduanWargaPage />} />
              <Route path="*" element={<NotFoundPage />} />
            </Route>

            {/* Halaman Autentikasi Admin */}
            <Route path="/login" element={<LoginPage />} />

            {/* Rute Admin Terproteksi */}
            <Route element={<ProtectedRoute />}>
              <Route path="/admin" element={<AdminLayout />}>
                <Route index element={<Navigate to="/admin/dashboard" replace />} />
                <Route path="dashboard" element={<DashboardPage />} />
                <Route path="umkm" element={<ManageUmkmPage />} />
                <Route path="berita" element={<ManageBeritaPage />} />
                <Route path="peta" element={<ManagePetaPage />} />
                <Route path="layanan" element={<ManageLayananPage />} />
                <Route path="perangkat" element={<ManagePerangkatPage />} />
                <Route path="profil-desa" element={<ManageProfilDesaPage />} />
                <Route path="agenda" element={<ManageAgendaPage />} />
                <Route path="galeri" element={<ManageGaleriPage />} />
                <Route path="kontak" element={<ManageKontakPage />} />
                <Route path="panduan" element={<PanduanOperatorPage />} />
                <Route path="pengaturan" element={<SettingsPage />} />
              </Route>
            </Route>
          </Routes>
        </Suspense>
      </BrowserRouter>
    </ToastProvider>
  );
}
