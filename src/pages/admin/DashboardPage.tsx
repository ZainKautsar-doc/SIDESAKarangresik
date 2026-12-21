import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Building2,
  Calendar,
  FileText,
  ImageIcon,
  MapPin,
  Newspaper,
  Phone,
  Plus,
  Store,
  Users,
} from 'lucide-react';
import { QrCodePosterCard } from '../../components/admin/QrCodePosterCard';
import { usePageMeta } from '../../hooks/usePageMeta';
import { isSupabaseConfigured, supabase } from '../../lib/supabase';

interface DashboardCounts {
  umkm: number;
  beritaPublished: number;
  beritaDraft: number;
  agenda: number;
  galeri: number;
  fasum: number;
  layanan: number;
  kontak: number;
  perangkat: number;
}

export function DashboardPage() {
  usePageMeta('Dashboard Admin');
  const [loading, setLoading] = useState(true);
  const [counts, setCounts] = useState<DashboardCounts>({
    umkm: 0,
    beritaPublished: 0,
    beritaDraft: 0,
    agenda: 0,
    galeri: 0,
    fasum: 0,
    layanan: 0,
    kontak: 0,
    perangkat: 0,
  });

  useEffect(() => {
    let active = true;

    async function loadCounts() {
      if (!isSupabaseConfigured) {
        setLoading(false);
        return;
      }

      const [
        umkmRes,
        beritaPubRes,
        beritaDraftRes,
        agendaRes,
        galeriRes,
        fasumRes,
        layananRes,
        kontakRes,
        perangkatRes,
      ] = await Promise.all([
        supabase.from('umkm').select('id', { count: 'exact', head: true }),
        supabase
          .from('berita')
          .select('id', { count: 'exact', head: true })
          .eq('is_published', true),
        supabase
          .from('berita')
          .select('id', { count: 'exact', head: true })
          .eq('is_published', false),
        supabase.from('agenda').select('id', { count: 'exact', head: true }),
        supabase.from('galeri').select('id', { count: 'exact', head: true }),
        supabase.from('fasum').select('id', { count: 'exact', head: true }),
        supabase.from('layanan_surat').select('id', { count: 'exact', head: true }),
        supabase.from('kontak_penting').select('id', { count: 'exact', head: true }),
        supabase.from('perangkat_desa').select('id', { count: 'exact', head: true }),
      ]);

      if (!active) return;
      setCounts({
        umkm: umkmRes.count ?? 0,
        beritaPublished: beritaPubRes.count ?? 0,
        beritaDraft: beritaDraftRes.count ?? 0,
        agenda: agendaRes.count ?? 0,
        galeri: galeriRes.count ?? 0,
        fasum: fasumRes.count ?? 0,
        layanan: layananRes.count ?? 0,
        kontak: kontakRes.count ?? 0,
        perangkat: perangkatRes.count ?? 0,
      });
      setLoading(false);
    }

    loadCounts();
    return () => {
      active = false;
    };
  }, []);

  const statCards = [
    {
      label: 'Direktori UMKM',
      value: counts.umkm,
      sub: 'Usaha warga terdaftar',
      to: '/admin/umkm',
      icon: Store,
    },
    {
      label: 'Berita & Kegiatan',
      value: counts.beritaPublished + counts.beritaDraft,
      sub: `${counts.beritaPublished} Publish • ${counts.beritaDraft} Draft`,
      to: '/admin/berita',
      icon: Newspaper,
    },
    {
      label: 'Agenda Desa',
      value: counts.agenda,
      sub: 'Jadwal kegiatan',
      to: '/admin/agenda',
      icon: Calendar,
    },
    {
      label: 'Galeri Foto',
      value: counts.galeri,
      sub: 'Dokumentasi visual',
      to: '/admin/galeri',
      icon: ImageIcon,
    },
    {
      label: 'Fasilitas Umum',
      value: counts.fasum,
      sub: 'Titik lokasi peta',
      to: '/admin/peta',
      icon: MapPin,
    },
    {
      label: 'Layanan Surat',
      value: counts.layanan,
      sub: 'Panduan administrasi',
      to: '/admin/layanan',
      icon: FileText,
    },
    {
      label: 'Kontak Penting',
      value: counts.kontak,
      sub: 'Nomor siaga & darurat',
      to: '/admin/kontak',
      icon: Phone,
    },
    {
      label: 'Perangkat Desa',
      value: counts.perangkat,
      sub: 'Struktur organisasi',
      to: '/admin/perangkat',
      icon: Users,
    },
  ];

  const quickActions = [
    { label: 'Tambah UMKM Baru', to: '/admin/umkm', icon: Store },
    { label: 'Tulis Berita Baru', to: '/admin/berita', icon: Newspaper },
    { label: 'Tambah Agenda', to: '/admin/agenda', icon: Calendar },
    { label: 'Update Profil & APBDes', to: '/admin/profil-desa', icon: Building2 },
  ];

  return (
    <div className="space-y-6 sm:space-y-8">
      <div className="border-b border-paper-line pb-4 sm:pb-5">
        <p className="text-xs font-semibold uppercase tracking-[0.15em] text-ochre-700">
          Ringkasan Pengelolaan
        </p>
        <h1 className="mt-1 font-serif text-2xl font-semibold text-ink sm:text-3xl">
          Dashboard Admin SIDESA
        </h1>
        <p className="mt-1 text-sm text-ink-muted">
          Pantau statistik konten portal Desa Karangresik dan akses cepat modul
          pengelolaan.
        </p>
      </div>

      {/* Kartu Statistik */}
      <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        {statCards.map((card) => {
          const Icon = card.icon;
          return (
            <Link
              key={card.to}
              to={card.to}
              className="group rounded-2xl border border-paper-line bg-white p-3.5 transition-colors hover:border-forest-200 hover:bg-forest-50/30 sm:p-5"
            >
              <div className="flex items-start justify-between gap-2">
                <span className="text-xs font-medium leading-tight text-ink-subtle">
                  {card.label}
                </span>
                <Icon className="h-4 w-4 shrink-0 text-forest-700" />
              </div>
              <p className="mt-2.5 font-mono text-2xl font-semibold text-ink sm:mt-3 sm:text-3xl">
                {loading ? '—' : card.value}
              </p>
              <p className="mt-1 line-clamp-2 text-[11px] leading-snug text-ink-muted sm:text-xs">
                {card.sub}
              </p>
            </Link>
          );
        })}
      </div>

      {/* Tombol Aksi Cepat */}
      <div className="rounded-2xl border border-paper-line bg-white p-4 sm:p-6">
        <h2 className="font-serif text-lg font-semibold text-ink">Aksi Cepat</h2>
        <p className="mt-0.5 text-xs text-ink-muted">
          Langsung menuju modul yang paling sering digunakan oleh perangkat desa.
        </p>
        <div className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-2 sm:gap-3 lg:grid-cols-4">
          {quickActions.map((action) => {
            const Icon = action.icon;
            return (
              <Link
                key={action.to}
                to={action.to}
                className="flex items-center gap-3 rounded-xl border border-paper-line bg-paper/50 p-3 text-sm font-semibold text-ink transition-colors hover:border-forest-200 hover:bg-forest-50 hover:text-forest-800 sm:p-3.5"
              >
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-forest-700 text-white">
                  <Plus className="h-4 w-4" />
                </div>
                <div className="min-w-0">
                  <p className="truncate text-xs font-semibold">{action.label}</p>
                  <p className="flex items-center gap-1 text-xs font-normal text-ink-subtle">
                    <Icon className="h-3 w-3 shrink-0" />
                    Buka modul
                  </p>
                </div>
              </Link>
            );
          })}
        </div>
      </div>

      {/* QR Code Generator */}
      <QrCodePosterCard />
    </div>
  );
}
