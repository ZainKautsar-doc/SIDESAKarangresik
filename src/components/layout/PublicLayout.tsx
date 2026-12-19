import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom';
import { ChevronDown, FileText, Lock, Menu, Phone, X } from 'lucide-react';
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
  const location = useLocation();
  const isHome = location.pathname === '/';

  const [scrolled, setScrolled] = useState(false);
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
    const onScroll = () => setScrolled(window.scrollY >= 40);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [location.pathname]);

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

  // Scroll ke anchor hash jika ada (misal /profil#apbdes)
  useEffect(() => {
    if (location.hash) {
      const targetId = location.hash.replace('#', '');
      window.setTimeout(() => {
        document.getElementById(targetId)?.scrollIntoView({ behavior: 'smooth' });
      }, 150);
    } else {
      window.scrollTo({ top: 0 });
    }
  }, [location.pathname, location.hash]);

  const isTransparent = isHome && !scrolled && !mobileMenuOpen;

  return (
    <div className="flex min-h-screen flex-col bg-paper text-ink">
      {/* Adaptive Header: Transparan di atas Hero Beranda -> Putih Solid saat scroll */}
      <header
        className={`z-40 transition-all duration-300 ${
          isHome ? 'fixed left-0 right-0 top-0' : 'sticky top-0'
        } ${
          isTransparent
            ? 'border-b border-transparent bg-transparent text-white'
            : 'border-b border-paper-line bg-white/95 text-ink shadow-xs backdrop-blur-md'
        }`}
      >
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3.5 sm:px-6 lg:px-8">
          <Link to="/" className="flex items-center gap-3">
            <VillageLogo
              logoUrl={identitas?.logo_url || undefined}
              className="h-10 w-10 shrink-0"
            />
            <div className="leading-tight">
              <span
                className={`block font-serif text-lg font-bold tracking-tight transition-colors ${
                  isTransparent ? 'text-white' : 'text-forest-900'
                }`}
              >
                SIDESA Karangresik
              </span>
              <span
                className={`block text-xs font-semibold uppercase tracking-[0.14em] transition-colors ${
                  isTransparent ? 'text-forest-100/75' : 'text-ink-subtle'
                }`}
              >
                {identitas?.kabupaten || 'Portal Resmi Desa'}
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
                    isTransparent
                      ? isActive
                        ? 'bg-white/15 font-semibold text-white'
                        : 'text-white/85 hover:bg-white/10 hover:text-white'
                      : isActive
                        ? 'bg-forest-50 font-semibold text-forest-800'
                        : 'text-ink-muted hover:bg-paper hover:text-ink'
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}

            {/* Dropdown Informasi */}
            <div className="relative" ref={dropdownRef}>
              <button
                type="button"
                onClick={() => setMoreOpen((prev) => !prev)}
                className={`inline-flex items-center gap-1 rounded-lg px-3.5 py-2 text-sm font-medium transition-colors ${
                  isTransparent
                    ? 'text-white/85 hover:bg-white/10 hover:text-white'
                    : 'text-ink-muted hover:bg-paper hover:text-ink'
                }`}
              >
                Informasi
                <ChevronDown
                  className={`h-4 w-4 transition-transform ${
                    moreOpen ? 'rotate-180' : ''
                  }`}
                />
              </button>
              {moreOpen && (
                <div className="absolute right-0 mt-2 w-64 rounded-xl border border-paper-line bg-white p-1.5 text-ink shadow-xl">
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

          {/* Desktop Right CTA */}
          <div className="hidden items-center gap-2 lg:flex">
            <Link
              to="/layanan"
              className={`inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold transition-colors ${
                isTransparent
                  ? 'bg-white text-forest-900 hover:bg-ochre-50'
                  : 'bg-forest-700 text-white hover:bg-forest-800'
              }`}
            >
              <FileText className="h-3.5 w-3.5" />
              Layanan Surat
            </Link>
            <Link
              to="/kontak"
              title="Kontak Penting & Darurat"
              className={`inline-flex h-9 w-9 items-center justify-center rounded-full border transition-colors ${
                isTransparent
                  ? 'border-white/25 bg-white/10 text-white hover:bg-white/20'
                  : 'border-paper-line bg-paper text-forest-700 hover:bg-forest-50'
              }`}
            >
              <Phone className="h-4 w-4" />
            </Link>
          </div>

          {/* Mobile Menu Toggle */}
          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            className={`inline-flex items-center justify-center rounded-lg border p-2 transition-colors lg:hidden ${
              isTransparent
                ? 'border-white/25 bg-white/10 text-white'
                : 'border-paper-line text-ink hover:bg-paper'
            }`}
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
            className="border-t border-paper-line bg-white px-4 py-3 text-ink lg:hidden"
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
      <main key={location.pathname} className="animate-page-in flex-1">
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
              <div className="mt-4 space-y-1 text-xs text-forest-100/70">
                <p>{identitas?.alamat || 'Jl. Raya Desa Karangresik No. 1'}</p>
                <p>
                  Pelayanan:{' '}
                  {identitas?.jam_kerja || 'Senin - Jumat, 08.00 - 15.00 WIB'}
                </p>
                {identitas?.email && <p>Email: {identitas.email}</p>}
              </div>
            </div>

            <div className="md:col-span-4">
              <h3 className="text-xs font-semibold uppercase tracking-[0.14em] text-ochre-100">
                Link Cepat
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

            <div className="md:col-span-3">
              <h3 className="text-xs font-semibold uppercase tracking-[0.14em] text-ochre-100">
                Layanan Utama
              </h3>
              <ul className="mt-4 space-y-2 text-sm">
                <li>
                  <Link
                    to="/profil#apbdes"
                    className="text-forest-100/80 transition-colors hover:text-white"
                  >
                    Transparansi APBDes
                  </Link>
                </li>
                <li>
                  <Link
                    to="/profil#demografi"
                    className="text-forest-100/80 transition-colors hover:text-white"
                  >
                    Data Demografi Penduduk
                  </Link>
                </li>
                <li>
                  <Link
                    to="/kontak"
                    className="text-forest-100/80 transition-colors hover:text-white"
                  >
                    Kontak Darurat 24 Jam
                  </Link>
                </li>
                <li>
                  <Link
                    to="/peta"
                    className="text-forest-100/80 transition-colors hover:text-white"
                  >
                    Peta Spasial Desa
                  </Link>
                </li>
              </ul>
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
