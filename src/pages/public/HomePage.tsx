import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Building2,
  Calendar,
  Clock,
  FileText,
  Home,
  MapPin,
  MessageCircle,
  Newspaper,
  Phone,
  Store,
  Users,
} from 'lucide-react';
import { MapViewer, type MapMarkerItem } from '../../components/common/MapViewer';
import { CardSkeleton } from '../../components/common/Skeleton';
import { VillageLogo } from '../../components/common/VillageLogo';
import { usePageMeta } from '../../hooks/usePageMeta';
import {
  fetchAllInfoDesa,
  fetchPublicFasum,
  fetchPublicLayanan,
  fetchPublicUmkm,
  fetchPublishedBerita,
} from '../../lib/publicData';
import type {
  Berita,
  Fasum,
  InfoDemografi,
  InfoIdentitas,
  LayananSurat,
  Umkm,
} from '../../types/database';
import { formatNumber, formatTanggal } from '../../utils/formatters';
import { buildWhatsAppOrderUrl } from '../../utils/formatWhatsApp';

export function HomePage() {
  usePageMeta(
    'Beranda',
    'Portal resmi Pemerintah Desa Karangresik — profil desa, layanan surat, peta interaktif, berita, dan katalog UMKM lokal.'
  );
  const [loading, setLoading] = useState(true);
  const [identitas, setIdentitas] = useState<InfoIdentitas | null>(null);
  const [demografi, setDemografi] = useState<InfoDemografi | null>(null);
  const [umkmList, setUmkmList] = useState<Umkm[]>([]);
  const [beritaList, setBeritaList] = useState<Berita[]>([]);
  const [fasumList, setFasumList] = useState<Fasum[]>([]);
  const [layananList, setLayananList] = useState<LayananSurat[]>([]);

  useEffect(() => {
    let active = true;
    async function load() {
      const [info, umkm, berita, fasum, layanan] = await Promise.all([
        fetchAllInfoDesa(),
        fetchPublicUmkm(),
        fetchPublishedBerita(),
        fetchPublicFasum(),
        fetchPublicLayanan(),
      ]);
      if (!active) return;
      setIdentitas(info.identitas);
      setDemografi(info.demografi);
      setUmkmList(umkm);
      setBeritaList(berita);
      setFasumList(fasum);
      setLayananList(layanan);
      setLoading(false);
    }
    load();
    return () => {
      active = false;
    };
  }, []);

  const mapMarkers: MapMarkerItem[] = [
    ...fasumList.map((f) => ({
      id: f.id,
      title: f.nama,
      category: f.kategori,
      description: f.alamat,
      dusun: f.dusun,
      lat: f.lat,
      lng: f.lng,
      type: 'fasum' as const,
    })),
    ...umkmList
      .filter((u) => u.lat !== null && u.lng !== null)
      .map((u) => ({
        id: u.id,
        title: u.nama_usaha,
        category: u.kategori,
        description: u.kisaran_harga,
        dusun: u.dusun,
        lat: u.lat as number,
        lng: u.lng as number,
        type: 'umkm' as const,
        waUrl: buildWhatsAppOrderUrl(u.no_wa, u.nama_usaha),
      })),
  ];

  const stats = [
    {
      label: 'Total Penduduk',
      value: demografi ? `${formatNumber(demografi.total_penduduk)} Jiwa` : '—',
      icon: Users,
      accent: 'bg-emerald-50 text-emerald-700',
    },
    {
      label: 'Kepala Keluarga',
      value: demografi ? `${formatNumber(demografi.total_kk)} KK` : '—',
      icon: Home,
      accent: 'bg-sky-50 text-sky-700',
    },
    {
      label: 'UMKM Terdaftar',
      value: `${umkmList.length} Usaha`,
      icon: Store,
      accent: 'bg-amber-50 text-amber-700',
    },
    {
      label: 'Fasilitas Umum',
      value: `${fasumList.length} Titik`,
      icon: Building2,
      accent: 'bg-violet-50 text-violet-700',
    },
  ];

  return (
    <div>
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-br from-emerald-900 via-emerald-800 to-emerald-700 text-white">
        <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 sm:py-20 lg:px-8">
          <div className="flex flex-col items-start gap-8 md:flex-row md:items-center md:justify-between">
            <div className="max-w-2xl">
              <span className="inline-flex items-center rounded-full bg-amber-400/20 px-3.5 py-1 text-xs font-semibold text-amber-200 ring-1 ring-inset ring-amber-300/30">
                Portal Resmi {identitas?.nama_desa || 'Desa Karangresik'}
              </span>
              <h1 className="mt-4 text-3xl font-extrabold tracking-tight sm:text-4xl lg:text-5xl">
                Sistem Informasi Digital{' '}
                <span className="text-amber-300">Desa Karangresik</span>
              </h1>
              <p className="mt-4 text-base leading-relaxed text-emerald-100 sm:text-lg">
                Akses informasi profil desa, transparansi APBDes, panduan layanan
                surat administrasi, peta interaktif wilayah, dan katalog UMKM lokal
                dalam satu portal terpadu.
              </p>
              <div className="mt-7 flex flex-wrap gap-3">
                <Link
                  to="/layanan"
                  className="inline-flex items-center gap-2 rounded-xl bg-amber-500 px-5 py-3 text-sm font-bold text-slate-950 shadow-sm transition-colors hover:bg-amber-400"
                >
                  <FileText className="h-4 w-4" />
                  Panduan Layanan Surat
                </Link>
                <Link
                  to="/umkm"
                  className="inline-flex items-center gap-2 rounded-xl bg-white/15 px-5 py-3 text-sm font-semibold text-white ring-1 ring-inset ring-white/25 transition-colors hover:bg-white/25"
                >
                  <Store className="h-4 w-4" />
                  Jelajahi UMKM Lokal
                </Link>
              </div>
            </div>
            <div className="hidden shrink-0 md:flex md:flex-col md:items-center">
              <div className="rounded-3xl bg-white/10 p-6 backdrop-blur-sm ring-1 ring-white/20">
                <VillageLogo
                  logoUrl={identitas?.logo_url || undefined}
                  className="h-32 w-32 drop-shadow-lg"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Ringkasan Statistik Desa */}
      <section className="mx-auto -mt-8 max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4">
          {stats.map((stat) => {
            const Icon = stat.icon;
            return (
              <div
                key={stat.label}
                className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5"
              >
                <div className={`inline-flex rounded-xl p-2.5 ${stat.accent}`}>
                  <Icon className="h-5 w-5" />
                </div>
                <p className="mt-3 text-lg font-extrabold text-slate-900 sm:text-2xl">
                  {loading ? '...' : stat.value}
                </p>
                <p className="mt-0.5 text-xs font-medium text-slate-500">
                  {stat.label}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Pintasan Layanan Administrasi */}
      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="mb-6 flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-emerald-700">
              Pelayanan Publik
            </span>
            <h2 className="mt-1 text-2xl font-bold text-slate-900">
              Pintasan Layanan Administrasi
            </h2>
          </div>
          <Link
            to="/layanan"
            className="inline-flex items-center gap-1 text-sm font-semibold text-emerald-700 hover:text-emerald-800"
          >
            Lihat semua layanan
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {layananList.slice(0, 4).map((item) => (
            <Link
              key={item.id}
              to="/layanan"
              className="group flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition-all hover:-translate-y-0.5 hover:border-emerald-300 hover:shadow-md"
            >
              <div>
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700 group-hover:bg-emerald-700 group-hover:text-white transition-colors">
                  <FileText className="h-5 w-5" />
                </div>
                <h3 className="mt-3.5 text-base font-bold text-slate-900">
                  {item.nama_surat}
                </h3>
                <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-slate-600">
                  {item.deskripsi || 'Lihat syarat dokumen dan alur pengurusan di Kantor Desa.'}
                </p>
              </div>
              <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3 text-xs">
                <span className="inline-flex items-center gap-1 text-slate-500">
                  <Clock className="h-3.5 w-3.5" />
                  {item.estimasi_waktu}
                </span>
                <span className="font-semibold text-emerald-700">
                  {item.persyaratan.length} syarat &rarr;
                </span>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Sorotan UMKM Unggulan */}
      <section className="border-y border-slate-200 bg-white py-12">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-6 flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-amber-600">
                Ekonomi Lokal
              </span>
              <h2 className="mt-1 text-2xl font-bold text-slate-900">
                UMKM Unggulan Desa Karangresik
              </h2>
            </div>
            <Link
              to="/umkm"
              className="inline-flex items-center gap-1 text-sm font-semibold text-emerald-700 hover:text-emerald-800"
            >
              Jelajahi semua UMKM
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          {loading ? (
            <CardSkeleton count={3} />
          ) : (
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {umkmList.slice(0, 4).map((umkm) => (
                <div
                  key={umkm.id}
                  className="flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-slate-50/50 shadow-sm transition-shadow hover:shadow-md"
                >
                  <div className="relative h-40 w-full bg-gradient-to-br from-emerald-100 to-amber-50">
                    {umkm.foto_url ? (
                      <img
                        src={umkm.foto_url}
                        alt={umkm.nama_usaha}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <div className="flex h-full w-full flex-col items-center justify-center text-emerald-700/60">
                        <Store className="h-10 w-10" />
                        <span className="mt-1 text-xs font-medium">{umkm.kategori}</span>
                      </div>
                    )}
                    <span className="absolute left-3 top-3 rounded-full bg-white/95 px-2.5 py-0.5 text-xs font-semibold text-amber-700 shadow-sm">
                      {umkm.kategori}
                    </span>
                  </div>
                  <div className="flex flex-1 flex-col p-4">
                    <h3 className="font-bold text-slate-900 line-clamp-1">
                      {umkm.nama_usaha}
                    </h3>
                    {umkm.kisaran_harga && (
                      <p className="mt-1 text-xs font-semibold text-emerald-700">
                        {umkm.kisaran_harga}
                      </p>
                    )}
                    {umkm.dusun && (
                      <p className="mt-1 flex items-center gap-1 text-xs text-slate-500">
                        <MapPin className="h-3.5 w-3.5 shrink-0" />
                        {umkm.dusun}
                      </p>
                    )}
                    <p className="mt-2 line-clamp-2 flex-1 text-xs leading-relaxed text-slate-600">
                      {umkm.deskripsi}
                    </p>
                    <a
                      href={buildWhatsAppOrderUrl(umkm.no_wa, umkm.nama_usaha)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-4 inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-green-600 px-3 py-2 text-xs font-semibold text-white transition-colors hover:bg-green-700"
                    >
                      <MessageCircle className="h-4 w-4" />
                      Pesan via WhatsApp
                    </a>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Berita & Kegiatan Terbaru */}
      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="mb-6 flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-emerald-700">
              Kabar Desa
            </span>
            <h2 className="mt-1 text-2xl font-bold text-slate-900">
              Berita & Kegiatan Terbaru
            </h2>
          </div>
          <Link
            to="/berita"
            className="inline-flex items-center gap-1 text-sm font-semibold text-emerald-700 hover:text-emerald-800"
          >
            Semua berita
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        {loading ? (
          <CardSkeleton count={3} />
        ) : (
          <div className="grid gap-5 md:grid-cols-3">
            {beritaList.slice(0, 3).map((item) => (
              <Link
                key={item.id}
                to={`/berita/${item.slug}`}
                className="group flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition-all hover:-translate-y-0.5 hover:shadow-md"
              >
                <div className="relative h-44 w-full bg-gradient-to-br from-emerald-50 to-slate-100">
                  {item.gambar_url ? (
                    <img
                      src={item.gambar_url}
                      alt={item.judul}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center text-emerald-700/40">
                      <Newspaper className="h-12 w-12" />
                    </div>
                  )}
                  <span className="absolute left-3 top-3 rounded-full bg-emerald-700 px-2.5 py-0.5 text-xs font-semibold text-white">
                    {item.kategori}
                  </span>
                </div>
                <div className="flex flex-1 flex-col p-5">
                  <p className="flex items-center gap-1.5 text-xs text-slate-500">
                    <Calendar className="h-3.5 w-3.5" />
                    {formatTanggal(item.created_at)}
                  </p>
                  <h3 className="mt-2 line-clamp-2 text-base font-bold text-slate-900 group-hover:text-emerald-700 transition-colors">
                    {item.judul}
                  </h3>
                  <p className="mt-2 line-clamp-3 flex-1 text-sm leading-relaxed text-slate-600">
                    {item.konten}
                  </p>
                  <span className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-emerald-700">
                    Baca selengkapnya
                    <ArrowRight className="h-3.5 w-3.5" />
                  </span>
                </div>
              </Link>
            ))}
          </div>
        )}
      </section>

      {/* Cuplikan Peta Desa */}
      <section className="mx-auto max-w-7xl px-4 pb-10 sm:px-6 lg:px-8">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
          <div className="mb-4 flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
            <div>
              <h2 className="text-xl font-bold text-slate-900">
                Peta Wilayah & Lokasi Penting
              </h2>
              <p className="mt-0.5 text-sm text-slate-600">
                Titik fasilitas umum (hijau) dan UMKM lokal (oranye) di Desa Karangresik.
              </p>
            </div>
            <Link
              to="/peta"
              className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-700 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-emerald-800"
            >
              <MapPin className="h-4 w-4" />
              Buka Peta Penuh
            </Link>
          </div>
          <MapViewer markers={mapMarkers} heightClassName="h-[360px]" />
        </div>
      </section>

      {/* Banner Kontak Darurat & Agenda */}
      <section className="mx-auto max-w-7xl px-4 pb-16 sm:px-6 lg:px-8">
        <div className="grid gap-4 md:grid-cols-2">
          <div className="flex flex-col justify-between rounded-2xl border border-red-200 bg-red-50/70 p-6 sm:flex-row sm:items-center">
            <div>
              <span className="inline-block rounded-full bg-red-100 px-2.5 py-0.5 text-xs font-bold text-red-700">
                Layanan Cepat
              </span>
              <h2 className="mt-2 text-lg font-bold text-slate-900">
                Kontak Penting & Darurat Desa
              </h2>
              <p className="mt-1 text-xs text-slate-600">
                Nomor telepon & WA Kantor Desa, Bidan, Ambulans, Babinsa, dan Darurat 112.
              </p>
            </div>
            <Link
              to="/kontak"
              className="mt-4 inline-flex shrink-0 items-center gap-1.5 rounded-xl bg-red-600 px-4 py-2.5 text-xs font-semibold text-white hover:bg-red-700 sm:mt-0"
            >
              <Phone className="h-4 w-4" />
              Lihat Kontak
            </Link>
          </div>

          <div className="flex flex-col justify-between rounded-2xl border border-emerald-200 bg-emerald-50/70 p-6 sm:flex-row sm:items-center">
            <div>
              <span className="inline-block rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-bold text-emerald-800">
                Jadwal Desa
              </span>
              <h2 className="mt-2 text-lg font-bold text-slate-900">
                Agenda & Galeri Kegiatan
              </h2>
              <p className="mt-1 text-xs text-slate-600">
                Pantau jadwal Posyandu, Musdes, kerja bakti, serta dokumentasi foto desa.
              </p>
            </div>
            <div className="mt-4 flex shrink-0 gap-2 sm:mt-0">
              <Link
                to="/agenda"
                className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-700 px-4 py-2.5 text-xs font-semibold text-white hover:bg-emerald-800"
              >
                <Calendar className="h-4 w-4" />
                Agenda
              </Link>
              <Link
                to="/galeri"
                className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-300 bg-white px-4 py-2.5 text-xs font-semibold text-emerald-800 hover:bg-emerald-50"
              >
                Galeri
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
