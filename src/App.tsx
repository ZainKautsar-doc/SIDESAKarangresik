import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { ProtectedRoute } from './components/common/ProtectedRoute';
import { ToastProvider } from './components/common/ToastContext';
import { AdminLayout } from './components/layout/AdminLayout';
import { PublicLayout } from './components/layout/PublicLayout';
import { DashboardPage } from './pages/admin/DashboardPage';
import { LoginPage } from './pages/admin/LoginPage';
import { ManageBeritaPage } from './pages/admin/ManageBeritaPage';
import { ManageLayananPage } from './pages/admin/ManageLayananPage';
import { ManagePerangkatPage } from './pages/admin/ManagePerangkatPage';
import { ManagePetaPage } from './pages/admin/ManagePetaPage';
import { ManageProfilDesaPage } from './pages/admin/ManageProfilDesaPage';
import { ManageUmkmPage } from './pages/admin/ManageUmkmPage';
import { SettingsPage } from './pages/admin/SettingsPage';
import { BeritaDetailPage } from './pages/public/BeritaDetailPage';
import { BeritaListPage } from './pages/public/BeritaListPage';
import { HomePage } from './pages/public/HomePage';
import { LayananPage } from './pages/public/LayananPage';
import { NotFoundPage } from './pages/public/NotFoundPage';
import { PetaPage } from './pages/public/PetaPage';
import { ProfilPage } from './pages/public/ProfilPage';
import { UmkmPage } from './pages/public/UmkmPage';

export default function App() {
  return (
    <ToastProvider>
      <BrowserRouter>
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
              <Route path="pengaturan" element={<SettingsPage />} />
            </Route>
          </Route>
        </Routes>
      </BrowserRouter>
    </ToastProvider>
  );
}
