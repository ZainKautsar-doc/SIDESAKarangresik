import { useEffect, useMemo, useState } from 'react';
import { Calendar, ChevronLeft, ChevronRight, ImageIcon, X } from 'lucide-react';
import { CardSkeleton } from '../../components/common/Skeleton';
import { usePageMeta } from '../../hooks/usePageMeta';
import { fetchPublicGaleri } from '../../lib/publicData';
import type { GaleriItem } from '../../types/database';
import { formatTanggal } from '../../utils/formatters';

const KATEGORI_OPTIONS = ['Semua', 'Kegiatan', 'Potensi Desa', 'Pembangunan', 'UMKM'];

export function GaleriPage() {
  usePageMeta(
    'Galeri Dokumentasi',
    'Galeri foto kegiatan warga, pembangunan, UMKM, dan potensi wilayah Desa Karangresik.'
  );

  const [loading, setLoading] = useState(true);
  const [items, setItems] = useState<GaleriItem[]>([]);
  const [selectedKategori, setSelectedKategori] = useState('Semua');
  const [lightboxIdx, setLightboxIdx] = useState<number | null>(null);

  useEffect(() => {
    let active = true;
    fetchPublicGaleri().then((data) => {
      if (!active) return;
      setItems(data);
      setLoading(false);
    });
    return () => {
      active = false;
    };
  }, []);

  const filtered = useMemo(() => {
    if (selectedKategori === 'Semua') return items;
    return items.filter((item) => item.kategori === selectedKategori);
  }, [items, selectedKategori]);

  useEffect(() => {
    if (lightboxIdx === null) return;
    function handleKey(e: KeyboardEvent) {
      if (e.key === 'Escape') setLightboxIdx(null);
      if (e.key === 'ArrowRight') {
        setLightboxIdx((prev) =>
          prev === null ? null : (prev + 1) % filtered.length
        );
      }
      if (e.key === 'ArrowLeft') {
        setLightboxIdx((prev) =>
          prev === null ? null : (prev - 1 + filtered.length) % filtered.length
        );
      }
    }
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [lightboxIdx, filtered.length]);

  const activePhoto = lightboxIdx !== null ? filtered[lightboxIdx] : null;

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-8">
        <span className="inline-block rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700">
          Dokumentasi Visual
        </span>
        <h1 className="mt-2 text-2xl font-extrabold text-slate-900 sm:text-3xl">
          Galeri Desa Karangresik
        </h1>
        <p className="mt-1.5 text-sm text-slate-600">
          Arsip foto kegiatan pemerintahan, gotong royong warga, pembangunan desa,
          serta potensi lokal.
        </p>
      </div>

      {/* Filter Kategori */}
      <div className="mb-6 flex flex-wrap gap-2">
        {KATEGORI_OPTIONS.map((kat) => (
          <button
            key={kat}
            type="button"
            onClick={() => {
              setSelectedKategori(kat);
              setLightboxIdx(null);
            }}
            className={`rounded-full px-4 py-1.5 text-xs font-semibold transition-colors ${
              selectedKategori === kat
                ? 'bg-emerald-700 text-white shadow-sm'
                : 'bg-white text-slate-700 ring-1 ring-slate-200 hover:bg-emerald-50 hover:text-emerald-800'
            }`}
          >
            {kat}
          </button>
        ))}
      </div>

      {loading ? (
        <CardSkeleton count={6} />
      ) : filtered.length === 0 ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-14 text-center">
          <ImageIcon className="mx-auto h-12 w-12 text-slate-300" />
          <h2 className="mt-3 text-base font-bold text-slate-800">
            Belum ada foto di galeri
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            Admin desa dapat mengunggah foto dokumentasi melalui Dashboard Admin →
            Galeri Desa.
          </p>
        </div>
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((item, idx) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setLightboxIdx(idx)}
              className="group overflow-hidden rounded-2xl border border-slate-200 bg-white text-left shadow-sm transition-all hover:-translate-y-0.5 hover:shadow-md"
            >
              <div className="relative h-56 w-full overflow-hidden bg-slate-100">
                <img
                  src={item.foto_url}
                  alt={item.judul}
                  loading="lazy"
                  className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                />
                <span className="absolute left-3 top-3 rounded-full bg-slate-900/75 px-2.5 py-0.5 text-[11px] font-semibold text-white backdrop-blur-sm">
                  {item.kategori}
                </span>
              </div>
              <div className="p-4">
                <h2 className="line-clamp-1 font-bold text-slate-900">
                  {item.judul}
                </h2>
                {item.keterangan && (
                  <p className="mt-1 line-clamp-2 text-xs text-slate-600">
                    {item.keterangan}
                  </p>
                )}
                {item.tanggal && (
                  <p className="mt-2 flex items-center gap-1 text-[11px] text-slate-400">
                    <Calendar className="h-3 w-3" />
                    {formatTanggal(item.tanggal)}
                  </p>
                )}
              </div>
            </button>
          ))}
        </div>
      )}

      {/* Lightbox Modal */}
      {activePhoto && lightboxIdx !== null && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/90 p-4"
          onClick={() => setLightboxIdx(null)}
        >
          <button
            type="button"
            onClick={() => setLightboxIdx(null)}
            className="absolute right-4 top-4 rounded-full bg-white/10 p-2 text-white hover:bg-white/20"
            aria-label="Tutup lightbox"
          >
            <X className="h-6 w-6" />
          </button>

          {filtered.length > 1 && (
            <>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setLightboxIdx(
                    (lightboxIdx - 1 + filtered.length) % filtered.length
                  );
                }}
                className="absolute left-3 rounded-full bg-white/10 p-2.5 text-white hover:bg-white/20 sm:left-6"
                aria-label="Foto sebelumnya"
              >
                <ChevronLeft className="h-6 w-6" />
              </button>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setLightboxIdx((lightboxIdx + 1) % filtered.length);
                }}
                className="absolute right-3 rounded-full bg-white/10 p-2.5 text-white hover:bg-white/20 sm:right-6"
                aria-label="Foto berikutnya"
              >
                <ChevronRight className="h-6 w-6" />
              </button>
            </>
          )}

          <div
            className="max-h-[90vh] max-w-4xl overflow-hidden rounded-2xl bg-slate-900 text-white shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <img
              src={activePhoto.foto_url}
              alt={activePhoto.judul}
              className="max-h-[72vh] w-full object-contain bg-black"
            />
            <div className="p-4 sm:p-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="rounded-full bg-emerald-600/30 px-2.5 py-0.5 text-xs font-semibold text-emerald-300">
                  {activePhoto.kategori}
                </span>
                {activePhoto.tanggal && (
                  <span className="text-xs text-slate-400">
                    {formatTanggal(activePhoto.tanggal)}
                  </span>
                )}
              </div>
              <h3 className="mt-2 text-base font-bold">{activePhoto.judul}</h3>
              {activePhoto.keterangan && (
                <p className="mt-1 text-sm text-slate-300">
                  {activePhoto.keterangan}
                </p>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
