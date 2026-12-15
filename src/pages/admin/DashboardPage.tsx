import { Link } from 'react-router-dom';
import { FileText, MapPin, Newspaper, Store } from 'lucide-react';

const summaryCards = [
  { label: 'Direktori UMKM', to: '/admin/umkm', icon: Store, color: 'text-amber-700 bg-amber-50' },
  { label: 'Berita & Kegiatan', to: '/admin/berita', icon: Newspaper, color: 'text-emerald-700 bg-emerald-50' },
  { label: 'Fasilitas Umum', to: '/admin/peta', icon: MapPin, color: 'text-sky-700 bg-sky-50' },
  { label: 'Layanan Surat', to: '/admin/layanan', icon: FileText, color: 'text-violet-700 bg-violet-50' },
];

export function DashboardPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Dashboard Admin</h1>
        <p className="mt-1 text-sm text-slate-600">
          Ringkasan pengelolaan konten SIDESA KARANGRESIK.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {summaryCards.map((card) => {
          const Icon = card.icon;
          return (
            <Link
              key={card.to}
              to={card.to}
              className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition-colors hover:border-emerald-300"
            >
              <div className={`inline-flex rounded-xl p-2.5 ${card.color}`}>
                <Icon className="h-5 w-5" />
              </div>
              <p className="mt-4 text-sm font-semibold text-slate-900">{card.label}</p>
              <p className="mt-1 text-xs text-slate-500">Kelola data &rarr;</p>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
