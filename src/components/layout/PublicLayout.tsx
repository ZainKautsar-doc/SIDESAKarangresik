import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, Outlet } from 'react-router-dom';
import { ChevronDown, Clock, Lock, Menu, Phone, X } from 'lucide-react';
import { fetchInfoDesa } from '../../lib/publicData';
import type { InfoIdentitas } from '../../types/database';
import { VillageLogo } from '../common/VillageLogo';

const primaryNav = [
  { label: 'Beranda', to: '/' },
  { label: 'Profil', to: '/profil' },
  { label: 'UMKM', to: '/umkm' },
  { label: 'Peta', to: '/peta' },
  { label: 'Layanan', to: '/layanan' },
  { label: 'Berita', to: '/berita' },
];

const moreNav = [
  { label: 'Agenda Desa', to: '/agenda', desc: 'Jadwal Posyandu, Musdes & kegiatan' },
  { label: 'Galeri Dokumentasi', to: '/galeri', desc: 'Arsip foto kegiatan & wilayah' },
  { label: 'Kontak & Darurat', to: '/kontak', desc: 'Nomor penting & layanan siaga' },
];

const allNav = [
  ...primaryNav,
  { label: 'Agenda', to: '/agenda' },
  { label: 'Galeri', to: '/galeri' },
  { label: 'Kontak', to: '/kontak' },
];

export function PublicLayout() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [moreOpen, setMoreOpen] = useState(false);
  const [identitas, setIdentitas] = useState<InfoIdentitas | null>(null);
  const dropdownRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    let active = true;
    fetchInfoDesa('identitas').then((data) => {
      if (active) setIdentitas(data);
    });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    function handleOutside(e: MouseEvent) {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(e.target as Node)
      ) {
        setMoreOpen(false);
      }
    }
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  return (
    <div className="flex min-h-screen flex-col bg-paper text-ink">
      {/* Top Civic Utility Bar */}
      <div className="bg-forest-900 text-forest-100">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-2 px-4 py-2 text-xs sm:px-6 lg:px-8">
          <div className="flex items-center gap-2 text-forest-100/90">
            <span className="h-1.5 w-1.5 rounded-full bg-ochre-600" />
            <span>
              Portal Resmi Pemerintah {identitas?.nama_desa || 'Desa Karangresik'}
              {identitas?.kabupaten ? ` • ${identitas.kabupaten}` : ''}
            </span>
          </div>
          <div className="flex items-center gap-4">
            <span className="hidden items-center gap-1.5 text-forest-100/80 sm:inline-flex">
              <Clock className="h-3.5 w-3.5 text-ochre-100" />
              {identitas?.jam_kerja || 'Senin - Jumat, 08.00 - 15.00 WIB'}
            </span>
            <Link
              to="/kontak"
              className="inline-flex items-center gap-1 font-semibold text-ochre-100 transition-colors hover:text-white"
            >
              <Phone className="h-3 w-3" />
              Kontak Darurat
            </Link>
          </div>
        </div>
      </div>

      {/* Main Editorial Header */}
      <header className="sticky top-0 z-30 border-b border-paper-line bg-white/95 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3.5 sm:px-6 lg:px-8">
          <Link to="/" className="flex items-center gap-3">
            <VillageLogo
              logoUrl={identitas?.logo_url || undefined}
              className="h-10 w-10 shrink-0"
            />
            <div className="leading-tight">
              <span className="block font-serif text-lg font-bold tracking-tight text-forest-900">
                SIDESA Karangresik
              </span>
              <span className="block text-[11px] font-medium uppercase tracking-[0.12em] text-ink-subtle">
                Sistem Informasi Digital Desa
              </span>
            </div>
          </Link>

          {/* Desktop Navigation */}
          <nav
            className="hidden items-center gap-1 lg:flex"
            aria-label="Navigasi Utama"
          >
            {primaryNav.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === '/'}
                className={({ isActive }) =>
                  `rounded-lg px-3.5 py-2 text-sm font-medium transition-colors ${
                    isActive
                      ? 'bg-forest-50 font-semibold text-forest-800'
                      : 'text-ink-muted hover:bg-paper hover:text-ink'
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}

            {/* Dropdown Informasi Lainnya */}
            <div className="relative" ref={dropdownRef}>
              <button
                type="button"
                onClick={() => setMoreOpen((prev) => !prev)}
                className="inline-flex items-center gap-1 rounded-lg px-3.5 py-2 text-sm font-medium text-ink-muted transition-colors hover:bg-paper hover:text-ink"
              >
                Informasi
                <ChevronDown
                  className={`h-4 w-4 transition-transform ${
                    moreOpen ? 'rotate-180' : ''
                  }`}
                />
              </button>
              {moreOpen && (
                <div className="absolute right-0 mt-2 w-64 rounded-xl border border-paper-line bg-white p-1.5 shadow-lg">
                  {moreNav.map((sub) => (
                    <NavLink
                      key={sub.to}
                      to={sub.to}
                      onClick={() => setMoreOpen(false)}
                      className={({ isActive }) =>
                        `block rounded-lg px-3 py-2.5 transition-colors ${
                          isActive
                            ? 'bg-forest-50 text-forest-800'
                            : 'text-ink hover:bg-paper'
                        }`
                      }
                    >
                      <span className="block text-sm font-semibold">
                        {sub.label}
                      </span>
                      <span className="block text-xs text-ink-subtle">
                        {sub.desc}
                      </span>
                    </NavLink>
                  ))}
                </div>
              )}
            </div>
          </nav>

          {/* Mobile Menu Toggle */}
          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            className="inline-flex items-center justify-center rounded-lg border border-paper-line p-2 text-ink hover:bg-paper lg:hidden"
            aria-label={mobileMenuOpen ? 'Tutup menu' : 'Buka menu'}
          >
            {mobileMenuOpen ? (
              <X className="h-5 w-5" />
            ) : (
              <Menu className="h-5 w-5" />
            )}
          </button>
        </div>

        {/* Mobile Drawer */}
        {mobileMenuOpen && (
          <nav
            className="border-t border-paper-line bg-white px-4 py-3 lg:hidden"
            aria-label="Navigasi Mobile"
          >
            <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-3">
              {allNav.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.to === '/'}
                  onClick={() => setMobileMenuOpen(false)}
                  className={({ isActive }) =>
                    `rounded-lg px-3.5 py-2.5 text-sm font-medium transition-colors ${
                      isActive
                        ? 'bg-forest-700 text-white'
                        : 'text-ink-muted hover:bg-paper hover:text-ink'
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

      {/* Main Content */}
      <main className="flex-1">
        <Outlet />
      </main>

      {/* Editorial Footer */}
      <footer className="border-t border-forest-800 bg-forest-900 text-forest-100">
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
          <div className="grid gap-10 md:grid-cols-12">
            <div className="md:col-span-5">
              <div className="flex items-center gap-3">
                <VillageLogo
                  logoUrl={identitas?.logo_url || undefined}
                  className="h-10 w-10 shrink-0"
                />
                <div>
                  <p className="font-serif text-lg font-bold text-white">
                    {identitas?.nama_desa || 'Desa Karangresik'}
                  </p>
                  <p className="text-xs text-forest-200/80">
                    {identitas?.kecamatan || 'Kecamatan'},{' '}
                    {identitas?.kabupaten || 'Kabupaten'}
                  </p>
                </div>
              </div>
              <p className="mt-4 max-w-md text-sm leading-relaxed text-forest-100/75">
                Portal resmi pelayanan informasi, transparansi pemerintahan, peta
                wilayah, dan pemberdayaan ekonomi UMKM masyarakat Desa
                Karangresik.
              </p>
            </div>

            <div className="md:col-span-3">
              <h3 className="text-xs font-semibold uppercase tracking-[0.14em] text-ochre-100">
                Peta Situs
              </h3>
              <ul className="mt-4 grid grid-cols-2 gap-x-4 gap-y-2 text-sm">
                {allNav.map((item) => (
                  <li key={item.to}>
                    <Link
                      to={item.to}
                      className="text-forest-100/80 transition-colors hover:text-white"
                    >
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            <div className="md:col-span-4">
              <h3 className="text-xs font-semibold uppercase tracking-[0.14em] text-ochre-100">
                Kantor Pemerintah Desa
              </h3>
              <p className="mt-4 text-sm leading-relaxed text-forest-100/85">
                {identitas?.alamat || 'Jl. Raya Desa Karangresik No. 1'}
              </p>
              <div className="mt-3 space-y-1 text-xs text-forest-100/70">
                <p>Pelayanan: {identitas?.jam_kerja || 'Senin - Jumat, 08.00 - 15.00 WIB'}</p>
                {identitas?.email && <p>Email: {identitas.email}</p>}
                {identitas?.telepon && identitas.telepon !== '-' && (
                  <p>Telepon: {identitas.telepon}</p>
                )}
              </div>
            </div>
          </div>

          <div className="mt-10 flex flex-col items-center justify-between gap-3 border-t border-forest-800 pt-6 text-xs text-forest-200/60 sm:flex-row">
            <p>
              &copy; {new Date().getFullYear()} Pemerintah{' '}
              {identitas?.nama_desa || 'Desa Karangresik'}. Hak cipta dilindungi.
            </p>
            <Link
              to="/login"
              className="inline-flex items-center gap-1.5 text-forest-200/70 transition-colors hover:text-white"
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
