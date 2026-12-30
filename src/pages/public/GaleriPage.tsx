import { useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  Calendar,
  ChevronLeft,
  ChevronRight,
  ImageIcon,
  X,
} from 'lucide-react';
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
  const touchStartXRef = useRef<number | null>(null);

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
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    function handleKey(e: KeyboardEvent) {
      if (e.key === 'Escape') setLightboxIdx(null);
      if (e.key === 'ArrowRight' && filtered.length > 1) {
        setLightboxIdx((prev) =>
          prev === null ? null : (prev + 1) % filtered.length
        );
      }
      if (e.key === 'ArrowLeft' && filtered.length > 1) {
        setLightboxIdx((prev) =>
          prev === null ? null : (prev - 1 + filtered.length) % filtered.length
        );
      }
    }
    window.addEventListener('keydown', handleKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKey);
    };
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

      {/* Lightbox Fullscreen Responsif (Portal ke document.body) */}
      {activePhoto &&
        lightboxIdx !== null &&
        createPortal(
          <div
            className="fixed inset-0 z-[100] flex h-[100dvh] w-screen flex-col bg-black/95 text-white backdrop-blur-sm"
            onClick={() => setLightboxIdx(null)}
            onTouchStart={(e) => {
              touchStartXRef.current = e.touches[0].clientX;
            }}
            onTouchEnd={(e) => {
              if (touchStartXRef.current === null || filtered.length <= 1)
                return;
              const delta = e.changedTouches[0].clientX - touchStartXRef.current;
              touchStartXRef.current = null;
              if (Math.abs(delta) < 45) return;
              if (delta < 0) {
                setLightboxIdx((lightboxIdx + 1) % filtered.length);
              } else {
                setLightboxIdx(
                  (lightboxIdx - 1 + filtered.length) % filtered.length
                );
              }
            }}
            role="dialog"
            aria-modal="true"
            aria-label="Pratinjau foto galeri"
          >
            {/* Top Bar */}
            <div
              className="flex shrink-0 items-center justify-between gap-3 px-4 py-3 sm:px-6"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center gap-2">
                <span className="rounded-full bg-white/10 px-3 py-1 font-mono text-xs font-semibold text-white/90">
                  {lightboxIdx + 1} / {filtered.length}
                </span>
                <span className="rounded-full bg-forest-700/80 px-2.5 py-0.5 text-xs font-semibold text-white">
                  {activePhoto.kategori}
                </span>
              </div>
              <button
                type="button"
                onClick={() => setLightboxIdx(null)}
                className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-white/15 text-white transition-colors hover:bg-white/25"
                aria-label="Tutup lightbox"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Middle Full-Fit Image Stage */}
            <div className="relative flex min-h-0 flex-1 items-center justify-center px-3 py-1 sm:px-16">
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
                    className="absolute left-2 z-20 inline-flex h-10 w-10 items-center justify-center rounded-full bg-black/60 text-white ring-1 ring-white/25 backdrop-blur-sm transition-colors hover:bg-black/80 sm:left-5 sm:h-11 sm:w-11"
                    aria-label="Foto sebelumnya"
                  >
                    <ChevronLeft className="h-5 w-5 sm:h-6 sm:w-6" />
                  </button>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setLightboxIdx((lightboxIdx + 1) % filtered.length);
                    }}
                    className="absolute right-2 z-20 inline-flex h-10 w-10 items-center justify-center rounded-full bg-black/60 text-white ring-1 ring-white/25 backdrop-blur-sm transition-colors hover:bg-black/80 sm:right-5 sm:h-11 sm:w-11"
                    aria-label="Foto berikutnya"
                  >
                    <ChevronRight className="h-5 w-5 sm:h-6 sm:w-6" />
                  </button>
                </>
              )}

              <img
                src={activePhoto.foto_url}
                alt={activePhoto.judul}
                onClick={(e) => e.stopPropagation()}
                className="max-h-full max-w-full select-none rounded-lg object-contain shadow-2xl"
              />
            </div>

            {/* Bottom Caption Bar */}
            <div
              className="shrink-0 px-4 py-3 text-center sm:px-6"
              onClick={(e) => e.stopPropagation()}
            >
              <h3 className="mx-auto max-w-3xl font-serif text-sm font-semibold text-white sm:text-base">
                {activePhoto.judul}
              </h3>
              {activePhoto.keterangan && (
                <p className="mx-auto mt-0.5 max-w-3xl line-clamp-2 text-xs text-white/75">
                  {activePhoto.keterangan}
                </p>
              )}
              {activePhoto.tanggal && (
                <p className="mt-1 font-mono text-[11px] text-white/55">
                  {formatTanggal(activePhoto.tanggal)}
                </p>
              )}
            </div>
          </div>,
          document.body
        )}
    </div>
  );
}
