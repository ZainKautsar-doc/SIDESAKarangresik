import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Building2,
  FileText,
  MapPin,
  Newspaper,
  Plus,
  Store,
  Users,
} from 'lucide-react';
import { QrCodePosterCard } from '../../components/admin/QrCodePosterCard';
import { isSupabaseConfigured, supabase } from '../../lib/supabase';
import { usePageMeta } from '../../hooks/usePageMeta';

interface DashboardCounts {
  umkm: number;
  beritaPublished: number;
  beritaDraft: number;
  fasum: number;
  layanan: number;
  perangkat: number;
}

export function DashboardPage() {
  usePageMeta('Dashboard Admin');
  const [loading, setLoading] = useState(true);
  const [counts, setCounts] = useState<DashboardCounts>({
    umkm: 0,
    beritaPublished: 0,
    beritaDraft: 0,
    fasum: 0,
    layanan: 0,
    perangkat: 0,
  });

  useEffect(() => {
    let active = true;

    async function loadCounts() {
      if (!isSupabaseConfigured) {
        setLoading(false);
        return;
      }

      const [umkmRes, beritaPubRes, beritaDraftRes, fasumRes, layananRes, perangkatRes] =
        await Promise.all([
          supabase.from('umkm').select('id', { count: 'exact', head: true }),
          supabase
            .from('berita')
            .select('id', { count: 'exact', head: true })
            .eq('is_published', true),
          supabase
            .from('berita')
            .select('id', { count: 'exact', head: true })
            .eq('is_published', false),
          supabase.from('fasum').select('id', { count: 'exact', head: true }),
          supabase.from('layanan_surat').select('id', { count: 'exact', head: true }),
          supabase.from('perangkat_desa').select('id', { count: 'exact', head: true }),
        ]);

      if (!active) return;
      setCounts({
        umkm: umkmRes.count ?? 0,
        beritaPublished: beritaPubRes.count ?? 0,
        beritaDraft: beritaDraftRes.count ?? 0,
        fasum: fasumRes.count ?? 0,
        layanan: layananRes.count ?? 0,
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
      sub: 'Usaha terdaftar',
      to: '/admin/umkm',
      icon: Store,
      color: 'bg-amber-50 text-amber-700',
    },
    {
      label: 'Berita & Kegiatan',
      value: counts.beritaPublished + counts.beritaDraft,
      sub: `${counts.beritaPublished} Publish • ${counts.beritaDraft} Draft`,
      to: '/admin/berita',
      icon: Newspaper,
      color: 'bg-emerald-50 text-emerald-700',
    },
    {
      label: 'Fasilitas Umum',
      value: counts.fasum,
      sub: 'Titik lokasi peta',
      to: '/admin/peta',
      icon: MapPin,
      color: 'bg-sky-50 text-sky-700',
    },
    {
      label: 'Layanan Surat',
      value: counts.layanan,
      sub: 'Panduan administrasi',
      to: '/admin/layanan',
      icon: FileText,
      color: 'bg-violet-50 text-violet-700',
    },
    {
      label: 'Perangkat Desa',
      value: counts.perangkat,
      sub: 'Struktur organisasi',
      to: '/admin/perangkat',
      icon: Users,
      color: 'bg-rose-50 text-rose-700',
    },
  ];

  const quickActions = [
    { label: 'Tambah UMKM Baru', to: '/admin/umkm', icon: Store },
    { label: 'Tulis Berita Baru', to: '/admin/berita', icon: Newspaper },
    { label: 'Tambah Titik Fasum', to: '/admin/peta', icon: MapPin },
    { label: 'Update Profil & APBDes', to: '/admin/profil-desa', icon: Building2 },
  ];

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Dashboard Admin</h1>
        <p className="mt-1 text-sm text-slate-600">
          Ringkasan data SIDESA KARANGRESIK dan pintasan cepat pengelolaan konten.
        </p>
      </div>

      {/* Kartu Statistik */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
        {statCards.map((card) => {
          const Icon = card.icon;
          return (
            <Link
              key={card.to}
              to={card.to}
              className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition-all hover:-translate-y-0.5 hover:border-emerald-300 hover:shadow-md"
            >
              <div className={`inline-flex rounded-xl p-2.5 ${card.color}`}>
                <Icon className="h-5 w-5" />
              </div>
              <p className="mt-4 text-3xl font-extrabold text-slate-900">
                {loading ? '—' : card.value}
              </p>
              <p className="mt-1 text-sm font-semibold text-slate-800">{card.label}</p>
              <p className="mt-0.5 text-xs text-slate-500">{card.sub}</p>
            </Link>
          );
        })}
      </div>

      {/* Tombol Aksi Cepat */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <h2 className="text-base font-bold text-slate-900">Aksi Cepat</h2>
        <p className="mt-1 text-xs text-slate-500">
          Langsung menuju modul yang sering digunakan oleh perangkat desa.
        </p>
        <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {quickActions.map((action) => {
            const Icon = action.icon;
            return (
              <Link
                key={action.to}
                to={action.to}
                className="flex items-center gap-3 rounded-xl border border-slate-200 bg-slate-50 p-3.5 text-sm font-semibold text-slate-800 transition-colors hover:border-emerald-300 hover:bg-emerald-50 hover:text-emerald-800"
              >
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-emerald-700 text-white">
                  <Plus className="h-4 w-4" />
                </div>
                <div className="min-w-0">
                  <p className="truncate">{action.label}</p>
                  <p className="flex items-center gap-1 text-[11px] font-normal text-slate-500">
                    <Icon className="h-3 w-3" />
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
