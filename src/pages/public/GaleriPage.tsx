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
      <div className="mb-8 border-b border-paper-line pb-6">
        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-ochre-700">
          Arsip Visual
        </p>
        <h1 className="mt-1.5 font-serif text-3xl font-semibold text-ink sm:text-4xl">
          Galeri Desa Karangresik
        </h1>
        <p className="mt-2 text-sm text-ink-muted">
          Dokumentasi foto kegiatan pemerintahan, gotong royong warga, pembangunan
          desa, serta potensi lokal.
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
            className={`rounded-lg px-4 py-1.5 text-xs font-semibold transition-colors ${
              selectedKategori === kat
                ? 'bg-forest-700 text-white'
                : 'border border-paper-line bg-white text-ink-muted hover:bg-paper-warm hover:text-ink'
            }`}
          >
            {kat}
          </button>
        ))}
      </div>

      {loading ? (
        <CardSkeleton count={6} />
      ) : filtered.length === 0 ? (
        <div className="rounded-2xl border border-paper-line bg-white p-14 text-center">
          <ImageIcon className="mx-auto h-12 w-12 text-ink-subtle/45" />
          <h2 className="mt-3 font-serif text-lg font-semibold text-ink">
            Belum ada foto di galeri
          </h2>
          <p className="mt-1 text-sm text-ink-muted">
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
              className="group overflow-hidden rounded-2xl border border-paper-line bg-white text-left transition-colors hover:border-forest-200"
            >
              <div className="relative h-56 w-full overflow-hidden bg-paper-warm">
                <img
                  src={item.foto_url}
                  alt={item.judul}
                  loading="lazy"
                  className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                />
                <span className="absolute left-3 top-3 rounded-md bg-forest-900/85 px-2.5 py-0.5 text-xs font-semibold text-white backdrop-blur-sm">
                  {item.kategori}
                </span>
              </div>
              <div className="p-4">
                <h2 className="line-clamp-1 font-serif text-lg font-semibold text-ink">
                  {item.judul}
                </h2>
                {item.keterangan && (
                  <p className="mt-1 line-clamp-2 text-xs text-ink-muted">
                    {item.keterangan}
                  </p>
                )}
                {item.tanggal && (
                  <p className="mt-2 flex items-center gap-1 font-mono text-xs text-ink-subtle">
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
          className="fixed inset-0 z-50 flex items-center justify-center bg-forest-900/95 p-4"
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
            className="animate-modal-in max-h-[90vh] max-w-4xl overflow-hidden rounded-2xl bg-ink text-white shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <img
              src={activePhoto.foto_url}
              alt={activePhoto.judul}
              className="max-h-[72vh] w-full bg-black object-contain"
            />
            <div className="p-4 sm:p-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="rounded-md bg-forest-700 px-2.5 py-0.5 text-xs font-semibold text-forest-50">
                  {activePhoto.kategori}
                </span>
                {activePhoto.tanggal && (
                  <span className="font-mono text-xs text-forest-200/70">
                    {formatTanggal(activePhoto.tanggal)}
                  </span>
                )}
              </div>
              <h3 className="mt-2 font-serif text-lg font-semibold">
                {activePhoto.judul}
              </h3>
              {activePhoto.keterangan && (
                <p className="mt-1 text-sm text-forest-100/80">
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
