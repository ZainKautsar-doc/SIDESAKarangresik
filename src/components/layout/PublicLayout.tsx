import { useEffect, useState } from 'react';
import { Link, NavLink, Outlet } from 'react-router-dom';
import { Lock, Menu, X } from 'lucide-react';
import { fetchInfoDesa } from '../../lib/publicData';
import type { InfoIdentitas } from '../../types/database';
import { VillageLogo } from '../common/VillageLogo';

const navItems = [
  { label: 'Beranda', to: '/' },
  { label: 'Profil', to: '/profil' },
  { label: 'UMKM', to: '/umkm' },
  { label: 'Peta', to: '/peta' },
  { label: 'Layanan', to: '/layanan' },
  { label: 'Berita', to: '/berita' },
  { label: 'Agenda', to: '/agenda' },
  { label: 'Galeri', to: '/galeri' },
  { label: 'Kontak', to: '/kontak' },
];

export function PublicLayout() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [identitas, setIdentitas] = useState<InfoIdentitas | null>(null);

  useEffect(() => {
    let active = true;
    fetchInfoDesa('identitas').then((data) => {
      if (active) setIdentitas(data);
    });
    return () => {
      active = false;
    };
  }, []);

  return (
    <div className="flex min-h-screen flex-col bg-slate-50 text-slate-900">
      {/* Header / Navbar */}
      <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6 lg:px-8">
          <Link to="/" className="flex items-center gap-3">
            <VillageLogo
              logoUrl={identitas?.logo_url || undefined}
              className="h-10 w-10 shrink-0"
            />
            <div className="leading-tight">
              <span className="block text-base font-bold tracking-tight text-emerald-800">
                SIDESA KARANGRESIK
              </span>
              <span className="block text-xs text-slate-500">
                Sistem Informasi Digital Desa
              </span>
            </div>
          </Link>

          {/* Navigasi Desktop */}
          <nav className="hidden items-center gap-1 md:flex" aria-label="Navigasi Utama">
            {navItems.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === '/'}
                className={({ isActive }) =>
                  `rounded-lg px-3.5 py-2 text-sm font-medium transition-colors ${
                    isActive
                      ? 'bg-emerald-700 text-white shadow-sm'
                      : 'text-slate-600 hover:bg-emerald-50 hover:text-emerald-800'
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
          </nav>

          {/* Tombol Menu Mobile */}
          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            className="inline-flex items-center justify-center rounded-lg p-2 text-slate-600 hover:bg-slate-100 hover:text-slate-900 md:hidden"
            aria-label={mobileMenuOpen ? 'Tutup menu' : 'Buka menu'}
          >
            {mobileMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>
        </div>

        {/* Drawer Navigasi Mobile */}
        {mobileMenuOpen && (
          <nav
            className="border-t border-slate-200 bg-white px-4 py-3 md:hidden"
            aria-label="Navigasi Mobile"
          >
            <div className="flex flex-col gap-1">
              {navItems.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.to === '/'}
                  onClick={() => setMobileMenuOpen(false)}
                  className={({ isActive }) =>
                    `rounded-lg px-3.5 py-2.5 text-sm font-medium transition-colors ${
                      isActive
                        ? 'bg-emerald-700 text-white'
                        : 'text-slate-700 hover:bg-emerald-50 hover:text-emerald-800'
                    }`
                  }
                >
                  {item.label}
                </NavLink>
              ))}
            </div>
          </nav>
        )}
      </header>

      {/* Konten Halaman */}
      <main className="flex-1">
        <Outlet />
      </main>

      {/* Footer */}
      <footer className="border-t border-slate-200 bg-slate-900 text-slate-300">
        <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
          <div className="grid gap-8 md:grid-cols-3">
            <div>
              <div className="flex items-center gap-3">
                <VillageLogo
                  logoUrl={identitas?.logo_url || undefined}
                  className="h-9 w-9 shrink-0"
                />
                <div>
                  <p className="font-bold text-white">
                    {identitas?.nama_desa || 'SIDESA KARANGRESIK'}
                  </p>
                  <p className="text-xs text-slate-400">
                    Portal Resmi Informasi & Layanan Desa
                  </p>
                </div>
              </div>
              <p className="mt-3 text-sm leading-relaxed text-slate-400">
                Pusat informasi digital Pemerintah Desa Karangresik untuk
                transparansi publik, panduan layanan administrasi, peta wilayah,
                dan direktori UMKM lokal.
              </p>
            </div>

            <div>
              <h3 className="text-sm font-semibold uppercase tracking-wider text-white">
                Navigasi Cepat
              </h3>
              <ul className="mt-3 grid grid-cols-2 gap-2 text-sm">
                {navItems.map((item) => (
                  <li key={item.to}>
                    <Link
                      to={item.to}
                      className="text-slate-400 transition-colors hover:text-emerald-400"
                    >
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h3 className="text-sm font-semibold uppercase tracking-wider text-white">
                Kontak Kantor Desa
              </h3>
              <p className="mt-3 text-sm text-slate-400">
                {identitas?.alamat || 'Jl. Raya Desa Karangresik No. 1'}
              </p>
              {identitas?.email && (
                <p className="mt-1 text-sm text-slate-400">
                  Email: {identitas.email}
                </p>
              )}
              {identitas?.telepon && identitas.telepon !== '-' && (
                <p className="mt-1 text-sm text-slate-400">
                  Telp: {identitas.telepon}
                </p>
              )}
              <p className="mt-1 text-sm text-slate-400">
                Jam Pelayanan: {identitas?.jam_kerja || 'Senin - Jumat, 08.00 - 15.00 WIB'}
              </p>
            </div>
          </div>

          <div className="mt-8 flex flex-col items-center justify-between gap-3 border-t border-slate-800 pt-6 text-xs text-slate-500 sm:flex-row">
            <p>
              &copy; {new Date().getFullYear()} Pemerintah{' '}
              {identitas?.nama_desa || 'Desa Karangresik'}. Seluruh hak cipta
              dilindungi.
            </p>
            <Link
              to="/login"
              className="inline-flex items-center gap-1.5 text-slate-400 transition-colors hover:text-emerald-400"
            >
              <Lock className="h-3.5 w-3.5" />
              Portal Perangkat Desa
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
