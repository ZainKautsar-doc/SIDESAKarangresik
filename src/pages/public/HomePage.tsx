import { Link } from 'react-router-dom';
import { ArrowRight, FileText, MapPin, Newspaper, Store } from 'lucide-react';
import { VillageLogo } from '../../components/common/VillageLogo';

const quickLinks = [
  {
    title: 'Direktori UMKM',
    description: 'Jelajahi produk & jasa warga Desa Karangresik terhubung langsung ke WhatsApp.',
    to: '/umkm',
    icon: Store,
    badge: 'Ekonomi Lokal',
  },
  {
    title: 'Peta Interaktif',
    description: 'Temukan lokasi fasilitas umum dan titik UMKM dengan navigasi Google Maps.',
    to: '/peta',
    icon: MapPin,
    badge: 'Wilayah',
  },
  {
    title: 'Layanan Administrasi',
    description: 'Panduan lengkap syarat dokumen, alur, dan estimasi waktu pengurusan surat.',
    to: '/layanan',
    icon: FileText,
    badge: 'Pelayanan',
  },
  {
    title: 'Berita & Kegiatan',
    description: 'Informasi terbaru mengenai agenda, kegiatan, dan transparansi desa.',
    to: '/berita',
    icon: Newspaper,
    badge: 'Publikasi',
  },
];

export function HomePage() {
  return (
    <div>
      {/* Hero Section */}
      <section className="bg-gradient-to-br from-emerald-800 via-emerald-700 to-emerald-900 text-white">
        <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 sm:py-20 lg:px-8">
          <div className="flex flex-col items-start gap-6 md:flex-row md:items-center md:justify-between">
            <div className="max-w-2xl">
              <span className="inline-flex items-center rounded-full bg-amber-500/20 px-3 py-1 text-xs font-semibold text-amber-200 ring-1 ring-inset ring-amber-400/30">
                Portal Resmi Pemerintah Desa Karangresik
              </span>
              <h1 className="mt-4 text-3xl font-extrabold tracking-tight sm:text-4xl lg:text-5xl">
                Selamat Datang di SIDESA KARANGRESIK
              </h1>
              <p className="mt-4 text-base leading-relaxed text-emerald-100 sm:text-lg">
                Pusat informasi digital desa untuk akses profil wilayah, transparansi
                publikasi, panduan layanan administrasi, peta interaktif, dan katalog
                UMKM lokal.
              </p>
              <div className="mt-7 flex flex-wrap gap-3">
                <Link
                  to="/layanan"
                  className="inline-flex items-center gap-2 rounded-xl bg-amber-500 px-5 py-3 text-sm font-semibold text-slate-950 shadow-sm transition-colors hover:bg-amber-400"
                >
                  Panduan Layanan Surat
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  to="/umkm"
                  className="inline-flex items-center gap-2 rounded-xl bg-white/10 px-5 py-3 text-sm font-semibold text-white ring-1 ring-inset ring-white/25 transition-colors hover:bg-white/20"
                >
                  Jelajahi UMKM Desa
                </Link>
              </div>
            </div>
            <div className="hidden md:block">
              <VillageLogo className="h-32 w-32 drop-shadow-lg" />
            </div>
          </div>
        </div>
      </section>

      {/* Pintasan Fitur Utama */}
      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="mb-8">
          <h2 className="text-xl font-bold text-slate-900 sm:text-2xl">
            Layanan & Informasi Utama
          </h2>
          <p className="mt-1 text-sm text-slate-600">
            Akses cepat seluruh modul informasi digital Desa Karangresik.
          </p>
        </div>

        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {quickLinks.map((item) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.to}
                to={item.to}
                className="group flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition-all hover:-translate-y-0.5 hover:border-emerald-300 hover:shadow-md"
              >
                <div>
                  <div className="flex items-center justify-between">
                    <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700 transition-colors group-hover:bg-emerald-700 group-hover:text-white">
                      <Icon className="h-5 w-5" />
                    </div>
                    <span className="rounded-full bg-amber-50 px-2.5 py-0.5 text-xs font-medium text-amber-700">
                      {item.badge}
                    </span>
                  </div>
                  <h3 className="mt-4 text-base font-bold text-slate-900">
                    {item.title}
                  </h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
                    {item.description}
                  </p>
                </div>
                <span className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 group-hover:gap-2 transition-all">
                  Buka halaman
                  <ArrowRight className="h-3.5 w-3.5" />
                </span>
              </Link>
            );
          })}
        </div>
      </section>
    </div>
  );
}
