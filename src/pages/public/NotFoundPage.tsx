import { Link } from 'react-router-dom';
import { ArrowLeft, Compass, Home } from 'lucide-react';
import { usePageMeta } from '../../hooks/usePageMeta';

export function NotFoundPage() {
  usePageMeta('Halaman Tidak Ditemukan');
  return (
    <div className="flex min-h-[70vh] flex-col items-center justify-center px-4 py-16 text-center">
      <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-700">
        <Compass className="h-8 w-8" />
      </div>
      <p className="mt-5 text-sm font-bold uppercase tracking-widest text-emerald-700">
        Error 404
      </p>
      <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
        Halaman Tidak Ditemukan
      </h1>
      <p className="mt-3 max-w-md text-sm leading-relaxed text-slate-600">
        Maaf, halaman yang Anda cari tidak tersedia atau alamat tautan telah
        berubah. Silakan kembali ke beranda SIDESA Karangresik.
      </p>
      <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
        <Link
          to="/"
          className="inline-flex items-center gap-2 rounded-xl bg-emerald-700 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-emerald-800"
        >
          <Home className="h-4 w-4" />
          Kembali ke Beranda
        </Link>
        <button
          type="button"
          onClick={() => window.history.back()}
          className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-5 py-2.5 text-sm font-semibold text-slate-700 transition-colors hover:bg-slate-50"
        >
          <ArrowLeft className="h-4 w-4" />
          Halaman Sebelumnya
        </button>
      </div>
    </div>
  );
}
