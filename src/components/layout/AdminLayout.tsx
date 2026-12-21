import { useCallback, useEffect, useState } from 'react';
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import {
  ArrowUpRight,
  BookOpen,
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

const navGroups = [
  {
    title: 'Ringkasan',
    items: [
      { label: 'Dashboard', to: '/admin/dashboard', icon: LayoutDashboard },
    ],
  },
  {
    title: 'Konten & Warga',
    items: [
      { label: 'Direktori UMKM', to: '/admin/umkm', icon: Store },
      { label: 'Berita & Kegiatan', to: '/admin/berita', icon: Newspaper },
      { label: 'Agenda Desa', to: '/admin/agenda', icon: Calendar },
      { label: 'Galeri Desa', to: '/admin/galeri', icon: ImageIcon },
    ],
  },
  {
    title: 'Data Pemerintahan',
    items: [
      { label: 'Peta & Fasum', to: '/admin/peta', icon: MapPin },
      { label: 'Layanan Surat', to: '/admin/layanan', icon: FileText },
      { label: 'Kontak Penting', to: '/admin/kontak', icon: Phone },
      { label: 'Perangkat Desa', to: '/admin/perangkat', icon: Users },
      { label: 'Profil & APBDes', to: '/admin/profil-desa', icon: Building2 },
    ],
  },
  {
    title: 'Sistem',
    items: [
      { label: 'Panduan Operator', to: '/admin/panduan', icon: BookOpen },
      { label: 'Pengaturan Akun', to: '/admin/pengaturan', icon: Settings },
    ],
  },
];

export function AdminLayout() {
  const location = useLocation();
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

  useEffect(() => {
    if (!sidebarOpen) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prev;
    };
  }, [sidebarOpen]);

  const activePageTitle =
    navGroups
      .flatMap((g) => g.items)
      .find((item) => location.pathname.startsWith(item.to))?.label ||
    'Admin SIDESA';

  async function handleLogout() {
    setLoggingOut(true);
    await supabase.auth.signOut();
    navigate('/login', { replace: true });
  }

  return (
    <div className="flex min-h-screen overflow-x-clip bg-paper text-ink">
      {/* Backdrop Mobile dengan Fade Halus */}
      <div
        className={`fixed inset-0 z-30 bg-forest-900/50 backdrop-blur-[2px] transition-opacity duration-300 lg:hidden ${
          sidebarOpen ? 'opacity-100' : 'pointer-events-none opacity-0'
        }`}
        onClick={() => setSidebarOpen(false)}
        aria-hidden="true"
      />

      {/* Editorial Forest Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-40 flex h-[100dvh] w-[min(18rem,84vw)] shrink-0 flex-col bg-forest-900 text-forest-100 shadow-2xl transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] lg:sticky lg:top-0 lg:h-screen lg:w-64 lg:translate-x-0 lg:shadow-none print:hidden ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex items-center justify-between border-b border-forest-800 px-4 py-4">
          <Link to="/admin/dashboard" className="flex items-center gap-2.5">
            <VillageLogo className="h-9 w-9 shrink-0" />
            <div className="leading-tight">
              <span className="block font-serif text-base font-bold text-white">
                Admin SIDESA
              </span>
              <span className="block text-xs text-forest-200/70">
                Desa Karangresik
              </span>
            </div>
          </Link>
          <button
            type="button"
            onClick={() => setSidebarOpen(false)}
            className="rounded-lg p-1.5 text-forest-200 hover:bg-forest-800 lg:hidden"
            aria-label="Tutup sidebar"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <nav
          className="scrollbar-sidebar flex-1 space-y-5 overflow-y-auto px-3 py-5"
          aria-label="Menu Admin"
        >
          {navGroups.map((group) => (
            <div key={group.title}>
              <p className="mb-1.5 px-3 text-xs font-semibold uppercase tracking-[0.14em] text-forest-200/50">
                {group.title}
              </p>
              <div className="space-y-0.5">
                {group.items.map((item) => {
                  const Icon = item.icon;
                  return (
                    <NavLink
                      key={item.to}
                      to={item.to}
                      onClick={() => setSidebarOpen(false)}
                      className={({ isActive }) =>
                        `flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                          isActive
                            ? 'bg-white text-forest-900 shadow-sm'
                            : 'text-forest-100/80 hover:bg-forest-800 hover:text-white'
                        }`
                      }
                    >
                      <Icon className="h-4 w-4 shrink-0" />
                      <span>{item.label}</span>
                    </NavLink>
                  );
                })}
              </div>
            </div>
          ))}
        </nav>

        <div className="border-t border-forest-800 p-3">
          {userEmail && (
            <p
              className="mb-2.5 truncate px-2 text-xs text-forest-200/70"
              title={userEmail}
            >
              {userEmail}
            </p>
          )}
          <div className="flex flex-col gap-1.5">
            <Link
              to="/"
              className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-forest-700 bg-forest-800/60 px-3 py-2 text-xs font-medium text-forest-100 transition-colors hover:bg-forest-800"
            >
              Lihat Website Publik
              <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
            <button
              type="button"
              onClick={handleLogout}
              disabled={loggingOut}
              className="inline-flex items-center justify-center gap-2 rounded-lg bg-red-950/60 px-3 py-2 text-xs font-semibold text-red-200 transition-colors hover:bg-red-900/70 disabled:opacity-60"
            >
              <LogOut className="h-3.5 w-3.5" />
              {loggingOut ? 'Keluar...' : 'Keluar (Logout)'}
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-20 flex items-center justify-between gap-2 border-b border-paper-line bg-white/95 px-3.5 py-2.5 backdrop-blur-md lg:hidden print:hidden">
          <button
            type="button"
            onClick={() => setSidebarOpen(true)}
            className="inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-paper-line bg-paper/50 px-2.5 py-1.5 text-ink hover:bg-paper"
            aria-label="Buka menu admin"
          >
            <Menu className="h-4 w-4 text-forest-700" />
            <span className="text-xs font-semibold">Menu</span>
          </button>
          <span className="truncate font-serif text-sm font-bold text-forest-900">
            {activePageTitle}
          </span>
          <Link
            to="/"
            className="inline-flex shrink-0 items-center gap-1 rounded-lg border border-paper-line bg-white px-2 py-1.5 text-xs font-semibold text-forest-700 hover:bg-forest-50"
            aria-label="Lihat website publik"
          >
            <span className="hidden xs:inline">Web</span>
            <ArrowUpRight className="h-3.5 w-3.5" />
          </Link>
        </header>

        <main
          key={location.pathname}
          className="animate-page-in mx-auto w-full max-w-6xl flex-1 px-3.5 py-5 sm:p-6 lg:p-8"
        >
          <Outlet />
        </main>
      </div>
    </div>
  );
}
