import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Calendar, Clock, Newspaper, Search } from 'lucide-react';
import { CardSkeleton } from '../../components/common/Skeleton';
import { usePageMeta } from '../../hooks/usePageMeta';
import { fetchPublishedBerita } from '../../lib/publicData';
import type { Berita } from '../../types/database';
import {
  estimateReadingMinutes,
  stripArticleMarkup,
} from '../../utils/articleContent';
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

  const showLead =
    selectedKategori === 'Semua' && !searchQuery.trim() && filtered.length > 0;
  const leadArticle = showLead ? filtered[0] : null;
  const restArticles = showLead ? filtered.slice(1) : filtered;

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      {/* Masthead Editorial */}
      <div className="mb-8 border-b-2 border-forest-900 pb-6">
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-ochre-700">
          Warta Resmi Pemerintah Desa
        </p>
        <div className="mt-2 flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
          <h1 className="font-serif text-3xl font-semibold text-ink sm:text-4xl lg:text-5xl">
            Berita &amp; Kegiatan Desa
          </h1>
          <p className="max-w-md text-sm text-ink-muted">
            Liputan kegiatan pembangunan, pengumuman resmi, dan kabar warga Desa
            Karangresik, Kec. Jamanis.
          </p>
        </div>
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
            placeholder="Cari judul atau isi berita..."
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
        <div className="space-y-10">
          {/* Berita Utama (Lead Story) */}
          {leadArticle && (
            <Link
              to={`/berita/${leadArticle.slug}`}
              className="group grid overflow-hidden rounded-2xl border border-paper-line bg-white transition-colors hover:border-forest-200 lg:grid-cols-12"
            >
              <div className="relative aspect-[16/10] w-full bg-paper-warm lg:col-span-7 lg:aspect-auto lg:min-h-[340px]">
                {leadArticle.gambar_url ? (
                  <img
                    src={leadArticle.gambar_url}
                    alt={leadArticle.judul}
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                  />
                ) : (
                  <div className="flex h-full w-full flex-col items-center justify-center bg-contour text-forest-700/40">
                    <Newspaper className="h-12 w-12" />
                  </div>
                )}
                <span className="absolute left-4 top-4 rounded-md bg-ochre-600 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-white">
                  Berita Utama
                </span>
              </div>

              <div className="flex flex-col justify-between p-6 sm:p-8 lg:col-span-5">
                <div>
                  <div className="flex flex-wrap items-center gap-2 text-xs text-ink-subtle">
                    <span className="font-semibold uppercase tracking-wider text-forest-700">
                      {leadArticle.kategori}
                    </span>
                    <span>•</span>
                    <span className="font-mono">
                      {formatTanggal(leadArticle.created_at)}
                    </span>
                    <span>•</span>
                    <span className="inline-flex items-center gap-1">
                      <Clock className="h-3.5 w-3.5" />
                      {estimateReadingMinutes(leadArticle.konten)} menit baca
                    </span>
                  </div>

                  <h2 className="mt-3 font-serif text-2xl font-semibold leading-snug text-ink group-hover:text-forest-800 sm:text-3xl">
                    {leadArticle.judul}
                  </h2>

                  <p className="mt-3 line-clamp-4 text-sm leading-relaxed text-ink-muted">
                    {stripArticleMarkup(leadArticle.konten)}
                  </p>
                </div>

                <span className="mt-6 inline-flex items-center gap-1.5 text-sm font-semibold text-forest-700">
                  Baca selengkapnya
                  <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                </span>
              </div>
            </Link>
          )}

          {/* Grid Artikel Lainnya */}
          {restArticles.length > 0 && (
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {restArticles.map((item) => (
                <Link
                  key={item.id}
                  to={`/berita/${item.slug}`}
                  className="group flex flex-col overflow-hidden rounded-2xl border border-paper-line bg-white transition-colors hover:border-forest-200"
                >
                  <div className="relative aspect-[16/10] w-full overflow-hidden bg-paper-warm">
                    {item.gambar_url ? (
                      <img
                        src={item.gambar_url}
                        alt={item.judul}
                        loading="lazy"
                        className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                      />
                    ) : (
                      <div className="flex h-full w-full flex-col items-center justify-center bg-contour text-forest-700/45">
                        <Newspaper className="h-10 w-10" />
                      </div>
                    )}
                    <span className="absolute left-3 top-3 rounded-md bg-forest-900/90 px-2.5 py-0.5 text-xs font-semibold text-white">
                      {item.kategori}
                    </span>
                  </div>

                  <div className="flex flex-1 flex-col p-5">
                    <div className="flex flex-wrap items-center gap-2 font-mono text-xs text-ink-subtle">
                      <span className="inline-flex items-center gap-1">
                        <Calendar className="h-3.5 w-3.5" />
                        {formatTanggal(item.created_at)}
                      </span>
                      <span>•</span>
                      <span>{estimateReadingMinutes(item.konten)} mnt baca</span>
                    </div>

                    <h2 className="mt-2.5 line-clamp-2 font-serif text-xl font-semibold leading-snug text-ink group-hover:text-forest-800">
                      {item.judul}
                    </h2>

                    <p className="mt-2.5 line-clamp-3 flex-1 text-sm leading-relaxed text-ink-muted">
                      {stripArticleMarkup(item.konten)}
                    </p>

                    <span className="mt-4 inline-flex items-center gap-1 border-t border-paper-line pt-3 text-xs font-semibold text-forest-700">
                      Baca artikel
                      <ArrowRight className="h-3.5 w-3.5" />
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
