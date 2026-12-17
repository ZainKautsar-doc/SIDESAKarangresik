import { useEffect, useMemo, useState } from 'react';
import { Calendar, Clock, MapPin } from 'lucide-react';
import { TableRowSkeleton } from '../../components/common/Skeleton';
import { usePageMeta } from '../../hooks/usePageMeta';
import { fetchPublicAgenda } from '../../lib/publicData';
import type { Agenda } from '../../types/database';

const KATEGORI_OPTIONS = [
  'Semua',
  'Pemerintahan',
  'Kesehatan',
  'Kegiatan',
  'Sosial',
  'Bantuan',
];

function getDateBadge(isoDate: string) {
  const date = new Date(`${isoDate}T00:00:00`);
  if (Number.isNaN(date.getTime())) {
    return { day: '--', month: '---', year: '' };
  }
  const day = String(date.getDate()).padStart(2, '0');
  const month = new Intl.DateTimeFormat('id-ID', { month: 'short' }).format(date);
  const year = String(date.getFullYear());
  return { day, month, year };
}

export function AgendaPage() {
  usePageMeta(
    'Agenda & Jadwal Desa',
    'Jadwal kegiatan rutin, Posyandu, Musdes, kerja bakti, dan agenda resmi Pemerintah Desa Karangresik.'
  );

  const [loading, setLoading] = useState(true);
  const [items, setItems] = useState<Agenda[]>([]);
  const [selectedKategori, setSelectedKategori] = useState('Semua');
  const [timeFilter, setTimeFilter] = useState<'upcoming' | 'all' | 'past'>('upcoming');

  useEffect(() => {
    let active = true;
    fetchPublicAgenda().then((data) => {
      if (!active) return;
      setItems(data);
      setLoading(false);
    });
    return () => {
      active = false;
    };
  }, []);

  const todayStr = new Date().toISOString().slice(0, 10);

  const filtered = useMemo(() => {
    return items.filter((item) => {
      const matchKat =
        selectedKategori === 'Semua' || item.kategori === selectedKategori;
      const isUpcoming = item.tanggal >= todayStr;
      const matchTime =
        timeFilter === 'all' ||
        (timeFilter === 'upcoming' && isUpcoming) ||
        (timeFilter === 'past' && !isUpcoming);
      return matchKat && matchTime;
    });
  }, [items, selectedKategori, timeFilter, todayStr]);

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-8">
        <span className="inline-block rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700">
          Jadwal & Kegiatan
        </span>
        <h1 className="mt-2 text-2xl font-extrabold text-slate-900 sm:text-3xl">
          Agenda Desa Karangresik
        </h1>
        <p className="mt-1.5 text-sm text-slate-600">
          Pantau jadwal kegiatan rutin warga, Posyandu, musyawarah desa, kerja bakti,
          hingga jadwal penyaluran bantuan.
        </p>
      </div>

      {/* Filter Waktu & Kategori */}
      <div className="mb-6 space-y-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="flex flex-wrap gap-2">
          {(
            [
              { key: 'upcoming', label: 'Akan Datang' },
              { key: 'all', label: 'Semua Jadwal' },
              { key: 'past', label: 'Sudah Lewat' },
            ] as const
          ).map((tab) => (
            <button
              key={tab.key}
              type="button"
              onClick={() => setTimeFilter(tab.key)}
              className={`rounded-xl px-4 py-2 text-xs font-semibold transition-colors ${
                timeFilter === tab.key
                  ? 'bg-slate-900 text-white'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap gap-1.5">
          {KATEGORI_OPTIONS.map((kat) => (
            <button
              key={kat}
              type="button"
              onClick={() => setSelectedKategori(kat)}
              className={`rounded-full px-3.5 py-1 text-xs font-semibold transition-colors ${
                selectedKategori === kat
                  ? 'bg-emerald-700 text-white'
                  : 'bg-slate-100 text-slate-600 hover:bg-emerald-50 hover:text-emerald-800'
              }`}
            >
              {kat}
            </button>
          ))}
        </div>
      </div>

      {/* Daftar Agenda */}
      {loading ? (
        <TableRowSkeleton rows={4} />
      ) : filtered.length === 0 ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-12 text-center">
          <Calendar className="mx-auto h-10 w-10 text-slate-300" />
          <p className="mt-3 text-sm font-semibold text-slate-700">
            Belum ada agenda pada filter ini.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {filtered.map((item) => {
            const badge = getDateBadge(item.tanggal);
            const isPast = item.tanggal < todayStr;
            return (
              <article
                key={item.id}
                className={`flex flex-col gap-4 rounded-2xl border bg-white p-5 shadow-sm sm:flex-row sm:items-start ${
                  isPast ? 'border-slate-200 opacity-75' : 'border-slate-200'
                }`}
              >
                {/* Badge Tanggal */}
                <div
                  className={`flex w-20 shrink-0 flex-col items-center justify-center rounded-xl py-2.5 text-center ${
                    isPast
                      ? 'bg-slate-100 text-slate-500'
                      : 'bg-emerald-700 text-white'
                  }`}
                >
                  <span className="text-2xl font-extrabold leading-none">
                    {badge.day}
                  </span>
                  <span className="mt-1 text-xs font-semibold uppercase">
                    {badge.month}
                  </span>
                  <span className="text-[10px] opacity-80">{badge.year}</span>
                </div>

                <div className="flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-full bg-amber-50 px-2.5 py-0.5 text-xs font-semibold text-amber-700">
                      {item.kategori}
                    </span>
                    {isPast && (
                      <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-medium text-slate-500">
                        Selesai
                      </span>
                    )}
                  </div>
                  <h2 className="mt-2 text-lg font-bold text-slate-900">
                    {item.judul}
                  </h2>
                  {item.deskripsi && (
                    <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
                      {item.deskripsi}
                    </p>
                  )}
                  <div className="mt-3 flex flex-wrap gap-x-5 gap-y-1.5 text-xs text-slate-500">
                    {item.waktu && (
                      <span className="inline-flex items-center gap-1.5">
                        <Clock className="h-3.5 w-3.5 text-emerald-700" />
                        {item.waktu}
                      </span>
                    )}
                    {item.lokasi && (
                      <span className="inline-flex items-center gap-1.5">
                        <MapPin className="h-3.5 w-3.5 text-emerald-700" />
                        {item.lokasi}
                      </span>
                    )}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
