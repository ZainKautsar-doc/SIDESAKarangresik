import { Link, useParams } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';

export function BeritaDetailPage() {
  const { slug } = useParams<{ slug: string }>();

  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6 lg:px-8">
      <Link
        to="/berita"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-emerald-700 hover:text-emerald-800"
      >
        <ArrowLeft className="h-4 w-4" />
        Kembali ke Berita & Kegiatan
      </Link>
      <div className="mt-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
        <h1 className="text-2xl font-bold text-slate-900">
          Detail Berita: {slug}
        </h1>
        <p className="mt-2 text-sm text-slate-600">
          Halaman detail artikel lengkap akan dibangun penuh pada Fase 4.
        </p>
      </div>
    </div>
  );
}
