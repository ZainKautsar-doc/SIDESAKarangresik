import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  ArrowUpRight,
  Calendar,
  Clock,
  FileText,
  ImageIcon,
  MapPin,
  MessageCircle,
  Newspaper,
  Phone,
  Store,
} from 'lucide-react';
import { MapViewer, type MapMarkerItem } from '../../components/common/MapViewer';
import { CardSkeleton } from '../../components/common/Skeleton';
import { VillageLogo } from '../../components/common/VillageLogo';
import { usePageMeta } from '../../hooks/usePageMeta';
import {
  fetchAllInfoDesa,
  fetchPublicAgenda,
  fetchPublicFasum,
  fetchPublicLayanan,
  fetchPublicUmkm,
  fetchPublishedBerita,
} from '../../lib/publicData';
import type {
  Agenda,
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
  const [agendaList, setAgendaList] = useState<Agenda[]>([]);

  useEffect(() => {
    let active = true;
    async function load() {
      const [info, umkm, berita, fasum, layanan, agenda] = await Promise.all([
        fetchAllInfoDesa(),
        fetchPublicUmkm(),
        fetchPublishedBerita(),
        fetchPublicFasum(),
        fetchPublicLayanan(),
        fetchPublicAgenda(),
      ]);
      if (!active) return;
      setIdentitas(info.identitas);
      setDemografi(info.demografi);
      setUmkmList(umkm);
      setBeritaList(berita);
      setFasumList(fasum);
      setLayananList(layanan);
      setAgendaList(agenda);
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

  const featuredNews = beritaList[0];
  const secondaryNews = beritaList.slice(1, 3);

  return (
    <div>
      {/* Split Editorial Hero */}
      <section className="relative border-b border-paper-line bg-paper bg-contour">
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8 lg:py-20">
          <div className="grid items-center gap-10 lg:grid-cols-12 lg:gap-12">
            {/* Left Editorial Copy */}
            <div className="lg:col-span-7">
              <div className="inline-flex items-center gap-2.5 text-xs font-semibold uppercase tracking-[0.16em] text-forest-700">
                <span className="h-px w-8 bg-ochre-600" />
                <span>
                  Pemerintah {identitas?.nama_desa || 'Desa Karangresik'}
                </span>
              </div>

              <h1 className="mt-4 font-serif text-4xl font-semibold leading-[1.12] text-ink sm:text-5xl lg:text-[3.4rem]">
                Pusat Informasi &amp; Layanan Digital{' '}
                <span className="italic text-forest-700">Desa Karangresik</span>
              </h1>

              <p className="mt-5 max-w-xl text-base leading-relaxed text-ink-muted sm:text-lg">
                Akses panduan administrasi surat, transparansi APBDes, peta
                interaktif fasilitas umum, agenda warga, serta katalog UMKM lokal
                secara cepat dan terbuka.
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-3">
                <Link
                  to="/layanan"
                  className="inline-flex items-center gap-2 rounded-xl bg-forest-700 px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-forest-800"
                >
                  <FileText className="h-4 w-4" />
                  Panduan Layanan Surat
                </Link>
                <Link
                  to="/umkm"
                  className="inline-flex items-center gap-2 rounded-xl border border-paper-line bg-white px-5 py-3 text-sm font-semibold text-ink transition-colors hover:border-forest-200 hover:bg-forest-50 hover:text-forest-800"
                >
                  <Store className="h-4 w-4 text-ochre-600" />
                  Direktori UMKM
                </Link>
                <Link
                  to="/profil"
                  className="inline-flex items-center gap-1 px-2 py-2 text-sm font-semibold text-forest-700 transition-colors hover:text-forest-900"
                >
                  Profil &amp; APBDes
                  <ArrowUpRight className="h-4 w-4" />
                </Link>
              </div>
            </div>

            {/* Right Editorial Civic Card */}
            <div className="lg:col-span-5">
              <div className="overflow-hidden rounded-2xl border border-paper-line bg-white shadow-sm">
                <div className="flex items-center gap-4 border-b border-paper-line bg-forest-900 px-6 py-5 text-white">
                  <VillageLogo
                    logoUrl={identitas?.logo_url || undefined}
                    className="h-14 w-14 shrink-0"
                  />
                  <div className="min-w-0">
                    <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-ochre-100">
                      Data Ringkas Wilayah
                    </p>
                    <p className="truncate font-serif text-xl font-semibold text-white">
                      {identitas?.nama_desa || 'Desa Karangresik'}
                    </p>
                    <p className="truncate text-xs text-forest-200/80">
                      {identitas?.kecamatan || 'Kecamatan'},{' '}
                      {identitas?.kabupaten || 'Kabupaten'}
                    </p>
                  </div>
                </div>

                {/* 2x2 Tabular KPI Grid */}
                <div className="grid grid-cols-2 divide-x divide-y divide-paper-line">
                  <div className="p-5">
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-ink-subtle">
                      Penduduk
                    </p>
                    <p className="mt-1.5 font-mono text-2xl font-semibold text-ink">
                      {loading || !demografi
                        ? '—'
                        : formatNumber(demografi.total_penduduk)}
                    </p>
                    <p className="mt-0.5 text-xs text-ink-muted">Jiwa terdaftar</p>
                  </div>
                  <div className="p-5">
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-ink-subtle">
                      Kepala Keluarga
                    </p>
                    <p className="mt-1.5 font-mono text-2xl font-semibold text-ink">
                      {loading || !demografi
                        ? '—'
                        : formatNumber(demografi.total_kk)}
                    </p>
                    <p className="mt-0.5 text-xs text-ink-muted">
                      Tahun {demografi?.tahun || '2026'}
                    </p>
                  </div>
                  <div className="p-5">
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-ink-subtle">
                      UMKM Lokal
                    </p>
                    <p className="mt-1.5 font-mono text-2xl font-semibold text-forest-700">
                      {loading ? '—' : umkmList.length}
                    </p>
                    <p className="mt-0.5 text-xs text-ink-muted">Usaha warga</p>
                  </div>
                  <div className="p-5">
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-ink-subtle">
                      Fasilitas Umum
                    </p>
                    <p className="mt-1.5 font-mono text-2xl font-semibold text-ochre-700">
                      {loading ? '—' : fasumList.length}
                    </p>
                    <p className="mt-0.5 text-xs text-ink-muted">Titik di peta</p>
                  </div>
                </div>

                <div className="flex items-center justify-between gap-2 border-t border-paper-line bg-paper/60 px-6 py-3.5 text-xs text-ink-muted">
                  <span className="inline-flex items-center gap-1.5 truncate">
                    <Clock className="h-3.5 w-3.5 shrink-0 text-forest-700" />
                    {identitas?.jam_kerja || 'Senin - Jumat, 08.00 - 15.00 WIB'}
                  </span>
                  <Link
                    to="/kontak"
                    className="shrink-0 font-semibold text-forest-700 hover:underline"
                  >
                    Kontak &rarr;
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Panduan Layanan Administrasi — Numbered Editorial Index */}
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="mb-8 flex flex-col justify-between gap-3 border-b border-paper-line pb-5 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.15em] text-ochre-700">
              Pelayanan Publik
            </p>
            <h2 className="mt-1.5 font-serif text-3xl font-semibold text-ink">
              Panduan Layanan Administrasi
            </h2>
          </div>
          <Link
            to="/layanan"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-forest-700 hover:text-forest-900"
          >
            Semua jenis surat
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {layananList.slice(0, 4).map((item, idx) => (
            <Link
              key={item.id}
              to="/layanan"
              className="group flex flex-col justify-between rounded-2xl border border-paper-line bg-white p-5 transition-colors hover:border-forest-200 hover:bg-forest-50/40"
            >
              <div>
                <div className="flex items-center justify-between">
                  <span className="font-mono text-xs font-semibold text-ochre-700">
                    {String(idx + 1).padStart(2, '0')}
                  </span>
                  <span className="text-[11px] font-medium text-ink-subtle">
                    {item.estimasi_waktu}
                  </span>
                </div>
                <h3 className="mt-3 font-serif text-lg font-semibold leading-snug text-ink group-hover:text-forest-800">
                  {item.nama_surat}
                </h3>
                <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-ink-muted">
                  {item.deskripsi ||
                    'Lihat daftar berkas persyaratan dan alur pengurusan di Kantor Desa.'}
                </p>
              </div>
              <div className="mt-5 flex items-center justify-between border-t border-paper-line pt-3 text-xs font-semibold text-forest-700">
                <span>{item.persyaratan.length} syarat berkas</span>
                <ArrowUpRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Berita & Kegiatan — Editorial Featured + Stacked */}
      <section className="border-y border-paper-line bg-white py-14">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-8 flex flex-col justify-between gap-3 border-b border-paper-line pb-5 sm:flex-row sm:items-end">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.15em] text-forest-700">
                Warta Desa
              </p>
              <h2 className="mt-1.5 font-serif text-3xl font-semibold text-ink">
                Berita &amp; Kegiatan Terbaru
              </h2>
            </div>
            <Link
              to="/berita"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-forest-700 hover:text-forest-900"
            >
              Arsip berita lengkap
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          {loading ? (
            <CardSkeleton count={3} />
          ) : featuredNews ? (
            <div className="grid gap-6 lg:grid-cols-12">
              {/* Featured Article */}
              <Link
                to={`/berita/${featuredNews.slug}`}
                className="group flex flex-col overflow-hidden rounded-2xl border border-paper-line bg-paper/40 transition-colors hover:border-forest-200 lg:col-span-7"
              >
                <div className="relative h-60 w-full bg-forest-50 sm:h-72">
                  {featuredNews.gambar_url ? (
                    <img
                      src={featuredNews.gambar_url}
                      alt={featuredNews.judul}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <div className="flex h-full w-full flex-col items-center justify-center bg-contour p-6 text-center">
                      <Newspaper className="h-10 w-10 text-forest-700/40" />
                      <span className="mt-2 font-serif text-sm italic text-forest-800/70">
                        Publikasi Resmi Desa Karangresik
                      </span>
                    </div>
                  )}
                  <span className="absolute left-4 top-4 rounded-md bg-forest-900 px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wider text-white">
                    {featuredNews.kategori}
                  </span>
                </div>
                <div className="flex flex-1 flex-col p-6">
                  <p className="font-mono text-xs text-ink-subtle">
                    {formatTanggal(featuredNews.created_at)}
                  </p>
                  <h3 className="mt-2 font-serif text-2xl font-semibold leading-snug text-ink group-hover:text-forest-800">
                    {featuredNews.judul}
                  </h3>
                  <p className="mt-3 line-clamp-3 flex-1 text-sm leading-relaxed text-ink-muted">
                    {featuredNews.konten}
                  </p>
                  <span className="mt-5 inline-flex items-center gap-1.5 text-xs font-semibold text-forest-700">
                    Baca artikel lengkap
                    <ArrowRight className="h-3.5 w-3.5" />
                  </span>
                </div>
              </Link>

              {/* Secondary Articles + Upcoming Agenda */}
              <div className="flex flex-col gap-5 lg:col-span-5">
                {secondaryNews.map((item) => (
                  <Link
                    key={item.id}
                    to={`/berita/${item.slug}`}
                    className="group rounded-2xl border border-paper-line bg-white p-5 transition-colors hover:border-forest-200 hover:bg-paper/40"
                  >
                    <div className="flex items-center gap-2 text-xs">
                      <span className="font-semibold text-ochre-700">
                        {item.kategori}
                      </span>
                      <span className="text-paper-line">•</span>
                      <span className="font-mono text-ink-subtle">
                        {formatTanggal(item.created_at)}
                      </span>
                    </div>
                    <h3 className="mt-2 font-serif text-lg font-semibold leading-snug text-ink group-hover:text-forest-800">
                      {item.judul}
                    </h3>
                    <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-ink-muted">
                      {item.konten}
                    </p>
                  </Link>
                ))}

                {/* Mini Agenda Box */}
                {agendaList.length > 0 && (
                  <div className="mt-auto rounded-2xl border border-forest-200 bg-forest-50/70 p-5">
                    <div className="flex items-center justify-between">
                      <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-forest-800">
                        <Calendar className="h-3.5 w-3.5" />
                        Agenda Terdekat
                      </span>
                      <Link
                        to="/agenda"
                        className="text-xs font-semibold text-forest-700 hover:underline"
                      >
                        Semua jadwal &rarr;
                      </Link>
                    </div>
                    <p className="mt-2.5 font-serif text-base font-semibold text-ink">
                      {agendaList[0].judul}
                    </p>
                    <p className="mt-1 font-mono text-xs text-ink-muted">
                      {formatTanggal(agendaList[0].tanggal)}
                      {agendaList[0].waktu ? ` • ${agendaList[0].waktu}` : ''}
                    </p>
                  </div>
                )}
              </div>
            </div>
          ) : null}
        </div>
      </section>

      {/* Sorotan UMKM Unggulan */}
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="mb-8 flex flex-col justify-between gap-3 border-b border-paper-line pb-5 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.15em] text-ochre-700">
              Ekonomi Kerakyatan
            </p>
            <h2 className="mt-1.5 font-serif text-3xl font-semibold text-ink">
              UMKM Unggulan Warga
            </h2>
          </div>
          <Link
            to="/umkm"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-forest-700 hover:text-forest-900"
          >
            Jelajahi direktori UMKM
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        {loading ? (
          <CardSkeleton count={4} />
        ) : (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {umkmList.slice(0, 4).map((umkm) => (
              <div
                key={umkm.id}
                className="flex flex-col overflow-hidden rounded-2xl border border-paper-line bg-white transition-colors hover:border-forest-200"
              >
                <div className="relative h-40 w-full bg-paper-warm">
                  {umkm.foto_url ? (
                    <img
                      src={umkm.foto_url}
                      alt={umkm.nama_usaha}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <div className="flex h-full w-full flex-col items-center justify-center bg-contour p-4 text-center">
                      <Store className="h-7 w-7 text-forest-700/45" />
                      <span className="mt-1.5 font-serif text-xs italic text-ink-muted">
                        {umkm.kategori} Lokal
                      </span>
                    </div>
                  )}
                  <span className="absolute left-3 top-3 rounded-md bg-white/95 px-2.5 py-0.5 text-[11px] font-semibold text-ochre-700 ring-1 ring-paper-line">
                    {umkm.kategori}
                  </span>
                </div>
                <div className="flex flex-1 flex-col p-4">
                  <h3 className="line-clamp-1 font-serif text-lg font-semibold text-ink">
                    {umkm.nama_usaha}
                  </h3>
                  {umkm.kisaran_harga && (
                    <p className="mt-1 font-mono text-xs font-semibold text-forest-700">
                      {umkm.kisaran_harga}
                    </p>
                  )}
                  {umkm.dusun && (
                    <p className="mt-1 flex items-center gap-1 text-xs text-ink-subtle">
                      <MapPin className="h-3 w-3 shrink-0" />
                      {umkm.dusun}
                    </p>
                  )}
                  <p className="mt-2.5 line-clamp-2 flex-1 text-xs leading-relaxed text-ink-muted">
                    {umkm.deskripsi}
                  </p>
                  <a
                    href={buildWhatsAppOrderUrl(umkm.no_wa, umkm.nama_usaha)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-4 inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-green-700 px-3 py-2 text-xs font-semibold text-white transition-colors hover:bg-green-800"
                  >
                    <MessageCircle className="h-3.5 w-3.5" />
                    Pesan via WhatsApp
                  </a>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Cuplikan Peta + Strip Akses Cepat */}
      <section className="mx-auto max-w-7xl px-4 pb-16 sm:px-6 lg:px-8">
        <div className="rounded-2xl border border-paper-line bg-white p-5 sm:p-7">
          <div className="mb-5 flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.15em] text-forest-700">
                Spasial &amp; Lokasi
              </p>
              <h2 className="mt-1 font-serif text-2xl font-semibold text-ink">
                Peta Wilayah Desa Karangresik
              </h2>
              <p className="mt-1 text-xs text-ink-muted">
                Pin hijau menandai Fasilitas Umum, pin kuning menandai lokasi UMKM warga.
              </p>
            </div>
            <Link
              to="/peta"
              className="inline-flex items-center gap-1.5 rounded-xl bg-forest-700 px-4 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-forest-800"
            >
              <MapPin className="h-4 w-4" />
              Buka Peta Penuh
            </Link>
          </div>
          <MapViewer markers={mapMarkers} heightClassName="h-[360px]" />
        </div>

        {/* Bottom Civic Shortcuts */}
        <div className="mt-6 grid gap-4 md:grid-cols-2">
          <div className="flex flex-col justify-between gap-4 rounded-2xl border border-red-200/80 bg-white p-6 sm:flex-row sm:items-center">
            <div>
              <span className="text-[11px] font-bold uppercase tracking-[0.14em] text-red-700">
                Tanggap Cepat
              </span>
              <h3 className="mt-1 font-serif text-xl font-semibold text-ink">
                Kontak Penting &amp; Darurat
              </h3>
              <p className="mt-1 text-xs text-ink-muted">
                Kantor Desa, Bidan, Ambulans Siaga, Babinsa, Bhabinkamtibmas, dan 112.
              </p>
            </div>
            <Link
              to="/kontak"
              className="inline-flex shrink-0 items-center gap-1.5 rounded-xl bg-red-700 px-4 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-red-800"
            >
              <Phone className="h-3.5 w-3.5" />
              Buka Kontak
            </Link>
          </div>

          <div className="flex flex-col justify-between gap-4 rounded-2xl border border-paper-line bg-white p-6 sm:flex-row sm:items-center">
            <div>
              <span className="text-[11px] font-bold uppercase tracking-[0.14em] text-forest-700">
                Dokumentasi &amp; Jadwal
              </span>
              <h3 className="mt-1 font-serif text-xl font-semibold text-ink">
                Agenda &amp; Galeri Desa
              </h3>
              <p className="mt-1 text-xs text-ink-muted">
                Lihat jadwal kegiatan warga mendatang serta arsip foto dokumentasi desa.
              </p>
            </div>
            <div className="flex shrink-0 gap-2">
              <Link
                to="/agenda"
                className="inline-flex items-center gap-1.5 rounded-xl bg-forest-700 px-4 py-2.5 text-xs font-semibold text-white hover:bg-forest-800"
              >
                <Calendar className="h-3.5 w-3.5" />
                Agenda
              </Link>
              <Link
                to="/galeri"
                className="inline-flex items-center gap-1.5 rounded-xl border border-paper-line bg-paper px-4 py-2.5 text-xs font-semibold text-ink hover:bg-paper-warm"
              >
                <ImageIcon className="h-3.5 w-3.5 text-forest-700" />
                Galeri
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
