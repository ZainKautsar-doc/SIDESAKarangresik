import { MapViewer } from '../../components/common/MapViewer';

export function PetaPage() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-6">
        <span className="inline-block rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700">
          Peta Wilayah
        </span>
        <h1 className="mt-2 text-2xl font-bold text-slate-900 sm:text-3xl">
          Peta Interaktif Desa Karangresik
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Peta gabungan Fasilitas Umum & UMKM menggunakan OpenStreetMap (filter layer
          dinamis akan dilengkapi pada Fase 4).
        </p>
      </div>
      <MapViewer heightClassName="h-[480px]" />
    </div>
  );
}
