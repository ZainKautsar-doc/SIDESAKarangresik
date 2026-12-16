import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Calendar, Check, Newspaper, Share2, Tag } from 'lucide-react';
import { fetchBeritaBySlug, fetchPublishedBerita } from '../../lib/publicData';
import { usePageMeta } from '../../hooks/usePageMeta';
import type { Berita } from '../../types/database';
import { formatTanggal } from '../../utils/formatters';

export function BeritaDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const [loading, setLoading] = useState(true);
  const [berita, setBerita] = useState<Berita | null>(null);
  const [related, setRelated] = useState<Berita[]>([]);
  const [copied, setCopied] = useState(false);

  usePageMeta(
    berita?.judul || 'Detail Berita',
    berita?.konten ? berita.konten.slice(0, 150) : undefined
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
      <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="animate-pulse space-y-4 rounded-2xl border border-slate-200 bg-white p-8">
          <div className="h-6 w-28 rounded-full bg-slate-200" />
          <div className="h-8 w-3/4 rounded bg-slate-200" />
          <div className="h-64 w-full rounded-xl bg-slate-100" />
          <div className="h-4 w-full rounded bg-slate-100" />
          <div className="h-4 w-5/6 rounded bg-slate-100" />
        </div>
      </div>
    );
  }

  if (!berita) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16 text-center sm:px-6">
        <Newspaper className="mx-auto h-12 w-12 text-slate-300" />
        <h1 className="mt-4 text-2xl font-bold text-slate-900">
          Artikel Tidak Ditemukan
        </h1>
        <p className="mt-2 text-sm text-slate-600">
          Berita yang Anda cari mungkin telah dihapus atau belum dipublikasikan.
        </p>
        <Link
          to="/berita"
          className="mt-6 inline-flex items-center gap-2 rounded-xl bg-emerald-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-emerald-800"
        >
          <ArrowLeft className="h-4 w-4" />
          Kembali ke Berita & Kegiatan
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6 lg:px-8">
      <Link
        to="/berita"
        className="inline-flex items-center gap-1.5 text-sm font-semibold text-emerald-700 hover:text-emerald-800"
      >
        <ArrowLeft className="h-4 w-4" />
        Kembali ke Berita & Kegiatan
      </Link>

      <article className="mt-4 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        {berita.gambar_url && (
          <div className="h-64 w-full bg-slate-100 sm:h-96">
            <img
              src={berita.gambar_url}
              alt={berita.judul}
              className="h-full w-full object-cover"
            />
          </div>
        )}

        <div className="p-6 sm:p-8">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-3 text-xs text-slate-500">
              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-3 py-1 font-semibold text-emerald-700">
                <Tag className="h-3 w-3" />
                {berita.kategori}
              </span>
              <span className="inline-flex items-center gap-1">
                <Calendar className="h-3.5 w-3.5" />
                {formatTanggal(berita.created_at)}
              </span>
            </div>

            <button
              type="button"
              onClick={handleCopyLink}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-600 transition-colors hover:bg-slate-50"
            >
              {copied ? (
                <>
                  <Check className="h-3.5 w-3.5 text-emerald-600" />
                  Tautan Disalin
                </>
              ) : (
                <>
                  <Share2 className="h-3.5 w-3.5" />
                  Bagikan
                </>
              )}
            </button>
          </div>

          <h1 className="mt-4 text-2xl font-extrabold leading-tight text-slate-900 sm:text-3xl">
            {berita.judul}
          </h1>

          <div className="mt-6 space-y-4 text-base leading-relaxed text-slate-700">
            {berita.konten
              .split(/\n+/)
              .filter((p) => p.trim().length > 0)
              .map((paragraph, idx) => (
                <p key={idx}>{paragraph}</p>
              ))}
          </div>
        </div>
      </article>

      {related.length > 0 && (
        <section className="mt-10">
          <h2 className="text-lg font-bold text-slate-900">Berita Lainnya</h2>
          <div className="mt-4 grid gap-4 sm:grid-cols-3">
            {related.map((item) => (
              <Link
                key={item.id}
                to={`/berita/${item.slug}`}
                className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm transition-colors hover:border-emerald-300"
              >
                <span className="text-[11px] font-semibold text-emerald-700">
                  {item.kategori}
                </span>
                <h3 className="mt-1 line-clamp-2 text-sm font-bold text-slate-900">
                  {item.judul}
                </h3>
                <p className="mt-2 text-xs text-slate-500">
                  {formatTanggal(item.created_at)}
                </p>
              </Link>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
