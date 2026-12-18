import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Calendar,
  Check,
  Clock,
  MessageCircle,
  Newspaper,
  Share2,
  User,
} from 'lucide-react';
import { usePageMeta } from '../../hooks/usePageMeta';
import { fetchBeritaBySlug, fetchPublishedBerita } from '../../lib/publicData';
import type { Berita } from '../../types/database';
import {
  ArticleBody,
  estimateReadingMinutes,
  stripArticleMarkup,
} from '../../utils/articleContent';
import { formatTanggal } from '../../utils/formatters';

export function BeritaDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const [loading, setLoading] = useState(true);
  const [berita, setBerita] = useState<Berita | null>(null);
  const [related, setRelated] = useState<Berita[]>([]);
  const [copied, setCopied] = useState(false);
  const [readProgress, setReadProgress] = useState(0);

  usePageMeta(
    berita?.judul || 'Detail Berita',
    berita?.konten ? stripArticleMarkup(berita.konten).slice(0, 155) : undefined
  );

  useEffect(() => {
    let active = true;
    setLoading(true);
    Promise.all([
      slug ? fetchBeritaBySlug(slug) : Promise.resolve(null),
      fetchPublishedBerita(),
    ]).then(([detail, all]) => {
      if (!active) return;
      setBerita(detail);
      setRelated(all.filter((b) => b.slug !== slug).slice(0, 3));
      setLoading(false);
    });
    return () => {
      active = false;
    };
  }, [slug]);

  useEffect(() => {
    function onScroll() {
      const scrollTop = window.scrollY;
      const docHeight =
        document.documentElement.scrollHeight - window.innerHeight;
      if (docHeight <= 0) {
        setReadProgress(0);
      } else {
        setReadProgress(Math.min(100, Math.round((scrollTop / docHeight) * 100)));
      }
    }
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  async function handleCopyLink() {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2500);
    } catch {
      // Abaikan jika clipboard API tidak tersedia
    }
  }

  if (loading) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="animate-pulse space-y-5">
          <div className="h-4 w-40 rounded bg-paper-warm" />
          <div className="h-10 w-full rounded bg-paper-warm" />
          <div className="h-8 w-2/3 rounded bg-paper-warm" />
          <div className="h-72 w-full rounded-2xl bg-paper-warm" />
          <div className="h-4 w-full rounded bg-paper-warm" />
          <div className="h-4 w-5/6 rounded bg-paper-warm" />
        </div>
      </div>
    );
  }

  if (!berita) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16 text-center sm:px-6">
        <Newspaper className="mx-auto h-12 w-12 text-ink-subtle/50" />
        <h1 className="mt-4 font-serif text-2xl font-semibold text-ink">
          Artikel Tidak Ditemukan
        </h1>
        <p className="mt-2 text-sm text-ink-muted">
          Berita yang Anda cari mungkin telah dihapus atau belum dipublikasikan.
        </p>
        <Link
          to="/berita"
          className="mt-6 inline-flex items-center gap-2 rounded-xl bg-forest-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-forest-800"
        >
          <ArrowLeft className="h-4 w-4" />
          Kembali ke Berita &amp; Kegiatan
        </Link>
      </div>
    );
  }

  const readMinutes = estimateReadingMinutes(berita.konten);
  const waShareUrl = `https://wa.me/?text=${encodeURIComponent(
    `${berita.judul}\n\nBaca selengkapnya di SIDESA Karangresik:\n${window.location.href}`
  )}`;

  return (
    <>
      {/* Reading Progress Bar */}
      <div
        aria-hidden="true"
        className="fixed left-0 top-0 z-50 h-1 bg-ochre-600 transition-all duration-150"
        style={{ width: `${readProgress}%` }}
      />

      <div className="bg-white">
        {/* Editorial Article Container */}
        <article className="mx-auto max-w-3xl px-4 pb-14 pt-8 sm:px-6 sm:pt-12">
          {/* Breadcrumb */}
          <nav
            aria-label="Breadcrumb"
            className="flex flex-wrap items-center gap-2 text-xs text-ink-subtle"
          >
            <Link to="/" className="hover:text-forest-700">
              Beranda
            </Link>
            <span>/</span>
            <Link to="/berita" className="hover:text-forest-700">
              Berita
            </Link>
            <span>/</span>
            <span className="font-semibold text-forest-700">
              {berita.kategori}
            </span>
          </nav>

          {/* Headline */}
          <header className="mt-5">
            <span className="inline-block rounded-md bg-ochre-50 px-3 py-1 text-xs font-semibold uppercase tracking-[0.12em] text-ochre-700">
              {berita.kategori}
            </span>

            <h1 className="mt-3 font-serif text-3xl font-semibold leading-[1.18] text-ink sm:text-4xl lg:text-[2.55rem]">
              {berita.judul}
            </h1>

            {/* Byline & Metadata Bar */}
            <div className="mt-5 flex flex-wrap items-center justify-between gap-4 border-y border-paper-line py-3.5">
              <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-ink-muted">
                <span className="inline-flex items-center gap-1.5 font-semibold text-ink">
                  <User className="h-3.5 w-3.5 text-forest-700" />
                  Redaksi Desa Karangresik
                </span>
                <span className="inline-flex items-center gap-1.5 font-mono">
                  <Calendar className="h-3.5 w-3.5 text-forest-700" />
                  {formatTanggal(berita.created_at)}
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Clock className="h-3.5 w-3.5 text-forest-700" />
                  {readMinutes} menit baca
                </span>
              </div>

              <div className="flex items-center gap-2">
                <a
                  href={waShareUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-lg bg-green-700 px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-green-800"
                >
                  <MessageCircle className="h-3.5 w-3.5" />
                  WhatsApp
                </a>
                <button
                  type="button"
                  onClick={handleCopyLink}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-paper-line bg-paper/60 px-3 py-1.5 text-xs font-semibold text-ink transition-colors hover:bg-paper-warm"
                >
                  {copied ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-forest-700" />
                      Disalin
                    </>
                  ) : (
                    <>
                      <Share2 className="h-3.5 w-3.5" />
                      Salin Link
                    </>
                  )}
                </button>
              </div>
            </div>
          </header>

          {/* Featured Figure */}
          {berita.gambar_url && (
            <figure className="my-7">
              <div className="overflow-hidden rounded-2xl border border-paper-line bg-paper-warm">
                <img
                  src={berita.gambar_url}
                  alt={berita.judul}
                  className="max-h-[460px] w-full object-cover"
                />
              </div>
              <figcaption className="mt-2.5 text-xs italic text-ink-subtle">
                Dokumentasi: {berita.judul} — Pemerintah Desa Karangresik, Kec.
                Jamanis.
              </figcaption>
            </figure>
          )}

          {/* Editorial Body */}
          <div className="mt-7">
            <ArticleBody content={berita.konten} />
          </div>

          {/* Article Footer */}
          <footer className="mt-10 flex flex-wrap items-center justify-between gap-4 border-t border-paper-line pt-6">
            <Link
              to="/berita"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-forest-700 hover:text-forest-900"
            >
              <ArrowLeft className="h-4 w-4" />
              Kembali ke Indeks Berita
            </Link>
            <div className="flex items-center gap-2 text-xs text-ink-subtle">
              <span>Bagikan kabar ini:</span>
              <a
                href={waShareUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="font-semibold text-green-700 hover:underline"
              >
                WhatsApp
              </a>
              <span>•</span>
              <button
                type="button"
                onClick={handleCopyLink}
                className="font-semibold text-forest-700 hover:underline"
              >
                {copied ? 'Tautan Disalin' : 'Salin Tautan'}
              </button>
            </div>
          </footer>
        </article>
      </div>

      {/* Baca Juga (Related Articles) */}
      {related.length > 0 && (
        <section className="border-t border-paper-line bg-paper py-12">
          <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-ochre-700">
              Baca Juga
            </p>
            <h2 className="mt-1 font-serif text-2xl font-semibold text-ink">
              Berita Lainnya dari Desa Karangresik
            </h2>
            <div className="mt-5 grid gap-5 sm:grid-cols-3">
              {related.map((item) => (
                <Link
                  key={item.id}
                  to={`/berita/${item.slug}`}
                  className="group overflow-hidden rounded-2xl border border-paper-line bg-white transition-colors hover:border-forest-200"
                >
                  <div className="aspect-[16/10] w-full bg-paper-warm">
                    {item.gambar_url ? (
                      <img
                        src={item.gambar_url}
                        alt={item.judul}
                        loading="lazy"
                        className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                      />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center bg-contour text-forest-700/40">
                        <Newspaper className="h-8 w-8" />
                      </div>
                    )}
                  </div>
                  <div className="p-4">
                    <span className="text-xs font-semibold uppercase tracking-wider text-ochre-700">
                      {item.kategori}
                    </span>
                    <h3 className="mt-1 line-clamp-2 font-serif text-base font-semibold leading-snug text-ink group-hover:text-forest-800">
                      {item.judul}
                    </h3>
                    <p className="mt-2 font-mono text-xs text-ink-subtle">
                      {formatTanggal(item.created_at)}
                    </p>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}
    </>
  );
}
