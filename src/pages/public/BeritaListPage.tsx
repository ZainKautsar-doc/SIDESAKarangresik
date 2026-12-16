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
      <div className="mb-8">
        <span className="inline-block rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700">
          Publikasi & Kabar Desa
        </span>
        <h1 className="mt-2 text-2xl font-extrabold text-slate-900 sm:text-3xl">
          Berita & Kegiatan Desa Karangresik
        </h1>
        <p className="mt-1.5 text-sm text-slate-600">
          Dokumentasi kegiatan pembangunan, pengumuman resmi, dan kabar terbaru
          dari Pemerintah Desa Karangresik.
        </p>
      </div>

      {/* Filter & Pencarian */}
      <div className="mb-8 flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap gap-2">
          {kategoriOptions.map((kat) => (
            <button
              key={kat}
              type="button"
              onClick={() => setSelectedKategori(kat)}
              className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                selectedKategori === kat
                  ? 'bg-emerald-700 text-white'
                  : 'bg-slate-100 text-slate-700 hover:bg-emerald-50 hover:text-emerald-800'
              }`}
            >
              {kat}
            </button>
          ))}
        </div>
        <div className="relative w-full sm:w-72">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Cari berita..."
            className="w-full rounded-xl border border-slate-300 bg-white py-2 pl-9 pr-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-emerald-600 focus:outline-none focus:ring-2 focus:ring-emerald-600/20"
          />
        </div>
      </div>

      {loading ? (
        <CardSkeleton count={6} />
      ) : filtered.length === 0 ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-12 text-center">
          <Newspaper className="mx-auto h-10 w-10 text-slate-300" />
          <p className="mt-3 text-sm font-semibold text-slate-700">
            Berita tidak ditemukan.
          </p>
        </div>
      ) : (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {filtered.map((item) => (
            <Link
              key={item.id}
              to={`/berita/${item.slug}`}
              className="group flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition-all hover:-translate-y-0.5 hover:shadow-md"
            >
              <div className="relative h-48 w-full bg-gradient-to-br from-emerald-50 to-slate-100">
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
                <h2 className="mt-2 line-clamp-2 text-lg font-bold text-slate-900 group-hover:text-emerald-700 transition-colors">
                  {item.judul}
                </h2>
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
    </div>
  );
}
