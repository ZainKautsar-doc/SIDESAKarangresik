import { useCallback, useEffect, useState } from 'react';
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import {
  Building2,
  Calendar,
  FileText,
  ImageIcon,
  LayoutDashboard,
  LogOut,
  MapPin,
  Menu,
  Newspaper,
  Phone,
  Settings,
  Store,
  Users,
  X,
} from 'lucide-react';
import { useIdleLogout } from '../../hooks/useIdleLogout';
import { supabase } from '../../lib/supabase';
import { useToast } from '../common/ToastContext';
import { VillageLogo } from '../common/VillageLogo';

const adminNavItems = [
  { label: 'Dashboard', to: '/admin/dashboard', icon: LayoutDashboard },
  { label: 'Direktori UMKM', to: '/admin/umkm', icon: Store },
  { label: 'Berita & Kegiatan', to: '/admin/berita', icon: Newspaper },
  { label: 'Agenda Desa', to: '/admin/agenda', icon: Calendar },
  { label: 'Galeri Desa', to: '/admin/galeri', icon: ImageIcon },
  { label: 'Peta Fasum', to: '/admin/peta', icon: MapPin },
  { label: 'Layanan Surat', to: '/admin/layanan', icon: FileText },
  { label: 'Kontak Penting', to: '/admin/kontak', icon: Phone },
  { label: 'Perangkat Desa', to: '/admin/perangkat', icon: Users },
  { label: 'Profil & APBDes', to: '/admin/profil-desa', icon: Building2 },
  { label: 'Pengaturan Akun', to: '/admin/pengaturan', icon: Settings },
];

export function AdminLayout() {
  const navigate = useNavigate();
  const { showToast } = useToast();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [userEmail, setUserEmail] = useState<string>('');
  const [loggingOut, setLoggingOut] = useState(false);

  const handleIdleLogout = useCallback(async () => {
    await supabase.auth.signOut();
    showToast(
      'Sesi admin berakhir otomatis karena tidak ada aktivitas selama 30 menit.',
      'info'
    );
    navigate('/login', { replace: true });
  }, [navigate, showToast]);

  useIdleLogout(handleIdleLogout, 30 * 60 * 1000);

  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => {
      if (data.user?.email) {
        setUserEmail(data.user.email);
      }
    });
  }, []);

  async function handleLogout() {
    setLoggingOut(true);
    await supabase.auth.signOut();
    navigate('/login', { replace: true });
  }

  return (
    <div className="flex min-h-screen bg-slate-50 text-slate-900">
      {/* Backdrop Mobile */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-30 bg-slate-900/50 lg:hidden"
          onClick={() => setSidebarOpen(false)}
          aria-hidden="true"
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-40 flex w-64 flex-col border-r border-slate-200 bg-white transition-transform duration-200 lg:static lg:translate-x-0 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex items-center justify-between border-b border-slate-200 px-4 py-4">
          <Link to="/admin/dashboard" className="flex items-center gap-2.5">
            <VillageLogo className="h-9 w-9 shrink-0" />
            <div className="leading-tight">
              <span className="block text-sm font-bold text-emerald-800">
                ADMIN SIDESA
              </span>
              <span className="block text-xs text-slate-500">Desa Karangresik</span>
            </div>
          </Link>
          <button
            type="button"
            onClick={() => setSidebarOpen(false)}
            className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 lg:hidden"
            aria-label="Tutup sidebar"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-4" aria-label="Menu Admin">
          {adminNavItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                onClick={() => setSidebarOpen(false)}
                className={({ isActive }) =>
                  `flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors ${
                    isActive
                      ? 'bg-emerald-700 text-white shadow-sm'
                      : 'text-slate-600 hover:bg-emerald-50 hover:text-emerald-800'
                  }`
                }
              >
                <Icon className="h-4 w-4 shrink-0" />
                <span>{item.label}</span>
              </NavLink>
            );
          })}
        </nav>

        <div className="border-t border-slate-200 p-3">
          {userEmail && (
            <p className="mb-2 truncate px-2 text-xs text-slate-500" title={userEmail}>
              {userEmail}
            </p>
          )}
          <div className="flex flex-col gap-1.5">
            <Link
              to="/"
              className="rounded-lg border border-slate-200 px-3 py-2 text-center text-xs font-medium text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-900"
            >
              Lihat Website Publik
            </Link>
            <button
              type="button"
              onClick={handleLogout}
              disabled={loggingOut}
              className="inline-flex items-center justify-center gap-2 rounded-lg bg-red-50 px-3 py-2 text-xs font-semibold text-red-700 transition-colors hover:bg-red-100 disabled:opacity-60"
            >
              <LogOut className="h-4 w-4" />
              {loggingOut ? 'Keluar...' : 'Keluar (Logout)'}
            </button>
          </div>
        </div>
      </aside>

      {/* Area Utama */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-20 flex items-center justify-between border-b border-slate-200 bg-white px-4 py-3 lg:hidden">
          <button
            type="button"
            onClick={() => setSidebarOpen(true)}
            className="inline-flex items-center gap-2 rounded-lg p-2 text-slate-700 hover:bg-slate-100"
            aria-label="Buka menu admin"
          >
            <Menu className="h-5 w-5" />
            <span className="text-sm font-semibold">Menu Admin</span>
          </button>
          <span className="text-xs font-semibold text-emerald-700">
            SIDESA KARANGRESIK
          </span>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
