import { Link } from 'react-router-dom';
import { ArrowLeft, Compass, Home } from 'lucide-react';
import { usePageMeta } from '../../hooks/usePageMeta';

export function NotFoundPage() {
  usePageMeta('Halaman Tidak Ditemukan');
  return (
    <div className="flex min-h-[70vh] flex-col items-center justify-center px-4 py-16 text-center">
      <div className="flex h-14 w-14 items-center justify-center rounded-2xl border border-paper-line bg-white text-forest-700">
        <Compass className="h-7 w-7" />
      </div>
      <p className="mt-5 font-mono text-xs font-semibold uppercase tracking-[0.2em] text-ochre-700">
        Error 404
      </p>
      <h1 className="mt-2 font-serif text-3xl font-semibold text-ink sm:text-4xl">
        Halaman Tidak Ditemukan
      </h1>
      <p className="mt-3 max-w-md text-sm leading-relaxed text-ink-muted">
        Maaf, halaman yang Anda cari tidak tersedia atau alamat tautan telah
        berubah. Silakan kembali ke beranda SIDESA Karangresik.
      </p>
      <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
        <Link
          to="/"
          className="inline-flex items-center gap-2 rounded-xl bg-forest-700 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-forest-800"
        >
          <Home className="h-4 w-4" />
          Kembali ke Beranda
        </Link>
        <button
          type="button"
          onClick={() => window.history.back()}
          className="inline-flex items-center gap-2 rounded-xl border border-paper-line bg-white px-5 py-2.5 text-sm font-semibold text-ink transition-colors hover:bg-paper-warm"
        >
          <ArrowLeft className="h-4 w-4" />
          Halaman Sebelumnya
        </button>
      </div>
    </div>
  );
}
