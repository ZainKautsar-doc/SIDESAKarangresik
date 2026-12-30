import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowDown,
  ArrowRight,
  Building2,
  Calendar,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  ClipboardCheck,
  Clock,
  FileCheck2,
  FileText,
  ImageIcon,
  MapPin,
  MessageCircle,
  Newspaper,
  Phone,
  Search,
  Smartphone,
  Store,
  UserCircle2,
  Users,
  Wallet,
} from 'lucide-react';
import { MapViewer, type MapMarkerItem } from '../../components/common/MapViewer';
import { Reveal } from '../../components/common/Reveal';
import { CardSkeleton } from '../../components/common/Skeleton';
import { VillageLogo } from '../../components/common/VillageLogo';
import { usePageMeta } from '../../hooks/usePageMeta';
import {
  fetchAllInfoDesa,
  fetchPublicAgenda,
  fetchPublicFasum,
  fetchPublicLayanan,
  fetchPublicPerangkat,
  fetchPublicUmkm,
  fetchPublishedBerita,
} from '../../lib/publicData';
import type {
  Agenda,
  Berita,
  Fasum,
  InfoApbdes,
  InfoDemografi,
  InfoIdentitas,
  LayananSurat,
  PerangkatDesa,
  Umkm,
} from '../../types/database';
import { formatNumber, formatRupiah, formatTanggal } from '../../utils/formatters';
import { buildWhatsAppOrderUrl } from '../../utils/formatWhatsApp';

interface SearchResultItem {
  type: 'Layanan' | 'UMKM' | 'Berita' | 'Agenda' | 'Peta';
  title: string;
  subtitle: string;
  to: string;
}

function CircularRing({
  percent,
  strokeColor,
}: {
  percent: number;
  strokeColor: string;
}) {
  const clamped = Math.max(0, Math.min(100, Math.round(percent)));
  const radius = 26;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (clamped / 100) * circumference;

  return (
    <div className="relative flex h-16 w-16 shrink-0 items-center justify-center">
      <svg className="h-16 w-16 -rotate-90" viewBox="0 0 64 64">
        <circle
          cx="32"
          cy="32"
          r={radius}
          fill="none"
          stroke="#EFECE4"
          strokeWidth="5"
        />
        <circle
          cx="32"
          cy="32"
          r={radius}
          fill="none"
          stroke={strokeColor}
          strokeWidth="5"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
        />
      </svg>
      <span className="absolute font-mono text-xs font-bold text-ink">
        {clamped}%
      </span>
    </div>
  );
}

const FLOW_STEPS = [
  {
    num: '01',
    title: 'Pilih Jenis Surat',
    desc: 'Cari jenis surat yang dibutuhkan di halaman Panduan Layanan SIDESA.',
    icon: FileText,
  },
  {
    num: '02',
    title: 'Siapkan Persyaratan',
    desc: 'Lengkapi berkas seperti fotokopi KTP, KK, dan pengantar RT/RW dari rumah.',
    icon: ClipboardCheck,
  },
  {
    num: '03',
    title: 'Serahkan ke Loket Desa',
    desc: 'Datang ke Kantor Desa pada jam pelayanan untuk verifikasi oleh petugas.',
    icon: Building2,
  },
  {
    num: '04',
    title: 'Surat Selesai & Sah',
    desc: 'Dokumen ditandatangani Kepala Desa dan siap diambil sesuai estimasi waktu.',
    icon: FileCheck2,
  },
];

const QUICK_SEARCH_CHIPS = [
  { label: 'Surat Usaha (SKU)', query: 'usaha' },
  { label: 'UMKM Kuliner', query: 'kuliner' },
  { label: 'Posyandu', query: 'posyandu' },
  { label: 'Kantor Desa', query: 'kantor' },
];

function getOfficeStatus(): {
  isOpen: boolean;
  label: string;
  note: string;
} {
  try {
    const now = new Date();
    const parts = new Intl.DateTimeFormat('en-US', {
      timeZone: 'Asia/Jakarta',
      weekday: 'short',
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
    }).formatToParts(now);

    const weekday = parts.find((p) => p.type === 'weekday')?.value ?? 'Mon';
    const hour = Number(parts.find((p) => p.type === 'hour')?.value ?? '0');
    const minute = Number(parts.find((p) => p.type === 'minute')?.value ?? '0');
    const totalMinutes = hour * 60 + minute;

    const isWeekday = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'].includes(weekday);
    const isWorkingHours = totalMinutes >= 8 * 60 && totalMinutes < 15 * 60;

    if (isWeekday && isWorkingHours) {
      return {
        isOpen: true,
        label: 'Loket Buka',
        note: 'Melayani hingga pukul 15.00 WIB',
      };
    }

    return {
      isOpen: false,
      label: 'Loket Tutup',
      note: 'Buka hari kerja (Sen–Jum) pukul 08.00 WIB',
    };
  } catch {
    return {
      isOpen: true,
      label: 'Pelayanan Desa',
      note: 'Senin – Jumat, 08.00 – 15.00 WIB',
    };
  }
}

export function HomePage() {
  usePageMeta(
    'Beranda',
    'Portal resmi Pemerintah Desa Karangresik — profil desa, layanan surat, peta interaktif, berita, dan katalog UMKM lokal.'
  );

  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchFocused, setSearchFocused] = useState(false);
  const [heroIdx, setHeroIdx] = useState(0);
  const [loadedHeroes, setLoadedHeroes] = useState<Record<string, boolean>>({});
  const [cachedHeroUrls, setCachedHeroUrls] = useState<string[]>(() => {
    try {
      const raw = sessionStorage.getItem('sidesa_hero_urls_cache');
      const parsed = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) ? parsed.filter(Boolean) : [];
    } catch {
      return [];
    }
  });
  const touchStartXRef = useRef<number | null>(null);

  const [identitas, setIdentitas] = useState<InfoIdentitas | null>(null);
  const [demografi, setDemografi] = useState<InfoDemografi | null>(null);
  const [apbdes, setApbdes] = useState<InfoApbdes | null>(null);
  const [umkmList, setUmkmList] = useState<Umkm[]>([]);
  const [beritaList, setBeritaList] = useState<Berita[]>([]);
  const [fasumList, setFasumList] = useState<Fasum[]>([]);
  const [layananList, setLayananList] = useState<LayananSurat[]>([]);
  const [perangkatList, setPerangkatList] = useState<PerangkatDesa[]>([]);
  const [agendaList, setAgendaList] = useState<Agenda[]>([]);

  useEffect(() => {
    let active = true;
    async function load() {
      const [info, umkm, berita, fasum, layanan, perangkat, agenda] =
        await Promise.all([
          fetchAllInfoDesa(),
          fetchPublicUmkm(),
          fetchPublishedBerita(),
          fetchPublicFasum(),
          fetchPublicLayanan(),
          fetchPublicPerangkat(),
          fetchPublicAgenda(),
        ]);
      if (!active) return;
      setIdentitas(info.identitas);
      const nextHeroUrls = Array.isArray(info.identitas.hero_urls)
        ? info.identitas.hero_urls.filter(Boolean)
        : [];
      setCachedHeroUrls(nextHeroUrls);
      try {
        sessionStorage.setItem(
          'sidesa_hero_urls_cache',
          JSON.stringify(nextHeroUrls)
        );
      } catch {
        // Abaikan jika sessionStorage tidak tersedia
      }
      setDemografi(info.demografi);
      setApbdes(info.apbdes);
      setUmkmList(umkm);
      setBeritaList(berita);
      setFasumList(fasum);
      setLayananList(layanan);
      setPerangkatList(perangkat);
      setAgendaList(agenda);
      setLoading(false);
    }
    load();
    return () => {
      active = false;
    };
  }, []);

  // Global cross-module search results
  const searchResults = useMemo<SearchResultItem[]>(() => {
    const q = searchQuery.trim().toLowerCase();
    if (q.length < 2) return [];

    const results: SearchResultItem[] = [];

    layananList
      .filter(
        (l) =>
          l.nama_surat.toLowerCase().includes(q) ||
          (l.deskripsi?.toLowerCase().includes(q) ?? false)
      )
      .slice(0, 3)
      .forEach((l) =>
        results.push({
          type: 'Layanan',
          title: l.nama_surat,
          subtitle: `Estimasi ${l.estimasi_waktu} • ${l.persyaratan.length} syarat`,
          to: '/layanan',
        })
      );

    umkmList
      .filter(
        (u) =>
          u.nama_usaha.toLowerCase().includes(q) ||
          u.kategori.toLowerCase().includes(q) ||
          (u.daftar_produk?.toLowerCase().includes(q) ?? false)
      )
      .slice(0, 3)
      .forEach((u) =>
        results.push({
          type: 'UMKM',
          title: u.nama_usaha,
          subtitle: `${u.kategori} • ${u.dusun || 'Desa Karangresik'}`,
          to: '/umkm',
        })
      );

    beritaList
      .filter(
        (b) =>
          b.judul.toLowerCase().includes(q) ||
          b.kategori.toLowerCase().includes(q)
      )
      .slice(0, 3)
      .forEach((b) =>
        results.push({
          type: 'Berita',
          title: b.judul,
          subtitle: `${b.kategori} • ${formatTanggal(b.created_at)}`,
          to: `/berita/${b.slug}`,
        })
      );

    agendaList
      .filter(
        (a) =>
          a.judul.toLowerCase().includes(q) ||
          a.kategori.toLowerCase().includes(q)
      )
      .slice(0, 2)
      .forEach((a) =>
        results.push({
          type: 'Agenda',
          title: a.judul,
          subtitle: `${formatTanggal(a.tanggal)} • ${a.lokasi || 'Desa Karangresik'}`,
          to: '/agenda',
        })
      );

    fasumList
      .filter(
        (f) =>
          f.nama.toLowerCase().includes(q) ||
          f.kategori.toLowerCase().includes(q)
      )
      .slice(0, 2)
      .forEach((f) =>
        results.push({
          type: 'Peta',
          title: f.nama,
          subtitle: `${f.kategori} • ${f.dusun || 'Desa Karangresik'}`,
          to: `/peta?lat=${f.lat}&lng=${f.lng}`,
        })
      );

    return results.slice(0, 7);
  }, [searchQuery, layananList, umkmList, beritaList, agendaList, fasumList]);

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

  const officeStatus = useMemo(() => getOfficeStatus(), []);
  const featuredNews = beritaList[0] ?? null;
  const sideNews = beritaList.slice(1, 3);
  const bottomNews = beritaList.slice(3, 6);

  const heroImages = useMemo(() => {
    if (identitas) {
      return Array.isArray(identitas.hero_urls)
        ? identitas.hero_urls.filter(Boolean)
        : [];
    }
    return cachedHeroUrls;
  }, [identitas, cachedHeroUrls]);

  useEffect(() => {
    setHeroIdx(0);
  }, [heroImages.length]);

  useEffect(() => {
    if (heroImages.length <= 1) return;
    const timer = window.setInterval(() => {
      setHeroIdx((prev) => (prev + 1) % heroImages.length);
    }, 12000);
    return () => window.clearInterval(timer);
  }, [heroImages.length]);

  // Hitung proporsi APBDes untuk ring visual
  const pendapatan = apbdes?.pendapatan ?? 0;
  const belanja = apbdes?.belanja ?? 0;
  const pembiayaan = apbdes?.pembiayaan ?? Math.max(pendapatan - belanja, 0);
  const belanjaPct = pendapatan > 0 ? Math.min(100, (belanja / pendapatan) * 100) : 0;
  const pembiayaanPct =
    pendapatan > 0 ? Math.min(100, (Math.abs(pembiayaan) / pendapatan) * 100) : 0;

  const quickAccessItems = [
    {
      label: 'Layanan Surat',
      sub: 'Syarat & Alur',
      to: '/layanan',
      icon: FileText,
    },
    {
      label: `APBDes ${(apbdes?.tahun || '2026').slice(0, 4)}`,
      sub: 'Transparansi Dana',
      to: '/profil#apbdes',
      icon: Wallet,
    },
    {
      label: 'Data Penduduk',
      sub: 'Statistik Demografi',
      to: '/profil#demografi',
      icon: Users,
    },
    {
      label: 'Direktori UMKM',
      sub: 'Produk Warga',
      to: '/umkm',
      icon: Store,
    },
    {
      label: 'Peta Desa',
      sub: 'Fasum & UMKM',
      to: '/peta',
      icon: MapPin,
    },
    {
      label: 'Kontak Darurat',
      sub: 'Layanan Siaga',
      to: '/kontak',
      icon: Phone,
    },
  ];

  function handleHeroTouchStart(e: React.TouchEvent<HTMLElement>) {
    if (heroImages.length <= 1) return;
    touchStartXRef.current = e.touches[0].clientX;
  }

  function handleHeroTouchEnd(e: React.TouchEvent<HTMLElement>) {
    if (heroImages.length <= 1 || touchStartXRef.current === null) return;
    const deltaX = e.changedTouches[0].clientX - touchStartXRef.current;
    touchStartXRef.current = null;
    if (Math.abs(deltaX) < 45) return;
    if (deltaX < 0) {
      setHeroIdx((prev) => (prev + 1) % heroImages.length);
    } else {
      setHeroIdx((prev) => (prev - 1 + heroImages.length) % heroImages.length);
    }
  }

  return (
    <div>
      {/* ================================================================
          SEKSI 1: FULL-BLEED ATMOSPHERIC HERO + SPOTLIGHT KEPALA DESA
      ================================================================ */}
      <section
        onTouchStart={handleHeroTouchStart}
        onTouchEnd={handleHeroTouchEnd}
        className="relative flex min-h-[85svh] items-center overflow-hidden bg-forest-900 pb-20 pt-24 text-white sm:pb-20 sm:pt-28 lg:min-h-[100svh] lg:py-28"
      >
        {/* Background Landscape Photo / Auto-Crossfade Slider (Default: solid bg-forest-900 jika belum ada foto) */}
        {heroImages.length > 0 && (
          <>
            {heroImages.map((src, idx) => {
              const isVisible = idx === heroIdx && Boolean(loadedHeroes[src]);
              return (
                <img
                  key={`${src}-${idx}`}
                  src={src}
                  alt=""
                  aria-hidden="true"
                  onLoad={() =>
                    setLoadedHeroes((prev) =>
                      prev[src] ? prev : { ...prev, [src]: true }
                    )
                  }
                  className={`pointer-events-none absolute inset-0 h-full w-full object-cover object-center transition-all duration-1000 ease-out will-change-transform ${
                    isVisible ? 'scale-100 opacity-100' : 'scale-[1.03] opacity-0'
                  }`}
                />
              );
            })}
            {/* Scrim terarah agar foto tetap jernih & teks kiri tetap kontras tinggi */}
            <div
              aria-hidden="true"
              className={`pointer-events-none absolute inset-0 bg-gradient-to-r from-forest-900/75 via-forest-900/35 to-transparent transition-opacity duration-700 ${
                loadedHeroes[heroImages[heroIdx]] ? 'opacity-100' : 'opacity-0'
              }`}
            />
            <div
              aria-hidden="true"
              className={`pointer-events-none absolute inset-0 bg-gradient-to-t from-forest-900/65 via-transparent to-forest-900/30 transition-opacity duration-700 ${
                loadedHeroes[heroImages[heroIdx]] ? 'opacity-100' : 'opacity-0'
              }`}
            />
          </>
        )}

        {/* Kontrol Geser Minimalis (Tengah bawah di HP + swipe jari, pojok kanan bawah di desktop) */}
        {heroImages.length > 1 && (
          <div className="absolute bottom-4 left-1/2 z-20 flex -translate-x-1/2 items-center gap-2 rounded-full bg-forest-900/45 px-3 py-1.5 backdrop-blur-sm sm:bottom-5 sm:left-auto sm:right-5 sm:translate-x-0 sm:bg-forest-900/35 sm:px-2.5">
            <button
              type="button"
              onClick={() =>
                setHeroIdx(
                  (prev) => (prev - 1 + heroImages.length) % heroImages.length
                )
              }
              aria-label="Foto sebelumnya"
              className="inline-flex h-8 w-8 items-center justify-center rounded-full text-white/75 transition-colors hover:bg-white/15 hover:text-white sm:h-6 sm:w-6"
            >
              <ChevronLeft className="h-4 w-4 sm:h-3.5 sm:w-3.5" />
            </button>

            <div className="flex items-center gap-1.5 px-1">
              {heroImages.map((_, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setHeroIdx(idx)}
                  aria-label={`Pilih foto ${idx + 1}`}
                  className={`h-1.5 rounded-full transition-all duration-300 ${
                    idx === heroIdx
                      ? 'w-5 bg-white/95'
                      : 'w-1.5 bg-white/40 hover:bg-white/70'
                  }`}
                />
              ))}
            </div>

            <button
              type="button"
              onClick={() =>
                setHeroIdx((prev) => (prev + 1) % heroImages.length)
              }
              aria-label="Foto berikutnya"
              className="inline-flex h-8 w-8 items-center justify-center rounded-full text-white/75 transition-colors hover:bg-white/15 hover:text-white sm:h-6 sm:w-6"
            >
              <ChevronRight className="h-4 w-4 sm:h-3.5 sm:w-3.5" />
            </button>
          </div>
        )}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-20"
          style={{
            backgroundImage:
              'radial-gradient(rgba(255,255,255,0.28) 1px, transparent 1px)',
            backgroundSize: '26px 26px',
          }}
        />

        <div className="relative w-full mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid items-center gap-8 sm:gap-10 lg:grid-cols-12">
            {/* Left Copy */}
            <div className="animate-fade-up lg:col-span-7">
              <p className="text-sm font-medium text-forest-200/90">
                Selamat Datang di
              </p>
              <h1 className="mt-1.5 font-serif text-4xl font-semibold leading-[1.1] tracking-tight text-white sm:text-5xl lg:text-[3.5rem]">
                <span className="block">Desa Karangresik</span>
                <span className="mt-2 block font-sans text-lg font-medium tracking-normal text-ochre-100 sm:text-xl lg:text-2xl">
                  Kec. Jamanis, Kab. Tasikmalaya
                </span>
              </h1>

              <p className="mt-4 max-w-xl text-sm leading-relaxed text-forest-100/85 sm:mt-5 sm:text-base">
                Dengan dukungan layanan digital, Pemerintah{' '}
                {identitas?.nama_desa || 'Desa Karangresik'} menghadirkan akses
                informasi administrasi, transparansi keuangan, peta wilayah, dan
                direktori UMKM yang cepat serta terbuka bagi seluruh warga.
              </p>

              <div className="mt-6 flex flex-wrap items-center gap-3 sm:mt-7">
                <Link
                  to="/layanan"
                  className="inline-flex items-center gap-2 rounded-full bg-ochre-600 px-6 py-3 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-ochre-700"
                >
                  Panduan Layanan Surat
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <a
                  href="#jelajahi"
                  className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/10 px-5 py-3 text-sm font-semibold text-white backdrop-blur-sm transition-colors hover:bg-white/20"
                >
                  Jelajahi
                  <ArrowDown className="h-4 w-4" />
                </a>
              </div>

              {/* Micro-Stats Bar */}
              <div className="mt-8 flex flex-wrap gap-x-8 gap-y-4 border-t border-white/15 pt-5 lg:mt-10 lg:pt-6">
                <div>
                  <p className="font-mono text-sm font-semibold text-white">
                    {loading ? '—' : `${layananList.length} Layanan Surat`}
                  </p>
                  <p className="text-xs text-forest-200/75">
                    Syarat &amp; alur transparan
                  </p>
                </div>
                <div>
                  <p className="font-mono text-sm font-semibold text-white">
                    {loading || !demografi
                      ? '—'
                      : `${formatNumber(demografi.total_penduduk)} Jiwa`}
                  </p>
                  <p className="text-xs text-forest-200/75">
                    Penduduk terdaftar ({demografi?.tahun || '2025'})
                  </p>
                </div>
                <div>
                  <p className="font-mono text-sm font-semibold text-white">
                    {loading ? '—' : `${umkmList.length} UMKM Warga`}
                  </p>
                  <p className="text-xs text-forest-200/75">
                    Direktori usaha lokal
                  </p>
                </div>
              </div>
            </div>

            {/* Right: Kartu Info Layanan Kantor Desa */}
            <div
              className="animate-fade-up lg:col-span-5"
              style={{ animationDelay: '120ms' }}
            >
              <div className="relative mx-auto w-full max-w-md overflow-hidden rounded-2xl border border-white/20 bg-forest-900/65 p-5 shadow-[0_24px_50px_-14px_rgba(6,18,34,0.6)] backdrop-blur-md sm:p-6 lg:ml-auto lg:mr-0">
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute -right-10 -top-10 h-32 w-32 rounded-full bg-ochre-600/20 blur-2xl"
                />

                {/* Header Kartu + Status Loket Otomatis */}
                <div className="relative flex items-start justify-between gap-3 border-b border-white/15 pb-4">
                  <div className="flex min-w-0 items-center gap-3">
                    <VillageLogo
                      logoUrl={identitas?.logo_url || undefined}
                      className="h-10 w-10 shrink-0 drop-shadow-md"
                    />
                    <div className="min-w-0">
                      <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-ochre-100">
                        Pelayanan Publik
                      </p>
                      <h2 className="truncate font-serif text-base font-semibold text-white sm:text-lg">
                        Kantor Desa Karangresik
                      </h2>
                    </div>
                  </div>

                  <span
                    className={`inline-flex shrink-0 items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-semibold ${
                      officeStatus.isOpen
                        ? 'border-emerald-400/35 bg-emerald-400/15 text-emerald-200'
                        : 'border-ochre-100/25 bg-ochre-600/25 text-ochre-100'
                    }`}
                  >
                    <span
                      className={`h-1.5 w-1.5 rounded-full ${
                        officeStatus.isOpen
                          ? 'animate-pulse bg-emerald-300'
                          : 'bg-ochre-100'
                      }`}
                    />
                    {officeStatus.label}
                  </span>
                </div>

                {/* Detail Jam & Alamat */}
                <div className="relative mt-4 space-y-3 text-xs sm:text-sm">
                  <div className="flex items-start gap-3">
                    <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-white/10 text-ochre-100">
                      <Clock className="h-4 w-4" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-[11px] font-medium uppercase tracking-wider text-forest-200/75">
                        Jam Pelayanan
                      </p>
                      <p className="mt-0.5 font-medium text-white">
                        {identitas?.jam_kerja || 'Senin - Jumat, 08.00 - 15.00 WIB'}
                      </p>
                      <p className="mt-0.5 text-xs text-forest-200/75">
                        {officeStatus.note}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start gap-3">
                    <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-white/10 text-ochre-100">
                      <MapPin className="h-4 w-4" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-[11px] font-medium uppercase tracking-wider text-forest-200/75">
                        Alamat Kantor
                      </p>
                      <p className="mt-0.5 leading-snug text-forest-100/90">
                        {identitas?.alamat ||
                          'Jl. Raya Jamanis, Desa Karangresik, Kec. Jamanis, Kab. Tasikmalaya 46175'}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Pintasan Cepat Darurat & Peta */}
                <div className="relative mt-5 grid grid-cols-2 gap-2.5 border-t border-white/15 pt-4">
                  <Link
                    to="/kontak"
                    className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-white px-3 py-2.5 text-xs font-semibold text-forest-900 shadow-sm transition-colors hover:bg-forest-50"
                  >
                    <Phone className="h-3.5 w-3.5 text-ochre-700" />
                    Kontak Darurat
                  </Link>
                  <Link
                    to="/peta"
                    className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-white/25 bg-white/10 px-3 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-white/20"
                  >
                    <MapPin className="h-3.5 w-3.5 text-ochre-100" />
                    Peta &amp; Rute
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ================================================================
          SEKSI 2: GLOBAL SEARCH BAR + 6 PINTASAN IKON
      ================================================================ */}
      <section
        id="jelajahi"
        className="relative z-20 mx-auto max-w-5xl scroll-mt-20 px-4 pt-10 sm:px-6 sm:pt-12 lg:px-8"
      >
        <div className="relative">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (searchResults.length > 0) {
                navigate(searchResults[0].to);
              }
            }}
            className="flex items-center gap-2 rounded-full border border-paper-line bg-white p-2 pl-5 shadow-lg"
          >
            <Search className="h-4 w-4 shrink-0 text-ink-subtle" />
            <input
              type="text"
              value={searchQuery}
              onFocus={() => setSearchFocused(true)}
              onBlur={() => window.setTimeout(() => setSearchFocused(false), 180)}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Cari layanan surat, UMKM, berita, agenda, atau lokasi desa..."
              className="w-full bg-transparent py-1.5 text-sm text-ink placeholder:text-ink-subtle focus:outline-none"
            />
            <button
              type="submit"
              className="shrink-0 rounded-full bg-forest-700 px-5 py-2 text-xs font-semibold text-white transition-colors hover:bg-forest-800"
            >
              Cari
            </button>
          </form>

          {/* Dropdown Live Search Results */}
          {searchFocused && searchQuery.trim().length >= 2 && (
            <div className="absolute left-0 right-0 mt-2 overflow-hidden rounded-2xl border border-paper-line bg-white shadow-xl">
              {searchResults.length === 0 ? (
                <p className="p-4 text-center text-xs text-ink-subtle">
                  Tidak ditemukan hasil untuk &ldquo;{searchQuery}&rdquo;.
                </p>
              ) : (
                <ul className="divide-y divide-paper-line">
                  {searchResults.map((res, idx) => (
                    <li key={`${res.type}-${idx}`}>
                      <Link
                        to={res.to}
                        className="flex items-center justify-between gap-3 px-4 py-3 transition-colors hover:bg-paper/60"
                      >
                        <div className="min-w-0">
                          <span className="inline-block rounded bg-forest-50 px-2 py-0.5 text-xs font-bold uppercase text-forest-800">
                            {res.type}
                          </span>
                          <p className="mt-0.5 truncate text-sm font-semibold text-ink">
                            {res.title}
                          </p>
                          <p className="truncate text-xs text-ink-subtle">
                            {res.subtitle}
                          </p>
                        </div>
                        <ArrowRight className="h-4 w-4 shrink-0 text-forest-700" />
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          )}
        </div>

        {/* Quick Search Chips */}
        <div className="mt-3 flex flex-wrap items-center justify-center gap-1.5 text-xs">
          <span className="text-ink-subtle">Sering dicari:</span>
          {QUICK_SEARCH_CHIPS.map((chip) => (
            <button
              key={chip.label}
              type="button"
              onClick={() => {
                setSearchQuery(chip.query);
                setSearchFocused(true);
              }}
              className="rounded-full border border-paper-line bg-white px-3 py-1 text-xs font-medium text-ink-muted transition-colors hover:border-forest-200 hover:bg-forest-50 hover:text-forest-800"
            >
              {chip.label}
            </button>
          ))}
        </div>

        {/* 6 Pintasan Ikon Horizontal */}
        <Reveal delayMs={80}>
          <div className="mt-6 grid grid-cols-3 gap-2.5 rounded-2xl border border-paper-line bg-white p-3 sm:grid-cols-6 sm:p-4">
            {quickAccessItems.map((item) => {
              const Icon = item.icon;
              return (
                <Link
                  key={item.label}
                  to={item.to}
                  className="group flex flex-col items-center rounded-xl p-3 text-center transition-all duration-200 hover:-translate-y-0.5 hover:bg-paper"
                >
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-forest-50 text-forest-700 transition-colors group-hover:bg-forest-700 group-hover:text-white">
                    <Icon className="h-5 w-5" />
                  </div>
                  <span className="mt-2 text-xs font-bold text-ink">
                    {item.label}
                  </span>
                  <span className="mt-0.5 hidden text-xs text-ink-subtle sm:block">
                    {item.sub}
                  </span>
                </Link>
              );
            })}
          </div>
        </Reveal>
      </section>

      {/* ================================================================
          SEKSI 3: GRID PANDUAN LAYANAN SURAT
      ================================================================ */}
      <section
        id="layanan-utama"
        className="mx-auto max-w-7xl scroll-mt-24 px-4 py-16 sm:px-6 lg:px-8"
      >
        <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-ochre-700">
              Pelayanan Administrasi Desa
            </p>
            <h2 className="mt-1.5 font-serif text-3xl font-semibold text-ink sm:text-4xl">
              Semua Panduan Layanan{' '}
              <span className="text-forest-700">dalam Satu Portal</span>
            </h2>
            <p className="mt-2 max-w-2xl text-sm text-ink-muted">
              Periksa kelengkapan berkas dan estimasi waktu pengurusan surat secara
              terbuka sebelum datang ke Kantor Desa Karangresik.
            </p>
          </div>
          <Link
            to="/layanan"
            className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-paper-line bg-white px-4 py-2 text-xs font-semibold text-forest-800 transition-colors hover:border-forest-200 hover:bg-forest-50"
          >
            Lihat Semua Layanan
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        <Reveal>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {layananList.slice(0, 8).map((item) => (
              <Link
                key={item.id}
                to="/layanan"
                className="group flex flex-col justify-between rounded-2xl border border-paper-line bg-white p-5 transition-all duration-200 hover:-translate-y-0.5 hover:border-forest-200 hover:bg-forest-50/30 hover:shadow-md"
              >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-forest-50 text-forest-700 transition-colors group-hover:bg-forest-700 group-hover:text-white">
                    <FileText className="h-4 w-4" />
                  </div>
                  <span className="text-xs font-medium text-ink-subtle">
                    {item.estimasi_waktu}
                  </span>
                </div>
                <h3 className="mt-4 font-serif text-base font-semibold leading-snug text-ink group-hover:text-forest-800">
                  {item.nama_surat}
                </h3>
                <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-ink-muted">
                  {item.deskripsi || 'Lihat persyaratan dokumen dan alur pengurusan.'}
                </p>
              </div>
              <div className="mt-4 flex items-center justify-between border-t border-paper-line pt-3 text-xs font-semibold text-forest-700">
                <span>Lihat Syarat ({item.persyaratan.length})</span>
                <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
              </div>
            </Link>
          ))}
          </div>
        </Reveal>

        {/* Bottom Info Strip */}
        <div className="mt-6 flex flex-col items-start justify-between gap-4 rounded-2xl border border-paper-line bg-white p-5 sm:flex-row sm:items-center">
          <div className="flex items-center gap-3.5">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-forest-50 text-forest-700">
              <Clock className="h-5 w-5" />
            </div>
            <div>
              <p className="text-sm font-bold text-ink">
                Butuh bantuan terkait dokumen administrasi?
              </p>
              <p className="text-xs text-ink-muted">
                Loket pelayanan buka {identitas?.jam_kerja || 'Senin - Jumat, 08.00 - 15.00 WIB'} di Kantor Desa Karangresik.
              </p>
            </div>
          </div>
          <Link
            to="/kontak"
            className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-forest-700 px-5 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-forest-800"
          >
            <Phone className="h-3.5 w-3.5" />
            Hubungi Petugas Desa
          </Link>
        </div>
      </section>

      {/* ================================================================
          SEKSI 4: BAND GELAP FULL-WIDTH — ALUR PENGURUSAN SURAT (01-04)
      ================================================================ */}
      <section className="bg-gradient-to-br from-forest-900 via-forest-800 to-forest-900 py-16 text-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-ochre-100">
              Sistem Pelayanan Desa Digital
            </p>
            <h2 className="mt-2 font-serif text-3xl font-semibold text-white sm:text-4xl">
              Bagaimana Cara Mengurus Surat?
            </h2>
            <p className="mt-2.5 text-sm text-forest-100/75">
              Empat langkah praktis mengurus administrasi surat di Desa Karangresik
              secara tertib, cepat, dan transparan.
            </p>
          </div>

          <Reveal>
            <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {FLOW_STEPS.map((step) => {
                const Icon = step.icon;
                return (
                  <div
                    key={step.num}
                    className="relative overflow-hidden rounded-2xl border border-white/15 bg-white/10 p-6 backdrop-blur-sm transition-transform duration-200 hover:-translate-y-1"
                  >
                  <div className="flex items-start justify-between">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/15 text-ochre-100">
                      <Icon className="h-5 w-5" />
                    </div>
                    <span className="font-mono text-2xl font-bold text-white/25">
                      {step.num}
                    </span>
                  </div>
                  <h3 className="mt-5 font-serif text-lg font-semibold text-white">
                    {step.title}
                  </h3>
                  <p className="mt-2 text-xs leading-relaxed text-forest-100/80">
                    {step.desc}
                  </p>
                </div>
              );
            })}
            </div>
          </Reveal>
        </div>
      </section>

      {/* ================================================================
          SEKSI 5: STATISTIK KEUANGAN DESA (APBDES) + CIRCULAR RING
      ================================================================ */}
      <section className="border-b border-paper-line bg-white py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-ochre-700">
              Transparansi Keuangan Desa
            </p>
            <h2 className="mt-2 font-serif text-3xl font-semibold text-ink sm:text-4xl">
              Statistik Keuangan <span className="text-forest-700">Desa</span>
            </h2>
            <p className="mt-2 text-sm text-ink-muted">
              Ringkasan APBDes Tahun Anggaran {apbdes?.tahun || '2026'} sebagai
              wujud akuntabilitas pengelolaan dana Desa Karangresik.
            </p>
          </div>

          <Reveal>
            <div className="mt-10 grid gap-5 md:grid-cols-3">
            {/* Pendapatan */}
            <div className="flex items-center gap-4 rounded-2xl border border-paper-line bg-paper/40 p-5">
              <CircularRing percent={100} strokeColor="#1D4E89" />
              <div className="min-w-0 flex-1">
                <p className="text-xs font-semibold uppercase tracking-wider text-ink-subtle">
                  Pendapatan Desa
                </p>
                <p className="mt-1 truncate font-mono text-lg font-bold text-forest-900 sm:text-xl">
                  {loading ? '—' : formatRupiah(pendapatan)}
                </p>
                <div className="mt-2.5 h-1 w-full rounded-full bg-forest-700/20">
                  <div className="h-full w-full rounded-full bg-forest-700" />
                </div>
              </div>
            </div>

            {/* Belanja */}
            <div className="flex items-center gap-4 rounded-2xl border border-paper-line bg-paper/40 p-5">
              <CircularRing percent={belanjaPct} strokeColor="#C2842D" />
              <div className="min-w-0 flex-1">
                <p className="text-xs font-semibold uppercase tracking-wider text-ink-subtle">
                  Belanja Desa
                </p>
                <p className="mt-1 truncate font-mono text-lg font-bold text-ink sm:text-xl">
                  {loading ? '—' : formatRupiah(belanja)}
                </p>
                <div className="mt-2.5 h-1 w-full rounded-full bg-ochre-100">
                  <div
                    className="h-full rounded-full bg-ochre-600"
                    style={{ width: `${Math.round(belanjaPct)}%` }}
                  />
                </div>
              </div>
            </div>

            {/* Pembiayaan / Surplus */}
            <div className="flex items-center gap-4 rounded-2xl border border-paper-line bg-paper/40 p-5">
              <CircularRing percent={pembiayaanPct} strokeColor="#1D5C40" />
              <div className="min-w-0 flex-1">
                <p className="text-xs font-semibold uppercase tracking-wider text-ink-subtle">
                  Pembiayaan / SilPA
                </p>
                <p className="mt-1 truncate font-mono text-lg font-bold text-ink sm:text-xl">
                  {loading ? '—' : formatRupiah(pembiayaan)}
                </p>
                <div className="mt-2.5 h-1 w-full rounded-full bg-paper-warm">
                  <div
                    className="h-full rounded-full bg-forest-600"
                    style={{ width: `${Math.max(8, Math.round(pembiayaanPct))}%` }}
                  />
                </div>
              </div>
            </div>
            </div>
          </Reveal>

          <div className="mt-6 flex flex-col items-center justify-between gap-3 rounded-xl border border-paper-line bg-paper/50 px-5 py-4 sm:flex-row">
            <p className="text-xs text-ink-muted">
              Telusuri rincian APBDes, infografis anggaran, serta data demografi
              lengkap Desa Karangresik.
            </p>
            <Link
              to="/profil#apbdes"
              className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-forest-700 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-forest-800"
            >
              Lihat Detail APBDes
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      </section>

      {/* ================================================================
          SEKSI 6: BERITA DESA (GRID ASIMETRIS EDITORIAL)
      ================================================================ */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="mb-8 flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-forest-700">
              Warta &amp; Publikasi
            </p>
            <h2 className="mt-1.5 font-serif text-3xl font-semibold text-ink sm:text-4xl">
              Berita <span className="text-forest-700">Karangresik</span>
            </h2>
            <p className="mt-1.5 text-sm text-ink-muted">
              Perkembangan kegiatan pemerintahan, pembangunan, dan pengumuman resmi
              terbaru desa.
            </p>
          </div>
          <Link
            to="/berita"
            className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-paper-line bg-white px-4 py-2 text-xs font-semibold text-forest-800 hover:bg-forest-50"
          >
            Lihat Semua Berita
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        {loading ? (
          <CardSkeleton count={3} />
        ) : featuredNews ? (
          <div className="space-y-6">
            {/* Baris Atas Asimetris: 7 cols Featured Overlay + 5 cols 2 Horizontal Cards */}
            <div className="grid gap-5 lg:grid-cols-12">
              <Link
                to={`/berita/${featuredNews.slug}`}
                className="group relative flex min-h-[320px] flex-col justify-end overflow-hidden rounded-2xl bg-forest-900 lg:col-span-7"
              >
                {featuredNews.gambar_url ? (
                  <img
                    src={featuredNews.gambar_url}
                    alt={featuredNews.judul}
                    className="absolute inset-0 h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                ) : (
                  <div className="absolute inset-0 bg-gradient-to-br from-forest-800 via-forest-900 to-ink" />
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-ink/90 via-ink/40 to-transparent" />

                <div className="relative p-6 text-white sm:p-7">
                  <span className="inline-block rounded-md bg-ochre-600 px-2.5 py-0.5 text-xs font-semibold uppercase tracking-wider text-white">
                    {featuredNews.kategori}
                  </span>
                  <h3 className="mt-2.5 font-serif text-2xl font-semibold leading-snug text-white group-hover:text-ochre-100 sm:text-3xl">
                    {featuredNews.judul}
                  </h3>
                  <p className="mt-2 font-mono text-xs text-forest-100/80">
                    {formatTanggal(featuredNews.created_at)}
                  </p>
                </div>
              </Link>

              <div className="flex flex-col gap-5 lg:col-span-5">
                {sideNews.map((item) => (
                  <Link
                    key={item.id}
                    to={`/berita/${item.slug}`}
                    className="group flex flex-1 gap-4 overflow-hidden rounded-2xl border border-paper-line bg-white p-4 transition-colors hover:border-forest-200"
                  >
                    <div className="h-28 w-28 shrink-0 overflow-hidden rounded-xl bg-paper-warm sm:h-32 sm:w-32">
                      {item.gambar_url ? (
                        <img
                          src={item.gambar_url}
                          alt={item.judul}
                          className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                        />
                      ) : (
                        <div className="flex h-full w-full items-center justify-center bg-contour text-forest-700/45">
                          <Newspaper className="h-7 w-7" />
                        </div>
                      )}
                    </div>
                    <div className="flex min-w-0 flex-1 flex-col justify-between">
                      <div>
                        <span className="text-xs font-semibold uppercase tracking-wider text-ochre-700">
                          {item.kategori}
                        </span>
                        <h3 className="mt-1 line-clamp-2 font-serif text-base font-semibold leading-snug text-ink group-hover:text-forest-800">
                          {item.judul}
                        </h3>
                        <p className="mt-1.5 line-clamp-2 text-xs text-ink-muted">
                          {item.konten}
                        </p>
                      </div>
                      <p className="mt-2 font-mono text-xs text-ink-subtle">
                        {formatTanggal(item.created_at)}
                      </p>
                    </div>
                  </Link>
                ))}
              </div>
            </div>

            {/* Baris Bawah (jika > 3 artikel) */}
            {bottomNews.length > 0 && (
              <div className="grid gap-5 md:grid-cols-3">
                {bottomNews.map((item) => (
                  <Link
                    key={item.id}
                    to={`/berita/${item.slug}`}
                    className="group flex flex-col overflow-hidden rounded-2xl border border-paper-line bg-white transition-colors hover:border-forest-200"
                  >
                    <div className="h-40 w-full bg-paper-warm">
                      {item.gambar_url ? (
                        <img
                          src={item.gambar_url}
                          alt={item.judul}
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <div className="flex h-full w-full items-center justify-center bg-contour text-forest-700/40">
                          <Newspaper className="h-8 w-8" />
                        </div>
                      )}
                    </div>
                    <div className="flex flex-1 flex-col p-5">
                      <span className="text-xs font-semibold uppercase tracking-wider text-ochre-700">
                        {item.kategori}
                      </span>
                      <h3 className="mt-1.5 line-clamp-2 font-serif text-lg font-semibold text-ink group-hover:text-forest-800">
                        {item.judul}
                      </h3>
                      <p className="mt-auto pt-3 font-mono text-xs text-ink-subtle">
                        {formatTanggal(item.created_at)}
                      </p>
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </div>
        ) : null}
      </section>

      {/* ================================================================
          SEKSI 7: UMKM UNGGULAN + PETA INTERAKTIF & AGENDA
      ================================================================ */}
      <section className="border-y border-paper-line bg-white py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-8 flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-ochre-700">
                Ekonomi Kerakyatan
              </p>
              <h2 className="mt-1.5 font-serif text-3xl font-semibold text-ink sm:text-4xl">
                UMKM Unggulan <span className="text-forest-700">Warga</span>
              </h2>
            </div>
            <Link
              to="/umkm"
              className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-paper-line bg-paper px-4 py-2 text-xs font-semibold text-forest-800 hover:bg-forest-50"
            >
              Semua UMKM ({umkmList.length})
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {umkmList.slice(0, 4).map((umkm) => (
              <div
                key={umkm.id}
                className="flex flex-col overflow-hidden rounded-2xl border border-paper-line bg-paper/30 transition-colors hover:border-forest-200"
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
                      <span className="mt-1 font-serif text-xs italic text-ink-muted">
                        {umkm.kategori} Lokal
                      </span>
                    </div>
                  )}
                  <span className="absolute left-3 top-3 rounded-md bg-white/95 px-2.5 py-0.5 text-xs font-semibold text-ochre-700 ring-1 ring-paper-line">
                    {umkm.kategori}
                  </span>
                </div>
                <div className="flex flex-1 flex-col p-4">
                  <h3 className="line-clamp-1 font-serif text-base font-semibold text-ink">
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

          {/* Peta Interaktif + Agenda Terdekat */}
          <div className="mt-12 grid gap-6 lg:grid-cols-12">
            <div className="rounded-2xl border border-paper-line bg-paper/40 p-5 lg:col-span-8">
              <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h3 className="font-serif text-xl font-semibold text-ink">
                    Peta Fasilitas Umum &amp; UMKM
                  </h3>
                  <p className="text-xs text-ink-muted">
                    Pin hijau: Fasilitas Umum • Pin kuning: UMKM warga
                  </p>
                </div>
                <Link
                  to="/peta"
                  className="inline-flex items-center gap-1 text-xs font-semibold text-forest-700 hover:underline"
                >
                  Buka Peta Penuh &rarr;
                </Link>
              </div>
              <MapViewer markers={mapMarkers} heightClassName="h-[320px]" />
            </div>

            <div className="flex flex-col justify-between gap-4 rounded-2xl border border-paper-line bg-paper/40 p-5 lg:col-span-4">
              <div>
                <div className="flex items-center justify-between border-b border-paper-line pb-3">
                  <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-forest-800">
                    <Calendar className="h-4 w-4 text-forest-700" />
                    Agenda Terdekat
                  </span>
                  <Link
                    to="/agenda"
                    className="text-xs font-semibold text-forest-700 hover:underline"
                  >
                    Semua &rarr;
                  </Link>
                </div>
                <div className="mt-3 space-y-3">
                  {agendaList.slice(0, 3).map((ag) => (
                    <Link
                      key={ag.id}
                      to="/agenda"
                      className="block rounded-xl border border-paper-line bg-white p-3.5 transition-colors hover:border-forest-200"
                    >
                      <span className="font-mono text-xs font-semibold text-ochre-700">
                        {formatTanggal(ag.tanggal)}
                      </span>
                      <p className="mt-0.5 line-clamp-1 text-sm font-semibold text-ink">
                        {ag.judul}
                      </p>
                      {ag.lokasi && (
                        <p className="mt-0.5 truncate text-xs text-ink-subtle">
                          {ag.lokasi}
                        </p>
                      )}
                    </Link>
                  ))}
                </div>
              </div>

              <Link
                to="/galeri"
                className="flex items-center justify-between rounded-xl bg-forest-900 px-4 py-3 text-xs font-semibold text-white transition-colors hover:bg-forest-800"
              >
                <span className="inline-flex items-center gap-2">
                  <ImageIcon className="h-4 w-4 text-ochre-100" />
                  Lihat Galeri Dokumentasi Desa
                </span>
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* ================================================================
          SEKSI 8: APARATUR DESA KARANGRESIK (POTRET MELINGKAR)
      ================================================================ */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="mb-10 flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-ochre-700">
              Kami Siap Melayani
            </p>
            <h2 className="mt-1.5 font-serif text-3xl font-semibold text-ink sm:text-4xl">
              Aparatur <span className="text-forest-700">Desa Karangresik</span>
            </h2>
            <p className="mt-1.5 text-sm text-ink-muted">
              Didukung perangkat desa yang berdedikasi melayani kebutuhan administrasi
              dan pembangunan warga.
            </p>
          </div>
          <Link
            to="/profil"
            className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-paper-line bg-white px-4 py-2 text-xs font-semibold text-forest-800 hover:bg-forest-50"
          >
            Struktur Lengkap
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        <Reveal>
          <div className="grid grid-cols-2 gap-6 md:grid-cols-4">
            {perangkatList.slice(0, 4).map((person) => (
              <div
                key={person.id}
                className="group flex flex-col items-center text-center transition-transform duration-200 hover:-translate-y-1"
              >
              <div className="relative flex flex-col items-center">
                {person.foto_url ? (
                  <img
                    src={person.foto_url}
                    alt={person.nama}
                    className="h-28 w-28 rounded-full object-cover ring-4 ring-white shadow-sm sm:h-32 sm:w-32"
                  />
                ) : (
                  <div className="flex h-28 w-28 items-center justify-center rounded-full bg-forest-50 text-forest-700/70 ring-4 ring-white shadow-sm sm:h-32 sm:w-32">
                    <UserCircle2 className="h-16 w-16" />
                  </div>
                )}
                <span className="relative -mt-3.5 rounded-full bg-forest-700 px-3 py-0.5 text-xs font-semibold text-white shadow-sm">
                  {person.jabatan}
                </span>
              </div>
              <h3 className="mt-3 font-serif text-base font-semibold text-ink">
                {person.nama}
              </h3>
              <p className="text-xs text-ink-subtle">Desa Karangresik</p>
            </div>
          ))}
          </div>
        </Reveal>
      </section>

      {/* ================================================================
          SEKSI 9: BANNER AKSES CEPAT (PWA & KONTAK DARURAT)
      ================================================================ */}
      <section className="mx-auto max-w-7xl px-4 pb-16 sm:px-6 lg:px-8">
        <div className="grid overflow-hidden rounded-3xl border border-paper-line bg-white md:grid-cols-12">
          <div className="flex flex-col justify-center bg-gradient-to-br from-forest-900 to-forest-800 p-8 text-white md:col-span-7 sm:p-10">
            <span className="inline-flex w-fit items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 text-xs font-semibold text-ochre-100">
              <Smartphone className="h-3.5 w-3.5" />
              Akses Cepat di Ponsel (PWA)
            </span>
            <h2 className="mt-3 font-serif text-2xl font-semibold leading-snug sm:text-3xl">
              Simpan SIDESA Karangresik di Layar Utama HP Anda
            </h2>
            <p className="mt-2.5 text-sm leading-relaxed text-forest-100/80">
              Tidak perlu instal aplikasi dari Play Store. Cukup buka menu browser
              lalu pilih <strong>&ldquo;Tambahkan ke Layar Utama&rdquo;</strong> untuk
              akses cepat layanan surat, UMKM, dan nomor darurat desa.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link
                to="/kontak"
                className="inline-flex items-center gap-2 rounded-full bg-ochre-600 px-5 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-ochre-700"
              >
                <Phone className="h-3.5 w-3.5" />
                Kontak Darurat 24 Jam
              </Link>
              <Link
                to="/layanan"
                className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/10 px-5 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-white/20"
              >
                Panduan Layanan
              </Link>
            </div>
          </div>

          <div className="flex flex-col justify-center bg-paper/60 p-8 md:col-span-5 sm:p-10">
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-forest-700">
              Keunggulan Portal Desa
            </p>
            <ul className="mt-4 space-y-3 text-sm text-ink">
              {[
                'Informasi syarat surat selalu terbaru & jelas',
                'Transparansi APBDes & demografi terbuka untuk warga',
                'Katalog UMKM langsung terhubung ke WhatsApp pemilik',
                'Peta interaktif Fasum & UMKM terintegrasi Google Maps',
              ].map((point) => (
                <li key={point} className="flex items-start gap-2.5">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-forest-700" />
                  <span className="text-xs leading-relaxed text-ink-muted">
                    {point}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>
    </div>
  );
}
