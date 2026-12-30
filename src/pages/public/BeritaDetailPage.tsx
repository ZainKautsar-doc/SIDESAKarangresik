import { useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  Calendar,
  Check,
  ChevronLeft,
  ChevronRight,
  Clock,
  FileText,
  Images,
  ListTree,
  MessageCircle,
  Newspaper,
  Phone,
  Share2,
  Store,
  User,
  X,
  ZoomIn,
} from 'lucide-react';
import { usePageMeta } from '../../hooks/usePageMeta';
import {
  fetchBeritaBySlug,
  fetchPublicAgenda,
  fetchPublishedBerita,
} from '../../lib/publicData';
import type { Agenda, Berita } from '../../types/database';
import {
  ArticleBody,
  estimateReadingMinutes,
  extractArticleHeadings,
  extractArticleImages,
  stripArticleMarkup,
} from '../../utils/articleContent';
import { formatTanggal } from '../../utils/formatters';

export function BeritaDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const [loading, setLoading] = useState(true);
  const [berita, setBerita] = useState<Berita | null>(null);
  const [latestNews, setLatestNews] = useState<Berita[]>([]);
  const [agendaList, setAgendaList] = useState<Agenda[]>([]);
  const [copied, setCopied] = useState(false);
  const [readProgress, setReadProgress] = useState(0);
  const [lightboxIdx, setLightboxIdx] = useState<number | null>(null);
  const touchStartXRef = useRef<number | null>(null);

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
      fetchPublicAgenda(),
    ]).then(([detail, allNews, allAgenda]) => {
      if (!active) return;
      setBerita(detail);
      setLatestNews(allNews.filter((b) => b.slug !== slug).slice(0, 4));
      setAgendaList(allAgenda.slice(0, 3));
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

  const headings = useMemo(
    () => (berita ? extractArticleHeadings(berita.konten) : []),
    [berita]
  );

  const galleryPhotos = useMemo(
    () => (Array.isArray(berita?.galeri_urls) ? berita.galeri_urls.filter(Boolean) : []),
    [berita]
  );

  const allLightboxPhotos = useMemo(() => {
    const list: string[] = [];
    if (berita?.gambar_url) list.push(berita.gambar_url);
    if (berita?.konten) {
      for (const url of extractArticleImages(berita.konten)) {
        if (!list.includes(url)) list.push(url);
      }
    }
    for (const url of galleryPhotos) {
      if (!list.includes(url)) list.push(url);
    }
    return list;
  }, [berita?.gambar_url, berita?.konten, galleryPhotos]);

  useEffect(() => {
    if (lightboxIdx === null) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    function onKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape') {
        setLightboxIdx(null);
      } else if (e.key === 'ArrowRight' && allLightboxPhotos.length > 1) {
        setLightboxIdx((prev) =>
          prev === null ? null : (prev + 1) % allLightboxPhotos.length
        );
      } else if (e.key === 'ArrowLeft' && allLightboxPhotos.length > 1) {
        setLightboxIdx((prev) =>
          prev === null
            ? null
            : (prev - 1 + allLightboxPhotos.length) % allLightboxPhotos.length
        );
      }
    }

    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [lightboxIdx, allLightboxPhotos.length]);

  function openPhotoInLightbox(url: string) {
    const idx = allLightboxPhotos.indexOf(url);
    if (idx !== -1) setLightboxIdx(idx);
  }

  useEffect(() => {
    if (lightboxIdx === null || galleryPhotos.length === 0) return;
    function handleKey(e: KeyboardEvent) {
      if (e.key === 'Escape') setLightboxIdx(null);
      if (e.key === 'ArrowRight') {
        setLightboxIdx((prev) =>
          prev === null ? null : (prev + 1) % galleryPhotos.length
        );
      }
      if (e.key === 'ArrowLeft') {
        setLightboxIdx((prev) =>
          prev === null
            ? null
            : (prev - 1 + galleryPhotos.length) % galleryPhotos.length
        );
      }
    }
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [lightboxIdx, galleryPhotos.length]);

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
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-10 lg:grid-cols-12">
          <div className="animate-pulse space-y-5 lg:col-span-8">
            <div className="h-4 w-40 rounded bg-paper-warm" />
            <div className="h-10 w-full rounded bg-paper-warm" />
            <div className="h-72 w-full rounded-2xl bg-paper-warm" />
            <div className="h-4 w-full rounded bg-paper-warm" />
            <div className="h-4 w-5/6 rounded bg-paper-warm" />
          </div>
          <div className="hidden animate-pulse space-y-4 lg:col-span-4 lg:block">
            <div className="h-48 rounded-2xl bg-paper-warm" />
            <div className="h-40 rounded-2xl bg-paper-warm" />
          </div>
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
  const currentUrl =
    typeof window !== 'undefined' ? window.location.href : '';
  const shareText = `${berita.judul} — Desa Karangresik`;
  const waShareUrl = `https://wa.me/?text=${encodeURIComponent(
    `${berita.judul}\n\nBaca selengkapnya di SIDESA Karangresik:\n${currentUrl}`
  )}`;
  const fbShareUrl = `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(
    currentUrl
  )}`;
  const xShareUrl = `https://twitter.com/intent/tweet?text=${encodeURIComponent(
    shareText
  )}&url=${encodeURIComponent(currentUrl)}`;
  const tgShareUrl = `https://t.me/share/url?url=${encodeURIComponent(
    currentUrl
  )}&text=${encodeURIComponent(shareText)}`;

  const canNativeShare =
    typeof navigator !== 'undefined' && typeof navigator.share === 'function';

  async function handleNativeShare() {
    if (!canNativeShare || !berita) return;
    try {
      await navigator.share({
        title: berita.judul,
        text: shareText,
        url: currentUrl,
      });
    } catch {
      // Abaikan jika pengguna membatalkan dialog share
    }
  }

  return (
    <>
      {/* Reading Progress Bar via Portal agar selalu menempel di puncak layar */}
      {createPortal(
        <div
          aria-hidden="true"
          className="pointer-events-none fixed left-0 top-0 z-50 h-1 bg-ochre-600 transition-all duration-150"
          style={{ width: `${readProgress}%` }}
        />,
        document.body
      )}

      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
        <div className="grid items-start gap-8 lg:grid-cols-12 lg:gap-10">
          {/* ==========================================================
              KOLOM KIRI (8 KOLOM): ARTIKEL UTAMA
          ========================================================== */}
          <article className="rounded-2xl border border-paper-line bg-white p-6 sm:p-9 lg:col-span-8">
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

              <h1 className="mt-3 font-serif text-3xl font-semibold leading-[1.18] text-ink sm:text-4xl">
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

                <div className="flex flex-wrap items-center gap-1.5">
                  <a
                    href={waShareUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    title="Bagikan ke WhatsApp"
                    className="inline-flex items-center gap-1.5 rounded-lg bg-green-700 px-2.5 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-green-800"
                  >
                    <MessageCircle className="h-3.5 w-3.5" />
                    <span className="hidden sm:inline">WhatsApp</span>
                  </a>
                  <a
                    href={fbShareUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    title="Bagikan ke Facebook"
                    aria-label="Bagikan ke Facebook"
                    className="inline-flex items-center gap-1.5 rounded-lg bg-[#1877F2] px-2.5 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-[#166FE5]"
                  >
                    <svg className="h-3.5 w-3.5 fill-current" viewBox="0 0 24 24" aria-hidden="true">
                      <path d="M22 12c0-5.523-4.477-10-10-10S2 6.477 2 12c0 4.991 3.657 9.128 8.438 9.878v-6.987h-2.54V12h2.54V9.797c0-2.506 1.492-3.89 3.777-3.89 1.094 0 2.238.195 2.238.195v2.46h-1.26c-1.243 0-1.63.771-1.63 1.562V12h2.773l-.443 2.89h-2.33v6.988C18.343 21.128 22 16.991 22 12z" />
                    </svg>
                    <span className="hidden sm:inline">Facebook</span>
                  </a>
                  <a
                    href={xShareUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    title="Bagikan ke X (Twitter)"
                    aria-label="Bagikan ke X"
                    className="inline-flex items-center gap-1.5 rounded-lg bg-neutral-900 px-2.5 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-neutral-800"
                  >
                    <svg className="h-3.5 w-3.5 fill-current" viewBox="0 0 24 24" aria-hidden="true">
                      <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
                    </svg>
                  </a>
                  <a
                    href={tgShareUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    title="Bagikan ke Telegram"
                    aria-label="Bagikan ke Telegram"
                    className="inline-flex items-center gap-1.5 rounded-lg bg-[#229ED9] px-2.5 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-[#1E8EC3]"
                  >
                    <svg className="h-3.5 w-3.5 fill-current" viewBox="0 0 24 24" aria-hidden="true">
                      <path d="M11.944 0A12 12 0 0 0 0 12a12 12 0 0 0 12 12 12 12 0 0 0 12-12A12 12 0 0 0 12 0a12 12 0 0 0-.056 0zm4.962 7.224c.1-.002.321.023.465.14a.506.506 0 0 1 .171.325c.016.093.036.306.02.472-.18 1.898-.962 6.502-1.36 8.627-.168.9-.499 1.201-.82 1.23-.696.065-1.225-.46-1.9-.902-1.056-.693-1.653-1.124-2.678-1.8-1.185-.78-.417-1.21.258-1.91.177-.184 3.247-2.977 3.307-3.23.007-.032.014-.15-.056-.212s-.174-.041-.249-.024c-.106.024-1.793 1.14-5.061 3.345-.48.33-.913.49-1.302.48-.428-.008-1.252-.241-1.865-.44-.752-.245-1.349-.374-1.297-.789.027-.216.325-.437.893-.663 3.498-1.524 5.83-2.529 6.998-3.014 3.332-1.386 4.025-1.627 4.476-1.635z" />
                    </svg>
                  </a>
                  {canNativeShare && (
                    <button
                      type="button"
                      onClick={handleNativeShare}
                      title="Bagikan ke aplikasi lain"
                      className="inline-flex items-center gap-1.5 rounded-lg border border-paper-line bg-white px-2.5 py-1.5 text-xs font-semibold text-ink transition-colors hover:bg-paper"
                    >
                      <Share2 className="h-3.5 w-3.5 text-forest-700" />
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={handleCopyLink}
                    title="Salin tautan berita"
                    className="inline-flex items-center gap-1.5 rounded-lg border border-paper-line bg-paper/60 px-2.5 py-1.5 text-xs font-semibold text-ink transition-colors hover:bg-paper-warm"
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

            {/* Featured Figure (Klik untuk perbesar penuh) */}
            {berita.gambar_url && (
              <figure className="my-7">
                <button
                  type="button"
                  onClick={() => openPhotoInLightbox(berita.gambar_url!)}
                  className="group relative block w-full overflow-hidden rounded-2xl border border-paper-line bg-paper-warm text-left"
                  aria-label="Perbesar foto sampul berita"
                >
                  <img
                    src={berita.gambar_url}
                    alt={berita.judul}
                    className="max-h-[460px] w-full object-cover transition-transform duration-300 group-hover:scale-[1.015]"
                  />
                  <span className="absolute bottom-3 right-3 inline-flex items-center gap-1.5 rounded-full bg-forest-900/75 px-3 py-1.5 text-xs font-semibold text-white backdrop-blur-sm transition-opacity group-hover:bg-forest-900/90">
                    <ZoomIn className="h-3.5 w-3.5" />
                    Lihat Penuh
                  </span>
                </button>
                <figcaption className="mt-2.5 text-xs italic text-ink-subtle">
                  Dokumentasi: {berita.judul} — Pemerintah Desa Karangresik, Kec.
                  Jamanis.
                </figcaption>
              </figure>
            )}

            {/* Editorial Body */}
            <div className="mt-7">
              <ArticleBody
                content={berita.konten}
                onImageClick={openPhotoInLightbox}
              />
            </div>

            {/* Galeri Dokumentasi Tambahan */}
            {galleryPhotos.length > 0 && (
              <section className="mt-10 border-t border-paper-line pt-7">
                <div className="flex items-center gap-2">
                  <Images className="h-4 w-4 text-forest-700" />
                  <h2 className="font-serif text-xl font-semibold text-ink">
                    Dokumentasi Foto Lainnya ({galleryPhotos.length})
                  </h2>
                </div>
                <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3">
                  {galleryPhotos.map((url, idx) => (
                    <button
                      key={`${url}-${idx}`}
                      type="button"
                      onClick={() => openPhotoInLightbox(url)}
                      className="group relative aspect-[4/3] overflow-hidden rounded-xl border border-paper-line bg-paper-warm"
                      aria-label={`Perbesar foto dokumentasi ${idx + 1}`}
                    >
                      <img
                        src={url}
                        alt={`Dokumentasi ${berita.judul} ${idx + 1}`}
                        loading="lazy"
                        className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                      />
                      <span className="absolute bottom-2 right-2 flex h-7 w-7 items-center justify-center rounded-full bg-black/55 text-white opacity-90 backdrop-blur-xs transition-opacity group-hover:opacity-100">
                        <ZoomIn className="h-3.5 w-3.5" />
                      </span>
                    </button>
                  ))}
                </div>
              </section>
            )}

            {/* Article Footer */}
            <footer className="mt-10 flex flex-wrap items-center justify-between gap-4 border-t border-paper-line pt-6">
              <Link
                to="/berita"
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-forest-700 hover:text-forest-900"
              >
                <ArrowLeft className="h-4 w-4" />
                Kembali ke Indeks Berita
              </Link>
              <div className="flex flex-wrap items-center gap-2 text-xs text-ink-subtle">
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
                <a
                  href={fbShareUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-semibold text-[#1877F2] hover:underline"
                >
                  Facebook
                </a>
                <span>•</span>
                <a
                  href={xShareUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-semibold text-ink hover:underline"
                >
                  X
                </a>
                <span>•</span>
                <a
                  href={tgShareUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-semibold text-[#229ED9] hover:underline"
                >
                  Telegram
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

          {/* ==========================================================
              KOLOM KANAN (4 KOLOM): SIDEBAR EDITORIAL STICKY
          ========================================================== */}
          <aside className="space-y-6 lg:sticky lg:top-24 lg:col-span-4">
            {/* Widget 1: Daftar Isi Artikel (otomatis jika ada ## Subjudul) */}
            {headings.length > 0 && (
              <div className="rounded-2xl border border-paper-line bg-white p-5">
                <div className="flex items-center gap-2 border-b border-paper-line pb-3">
                  <ListTree className="h-4 w-4 text-forest-700" />
                  <h2 className="font-serif text-base font-semibold text-ink">
                    Daftar Isi Artikel
                  </h2>
                </div>
                <ul className="mt-3 space-y-2 text-xs">
                  {headings.map((h, idx) => (
                    <li key={h.id}>
                      <a
                        href={`#${h.id}`}
                        className="flex items-start gap-2 rounded-lg px-2 py-1.5 text-ink-muted transition-colors hover:bg-forest-50 hover:text-forest-800"
                      >
                        <span className="font-mono font-semibold text-ochre-700">
                          {String(idx + 1).padStart(2, '0')}
                        </span>
                        <span className="leading-snug">{h.text}</span>
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* Widget 2: Berita Terbaru (Mini List) */}
            {latestNews.length > 0 && (
              <div className="rounded-2xl border border-paper-line bg-white p-5">
                <div className="flex items-center justify-between border-b border-paper-line pb-3">
                  <h2 className="font-serif text-base font-semibold text-ink">
                    Berita Terbaru
                  </h2>
                  <Link
                    to="/berita"
                    className="text-xs font-semibold text-forest-700 hover:underline"
                  >
                    Semua &rarr;
                  </Link>
                </div>
                <div className="mt-4 space-y-4">
                  {latestNews.map((item) => (
                    <Link
                      key={item.id}
                      to={`/berita/${item.slug}`}
                      className="group flex gap-3"
                    >
                      <div className="h-16 w-20 shrink-0 overflow-hidden rounded-lg bg-paper-warm">
                        {item.gambar_url ? (
                          <img
                            src={item.gambar_url}
                            alt={item.judul}
                            loading="lazy"
                            className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                          />
                        ) : (
                          <div className="flex h-full w-full items-center justify-center bg-contour text-forest-700/40">
                            <Newspaper className="h-5 w-5" />
                          </div>
                        )}
                      </div>
                      <div className="min-w-0 flex-1">
                        <span className="text-xs font-semibold text-ochre-700">
                          {item.kategori}
                        </span>
                        <h3 className="mt-0.5 line-clamp-2 font-serif text-sm font-semibold leading-snug text-ink group-hover:text-forest-800">
                          {item.judul}
                        </h3>
                        <p className="mt-1 font-mono text-xs text-ink-subtle">
                          {formatTanggal(item.created_at)}
                        </p>
                      </div>
                    </Link>
                  ))}
                </div>
              </div>
            )}

            {/* Widget 3: Agenda Desa Terdekat */}
            {agendaList.length > 0 && (
              <div className="rounded-2xl border border-paper-line bg-white p-5">
                <div className="flex items-center justify-between border-b border-paper-line pb-3">
                  <span className="inline-flex items-center gap-1.5 font-serif text-base font-semibold text-ink">
                    <Calendar className="h-4 w-4 text-forest-700" />
                    Agenda Terdekat
                  </span>
                  <Link
                    to="/agenda"
                    className="text-xs font-semibold text-forest-700 hover:underline"
                  >
                    Jadwal &rarr;
                  </Link>
                </div>
                <div className="mt-3.5 space-y-3">
                  {agendaList.map((ag) => (
                    <Link
                      key={ag.id}
                      to="/agenda"
                      className="block rounded-xl border border-paper-line bg-paper/40 p-3 transition-colors hover:border-forest-200 hover:bg-forest-50/40"
                    >
                      <span className="font-mono text-xs font-semibold text-ochre-700">
                        {formatTanggal(ag.tanggal)}
                      </span>
                      <p className="mt-0.5 line-clamp-2 text-xs font-semibold text-ink">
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
            )}

            {/* Widget 4: Pintasan Layanan & Kontak Darurat */}
            <div className="rounded-2xl bg-forest-900 p-5 text-white">
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-ochre-100">
                Layanan Warga
              </p>
              <h2 className="mt-1 font-serif text-lg font-semibold text-white">
                Akses Cepat Desa Karangresik
              </h2>
              <div className="mt-4 space-y-2">
                <Link
                  to="/layanan"
                  className="flex items-center justify-between rounded-xl bg-white/10 px-3.5 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-white/20"
                >
                  <span className="inline-flex items-center gap-2">
                    <FileText className="h-4 w-4 text-ochre-100" />
                    Panduan Layanan Surat
                  </span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
                <Link
                  to="/umkm"
                  className="flex items-center justify-between rounded-xl bg-white/10 px-3.5 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-white/20"
                >
                  <span className="inline-flex items-center gap-2">
                    <Store className="h-4 w-4 text-ochre-100" />
                    Direktori UMKM Warga
                  </span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
                <Link
                  to="/kontak"
                  className="flex items-center justify-between rounded-xl bg-ochre-600 px-3.5 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-ochre-700"
                >
                  <span className="inline-flex items-center gap-2">
                    <Phone className="h-4 w-4" />
                    Kontak Darurat 24 Jam
                  </span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </div>
          </aside>
        </div>
      </div>

      {/* Lightbox Fullscreen Responsif (Portal ke document.body agar selalu penuh 100dvh) */}
      {lightboxIdx !== null &&
        allLightboxPhotos[lightboxIdx] &&
        createPortal(
          <div
            className="fixed inset-0 z-[100] flex h-[100dvh] w-screen flex-col bg-black/95 text-white backdrop-blur-sm"
            onClick={() => setLightboxIdx(null)}
            onTouchStart={(e) => {
              touchStartXRef.current = e.touches[0].clientX;
            }}
            onTouchEnd={(e) => {
              if (
                touchStartXRef.current === null ||
                allLightboxPhotos.length <= 1
              )
                return;
              const delta = e.changedTouches[0].clientX - touchStartXRef.current;
              touchStartXRef.current = null;
              if (Math.abs(delta) < 45) return;
              if (delta < 0) {
                setLightboxIdx((lightboxIdx + 1) % allLightboxPhotos.length);
              } else {
                setLightboxIdx(
                  (lightboxIdx - 1 + allLightboxPhotos.length) %
                    allLightboxPhotos.length
                );
              }
            }}
            role="dialog"
            aria-modal="true"
            aria-label="Pratinjau foto berita"
          >
            {/* Top Bar */}
            <div
              className="flex shrink-0 items-center justify-between gap-3 px-4 py-3 sm:px-6"
              onClick={(e) => e.stopPropagation()}
            >
              <span className="rounded-full bg-white/10 px-3 py-1 font-mono text-xs font-semibold text-white/90">
                {lightboxIdx + 1} / {allLightboxPhotos.length}
              </span>
              <button
                type="button"
                onClick={() => setLightboxIdx(null)}
                className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-white/15 text-white transition-colors hover:bg-white/25"
                aria-label="Tutup pratinjau"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Middle Full-Fit Image Stage */}
            <div className="relative flex min-h-0 flex-1 items-center justify-center px-3 py-1 sm:px-16">
              {allLightboxPhotos.length > 1 && (
                <>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setLightboxIdx(
                        (lightboxIdx - 1 + allLightboxPhotos.length) %
                          allLightboxPhotos.length
                      );
                    }}
                    className="absolute left-2 z-20 inline-flex h-10 w-10 items-center justify-center rounded-full bg-black/60 text-white ring-1 ring-white/25 backdrop-blur-sm transition-colors hover:bg-black/80 sm:left-5 sm:h-11 sm:w-11"
                    aria-label="Foto sebelumnya"
                  >
                    <ChevronLeft className="h-5 w-5 sm:h-6 sm:w-6" />
                  </button>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setLightboxIdx(
                        (lightboxIdx + 1) % allLightboxPhotos.length
                      );
                    }}
                    className="absolute right-2 z-20 inline-flex h-10 w-10 items-center justify-center rounded-full bg-black/60 text-white ring-1 ring-white/25 backdrop-blur-sm transition-colors hover:bg-black/80 sm:right-5 sm:h-11 sm:w-11"
                    aria-label="Foto berikutnya"
                  >
                    <ChevronRight className="h-5 w-5 sm:h-6 sm:w-6" />
                  </button>
                </>
              )}

              <img
                src={allLightboxPhotos[lightboxIdx]}
                alt={`Dokumentasi ${berita.judul} ${lightboxIdx + 1}`}
                onClick={(e) => e.stopPropagation()}
                className="max-h-full max-w-full select-none rounded-lg object-contain shadow-2xl"
              />
            </div>

            {/* Bottom Caption Bar */}
            <div
              className="shrink-0 px-4 py-3 text-center sm:px-6"
              onClick={(e) => e.stopPropagation()}
            >
              <p className="mx-auto max-w-3xl truncate text-xs text-white/80 sm:text-sm">
                {berita.judul}
              </p>
              {allLightboxPhotos.length > 1 && (
                <p className="mt-1 text-[11px] text-white/50 sm:hidden">
                  Geser kiri/kanan untuk melihat foto lainnya
                </p>
              )}
            </div>
          </div>,
          document.body
        )}
    </>
  );
}
