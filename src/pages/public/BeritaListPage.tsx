import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Calendar, Newspaper, Search } from 'lucide-react';
import { CardSkeleton } from '../../components/common/Skeleton';
import { usePageMeta } from '../../hooks/usePageMeta';
import { fetchPublishedBerita } from '../../lib/publicData';
import type { Berita } from '../../types/database';
import { formatTanggal } from '../../utils/formatters';

export function BeritaListPage() {
  usePageMeta(
    'Berita & Kegiatan',
    'Kabar terbaru, pengumuman resmi, dan dokumentasi kegiatan Pemerintah Desa Karangresik.'
  );

  const [loading, setLoading] = useState(true);
  const [beritaList, setBeritaList] = useState<Berita[]>([]);
  const [selectedKategori, setSelectedKategori] = useState('Semua');
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    let active = true;
    fetchPublishedBerita().then((data) => {
      if (!active) return;
      setBeritaList(data);
      setLoading(false);
    });
    return () => {
      active = false;
    };
  }, []);

  const kategoriOptions = useMemo(() => {
    return ['Semua', ...Array.from(new Set(beritaList.map((b) => b.kategori)))];
  }, [beritaList]);

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return beritaList.filter((item) => {
      const matchKat =
        selectedKategori === 'Semua' || item.kategori === selectedKategori;
      const matchQuery =
        !q ||
        item.judul.toLowerCase().includes(q) ||
        item.konten.toLowerCase().includes(q);
      return matchKat && matchQuery;
    });
  }, [beritaList, selectedKategori, searchQuery]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-8 border-b border-paper-line pb-6">
        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-forest-700">
          Warta &amp; Publikasi
        </p>
        <h1 className="mt-1.5 font-serif text-3xl font-semibold text-ink sm:text-4xl">
          Berita &amp; Kegiatan Desa Karangresik
        </h1>
        <p className="mt-2 text-sm text-ink-muted">
          Dokumentasi kegiatan pembangunan, pengumuman resmi, dan kabar terbaru
          dari Pemerintah Desa Karangresik.
        </p>
      </div>

      {/* Filter & Pencarian */}
      <div className="mb-8 flex flex-col gap-3 rounded-2xl border border-paper-line bg-white p-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap gap-2">
          {kategoriOptions.map((kat) => (
            <button
              key={kat}
              type="button"
              onClick={() => setSelectedKategori(kat)}
              className={`rounded-lg px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                selectedKategori === kat
                  ? 'bg-forest-700 text-white'
                  : 'bg-paper text-ink-muted hover:bg-paper-warm hover:text-ink'
              }`}
            >
              {kat}
            </button>
          ))}
        </div>
        <div className="relative w-full sm:w-72">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-subtle" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Cari berita..."
            className="w-full rounded-xl border border-paper-line bg-paper/40 py-2 pl-9 pr-3 text-sm text-ink placeholder:text-ink-subtle focus:border-forest-700 focus:bg-white focus:outline-none focus:ring-2 focus:ring-forest-700/15"
          />
        </div>
      </div>

      {loading ? (
        <CardSkeleton count={6} />
      ) : filtered.length === 0 ? (
        <div className="rounded-2xl border border-paper-line bg-white p-12 text-center">
          <Newspaper className="mx-auto h-10 w-10 text-ink-subtle/50" />
          <p className="mt-3 text-sm font-semibold text-ink">
            Berita tidak ditemukan.
          </p>
        </div>
      ) : (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {filtered.map((item) => (
            <Link
              key={item.id}
              to={`/berita/${item.slug}`}
              className="group flex flex-col overflow-hidden rounded-2xl border border-paper-line bg-white transition-colors hover:border-forest-200"
            >
              <div className="relative h-48 w-full bg-paper-warm">
                {item.gambar_url ? (
                  <img
                    src={item.gambar_url}
                    alt={item.judul}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="flex h-full w-full flex-col items-center justify-center bg-contour text-forest-700/45">
                    <Newspaper className="h-10 w-10" />
                    <span className="mt-1.5 font-serif text-xs italic text-ink-muted">
                      Warta Desa Karangresik
                    </span>
                  </div>
                )}
                <span className="absolute left-3 top-3 rounded-md bg-forest-900 px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wider text-white">
                  {item.kategori}
                </span>
              </div>
              <div className="flex flex-1 flex-col p-5">
                <p className="flex items-center gap-1.5 font-mono text-xs text-ink-subtle">
                  <Calendar className="h-3.5 w-3.5" />
                  {formatTanggal(item.created_at)}
                </p>
                <h2 className="mt-2 line-clamp-2 font-serif text-xl font-semibold leading-snug text-ink group-hover:text-forest-800">
                  {item.judul}
                </h2>
                <p className="mt-2 line-clamp-3 flex-1 text-sm leading-relaxed text-ink-muted">
                  {item.konten}
                </p>
                <span className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-forest-700">
                  Baca selengkapnya
                  <ArrowRight className="h-3.5 w-3.5" />
                </span>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
