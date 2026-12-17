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
      <div className="mb-8 border-b border-paper-line pb-6">
        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-forest-700">
          Kalender Warga
        </p>
        <h1 className="mt-1.5 font-serif text-3xl font-semibold text-ink sm:text-4xl">
          Agenda Desa Karangresik
        </h1>
        <p className="mt-2 text-sm text-ink-muted">
          Pantau jadwal kegiatan rutin warga, Posyandu, musyawarah desa, kerja bakti,
          hingga jadwal penyaluran bantuan.
        </p>
      </div>

      {/* Filter Waktu & Kategori */}
      <div className="mb-6 space-y-3 rounded-2xl border border-paper-line bg-white p-4">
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
              className={`rounded-lg px-4 py-2 text-xs font-semibold transition-colors ${
                timeFilter === tab.key
                  ? 'bg-ink text-white'
                  : 'bg-paper text-ink-muted hover:bg-paper-warm hover:text-ink'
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
              className={`rounded-md px-3.5 py-1 text-xs font-semibold transition-colors ${
                selectedKategori === kat
                  ? 'bg-forest-700 text-white'
                  : 'bg-paper text-ink-muted hover:bg-paper-warm hover:text-ink'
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
        <div className="rounded-2xl border border-paper-line bg-white p-12 text-center">
          <Calendar className="mx-auto h-10 w-10 text-ink-subtle/50" />
          <p className="mt-3 text-sm font-semibold text-ink">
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
                className={`flex flex-col gap-4 rounded-2xl border border-paper-line bg-white p-5 sm:flex-row sm:items-start ${
                  isPast ? 'opacity-70' : ''
                }`}
              >
                <div
                  className={`flex w-20 shrink-0 flex-col items-center justify-center rounded-xl py-2.5 text-center ${
                    isPast
                      ? 'bg-paper-warm text-ink-subtle'
                      : 'bg-forest-900 text-white'
                  }`}
                >
                  <span className="font-mono text-2xl font-bold leading-none">
                    {badge.day}
                  </span>
                  <span className="mt-1 text-xs font-semibold uppercase tracking-wider text-ochre-100">
                    {badge.month}
                  </span>
                  <span className="font-mono text-[10px] opacity-75">
                    {badge.year}
                  </span>
                </div>

                <div className="flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-md bg-ochre-50 px-2.5 py-0.5 text-xs font-semibold text-ochre-700">
                      {item.kategori}
                    </span>
                    {isPast && (
                      <span className="rounded-md bg-paper-warm px-2.5 py-0.5 text-[11px] font-medium text-ink-subtle">
                        Selesai
                      </span>
                    )}
                  </div>
                  <h2 className="mt-2 font-serif text-xl font-semibold text-ink">
                    {item.judul}
                  </h2>
                  {item.deskripsi && (
                    <p className="mt-1.5 text-sm leading-relaxed text-ink-muted">
                      {item.deskripsi}
                    </p>
                  )}
                  <div className="mt-3 flex flex-wrap gap-x-5 gap-y-1.5 text-xs text-ink-subtle">
                    {item.waktu && (
                      <span className="inline-flex items-center gap-1.5">
                        <Clock className="h-3.5 w-3.5 text-forest-700" />
                        {item.waktu}
                      </span>
                    )}
                    {item.lokasi && (
                      <span className="inline-flex items-center gap-1.5">
                        <MapPin className="h-3.5 w-3.5 text-forest-700" />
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
