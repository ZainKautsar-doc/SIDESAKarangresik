import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  Building2,
  Download,
  GraduationCap,
  Landmark,
  Map,
  Maximize2,
  Move,
  RotateCcw,
  X,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import { usePageMeta } from '../../hooks/usePageMeta';

const MAP_IMAGE_SRC = '/images/desa/peta-administrasi-karangresik.jpg';

const KEDUSUNAN_LIST = [
  'Langkob Girang',
  'Gereba Kidul',
  'Gandok',
  'Langkob Wetan',
  'Sukaroya',
  'Ciomas',
  'Pangkalan',
];

const SARANA_PENDIDIKAN = [
  'SD Negeri 4 Geresik',
  'SD Negeri 5 Geresik',
  'RA Persis',
  'SMP Al-Ittihad Persis Jamanis',
  'SMP Al-Hidayah',
  'SMA Negeri 1 Jamanis',
  'SMK Bina Insan Jamanis',
  'Madrasah Nurul Ihsan',
];

const SARANA_PERIBADATAN = [
  'Masjid Jami Al-Anaf',
  'Masjid Al-Mukhlisin',
  'Masjid Al-Ikhlas (Gereba Kidul)',
  'Masjid As-Syuhada',
  'Masjid Jami Al-Taqwa',
  'Masjid At-Tauhid',
  'Masjid Jami Ar-Ridwan',
  'Masjid Al-Ikhlas (Pangkalan)',
  'Gedung Dakwah Persis Jamanis',
];

const SARANA_PEMERINTAHAN = [
  'Kantor Desa Karangresik',
  'Polsek Jamanis',
  'GOR Desa Karangresik',
];

export function PetaPage() {
  usePageMeta(
    'Peta Administrasi Desa',
    'Peta Administrasi Desa Karangresik skala 1:20.000 — batas 7 kedusunan, jaringan jalan, serta lokasi sarana pendidikan, peribadatan, dan pemerintahan.'
  );

  const [zoom, setZoom] = useState(1);
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const [dragging, setDragging] = useState(false);
  const [fullscreen, setFullscreen] = useState(false);
  const dragStartRef = useRef<{ x: number; y: number; ox: number; oy: number } | null>(null);

  function handleZoomIn() {
    setZoom((z) => Math.min(3.5, Number((z + 0.5).toFixed(2))));
  }

  function handleZoomOut() {
    setZoom((z) => {
      const next = Math.max(1, Number((z - 0.5).toFixed(2)));
      if (next === 1) setOffset({ x: 0, y: 0 });
      return next;
    });
  }

  function handleReset() {
    setZoom(1);
    setOffset({ x: 0, y: 0 });
  }

  function startDrag(clientX: number, clientY: number) {
    if (zoom <= 1) return;
    setDragging(true);
    dragStartRef.current = { x: clientX, y: clientY, ox: offset.x, oy: offset.y };
  }

  function moveDrag(clientX: number, clientY: number) {
    if (!dragging || !dragStartRef.current) return;
    const dx = clientX - dragStartRef.current.x;
    const dy = clientY - dragStartRef.current.y;
    setOffset({ x: dragStartRef.current.ox + dx, y: dragStartRef.current.oy + dy });
  }

  function endDrag() {
    setDragging(false);
    dragStartRef.current = null;
  }

  useEffect(() => {
    if (!fullscreen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setFullscreen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKey);
    };
  }, [fullscreen]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      {/* Header */}
      <div className="mb-8 flex flex-col gap-4 border-b border-paper-line pb-6 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-forest-700">
            Spasial Wilayah &bull; Skala 1:20.000
          </p>
          <h1 className="mt-2 font-serif text-3xl font-bold text-ink sm:text-4xl">
            Peta Administrasi Desa Karangresik
          </h1>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-ink-muted">
            Peta wilayah resmi Kecamatan Jamanis, Kabupaten Tasikmalaya yang memuat batas desa,
            7 kedusunan, jaringan jalan, serta lokasi sarana pendidikan, peribadatan, dan pemerintahan.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => setFullscreen(true)}
            className="inline-flex items-center gap-2 rounded-xl border border-paper-line bg-white px-4 py-2.5 text-xs font-semibold text-ink shadow-sm transition-colors hover:bg-paper"
          >
            <Maximize2 className="h-4 w-4 text-forest-700" />
            Layar Penuh
          </button>
          <a
            href={MAP_IMAGE_SRC}
            download="Peta-Administrasi-Desa-Karangresik.jpg"
            className="inline-flex items-center gap-2 rounded-xl bg-forest-700 px-4 py-2.5 text-xs font-semibold text-white shadow-sm transition-colors hover:bg-forest-800"
          >
            <Download className="h-4 w-4" />
            Unduh Peta (HD)
          </a>
        </div>
      </div>

      {/* Interactive Map Image Viewer */}
      <div className="overflow-hidden rounded-2xl border border-paper-line bg-white shadow-sm">
        {/* Controls Toolbar */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-paper-line bg-paper/70 px-4 py-3">
          <div className="flex items-center gap-2 text-xs text-ink-muted">
            <Map className="h-4 w-4 text-forest-700" />
            <span>
              {zoom > 1 ? (
                <span className="inline-flex items-center gap-1 font-medium text-forest-800">
                  <Move className="h-3.5 w-3.5" />
                  Geser gambar untuk melihat detail wilayah
                </span>
              ) : (
                'Gunakan tombol perbesar atau klik gambar untuk melihat detail peta'
              )}
            </span>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={handleZoomOut}
              disabled={zoom <= 1}
              aria-label="Perkecil peta"
              className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-paper-line bg-white text-ink transition hover:bg-paper disabled:cursor-not-allowed disabled:opacity-40"
            >
              <ZoomOut className="h-4 w-4" />
            </button>
            <span className="min-w-[52px] text-center text-xs font-semibold text-ink">
              {Math.round(zoom * 100)}%
            </span>
            <button
              type="button"
              onClick={handleZoomIn}
              disabled={zoom >= 3.5}
              aria-label="Perbesar peta"
              className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-paper-line bg-white text-ink transition hover:bg-paper disabled:cursor-not-allowed disabled:opacity-40"
            >
              <ZoomIn className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={handleReset}
              disabled={zoom === 1 && offset.x === 0 && offset.y === 0}
              aria-label="Reset tampilan peta"
              className="ml-1 inline-flex items-center gap-1 rounded-lg border border-paper-line bg-white px-2.5 py-1.5 text-xs font-medium text-ink transition hover:bg-paper disabled:cursor-not-allowed disabled:opacity-40"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Reset
            </button>
          </div>
        </div>

        {/* Map Canvas */}
        <div
          className={`relative overflow-hidden bg-slate-100 select-none ${
            zoom > 1 ? (dragging ? 'cursor-grabbing' : 'cursor-grab') : 'cursor-zoom-in'
          }`}
          onMouseDown={(e) => startDrag(e.clientX, e.clientY)}
          onMouseMove={(e) => moveDrag(e.clientX, e.clientY)}
          onMouseUp={endDrag}
          onMouseLeave={endDrag}
          onTouchStart={(e) => {
            if (e.touches.length === 1) startDrag(e.touches[0].clientX, e.touches[0].clientY);
          }}
          onTouchMove={(e) => {
            if (e.touches.length === 1) moveDrag(e.touches[0].clientX, e.touches[0].clientY);
          }}
          onTouchEnd={endDrag}
          onClick={() => {
            if (zoom === 1) setFullscreen(true);
          }}
        >
          <img
            src={MAP_IMAGE_SRC}
            alt="Peta Administrasi Desa Karangresik, Kecamatan Jamanis, Kabupaten Tasikmalaya"
            draggable={false}
            style={{
              transform: `translate(${offset.x}px, ${offset.y}px) scale(${zoom})`,
              transformOrigin: 'center center',
            }}
            className="mx-auto block max-h-[74vh] w-full object-contain transition-transform duration-150"
          />
        </div>

        {/* Attribution Bar */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-paper-line bg-paper/50 px-4 py-3 text-xs text-ink-muted">
          <span>
            <strong className="text-ink">Sumber Peta:</strong> BIG (Ina-Geoportal) &amp; Esri World Imagery
          </span>
          <span>
            <strong className="text-ink">Disusun Oleh:</strong> KKN 55 Desa Karangresik — Universitas Siliwangi
          </span>
        </div>
      </div>

      {/* 7 Kedusunan Pills */}
      <div className="mt-8 rounded-2xl border border-paper-line bg-white p-5 shadow-sm">
        <p className="text-xs font-bold uppercase tracking-wider text-forest-800">
          Wilayah Administrasi (7 Kedusunan)
        </p>
        <div className="mt-3 flex flex-wrap gap-2">
          {KEDUSUNAN_LIST.map((dusun, idx) => (
            <span
              key={dusun}
              className="inline-flex items-center gap-1.5 rounded-full border border-paper-line bg-paper px-3.5 py-1.5 text-xs font-medium text-ink"
            >
              <span className="inline-flex h-4 w-4 items-center justify-center rounded-full bg-gold/20 text-[10px] font-bold text-gold">
                {idx + 1}
              </span>
              Dusun {dusun}
            </span>
          ))}
        </div>
      </div>

      {/* Legenda Sarana Sesuai Peta */}
      <div className="mt-6 grid gap-5 md:grid-cols-3">
        <section className="rounded-2xl border border-paper-line bg-white p-5 shadow-sm">
          <div className="flex items-center gap-2.5 border-b border-paper-line pb-3">
            <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-forest-tint text-forest-700">
              <GraduationCap className="h-5 w-5" />
            </span>
            <div>
              <h2 className="font-serif text-base font-bold text-ink">Sarana Pendidikan</h2>
              <p className="text-xs text-ink-muted">{SARANA_PENDIDIKAN.length} lokasi pada peta</p>
            </div>
          </div>
          <ol className="mt-3 space-y-1.5 text-sm text-ink-muted">
            {SARANA_PENDIDIKAN.map((item, i) => (
              <li key={item} className="flex items-start gap-2">
                <span className="w-5 shrink-0 font-semibold text-forest-700">{i + 1}.</span>
                <span>{item}</span>
              </li>
            ))}
          </ol>
        </section>

        <section className="rounded-2xl border border-paper-line bg-white p-5 shadow-sm">
          <div className="flex items-center gap-2.5 border-b border-paper-line pb-3">
            <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-amber-50 text-gold">
              <Landmark className="h-5 w-5" />
            </span>
            <div>
              <h2 className="font-serif text-base font-bold text-ink">Sarana Peribadatan</h2>
              <p className="text-xs text-ink-muted">{SARANA_PERIBADATAN.length} lokasi pada peta</p>
            </div>
          </div>
          <ol className="mt-3 space-y-1.5 text-sm text-ink-muted">
            {SARANA_PERIBADATAN.map((item, i) => (
              <li key={item} className="flex items-start gap-2">
                <span className="w-5 shrink-0 font-semibold text-gold">{i + 1}.</span>
                <span>{item}</span>
              </li>
            ))}
          </ol>
        </section>

        <section className="rounded-2xl border border-paper-line bg-white p-5 shadow-sm">
          <div className="flex items-center gap-2.5 border-b border-paper-line pb-3">
            <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-slate-100 text-forest-800">
              <Building2 className="h-5 w-5" />
            </span>
            <div>
              <h2 className="font-serif text-base font-bold text-ink">Sarana Pemerintahan</h2>
              <p className="text-xs text-ink-muted">{SARANA_PEMERINTAHAN.length} lokasi pada peta</p>
            </div>
          </div>
          <ol className="mt-3 space-y-1.5 text-sm text-ink-muted">
            {SARANA_PEMERINTAHAN.map((item, i) => (
              <li key={item} className="flex items-start gap-2">
                <span className="w-5 shrink-0 font-semibold text-forest-800">{i + 1}.</span>
                <span>{item}</span>
              </li>
            ))}
          </ol>
        </section>
      </div>

      {/* Fullscreen Modal via Portal */}
      {fullscreen &&
        createPortal(
          <div
            className="fixed inset-0 z-[9999] flex flex-col bg-slate-950/95 p-3 sm:p-5 backdrop-blur-sm"
            onClick={() => setFullscreen(false)}
          >
            <div
              className="mx-auto mb-3 flex w-full max-w-6xl items-center justify-between gap-2 text-white"
              onClick={(e) => e.stopPropagation()}
            >
              <p className="text-sm font-semibold">
                Peta Administrasi Desa Karangresik (Skala 1:20.000)
              </p>
              <div className="flex items-center gap-2">
                <a
                  href={MAP_IMAGE_SRC}
                  download="Peta-Administrasi-Desa-Karangresik.jpg"
                  className="inline-flex items-center gap-1.5 rounded-lg bg-white/15 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-white/25"
                >
                  <Download className="h-3.5 w-3.5" />
                  Unduh HD
                </a>
                <button
                  type="button"
                  onClick={() => setFullscreen(false)}
                  aria-label="Tutup layar penuh"
                  className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-white/15 text-white transition hover:bg-white/25"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
            </div>
            <div
              className="flex flex-1 items-center justify-center overflow-auto"
              onClick={(e) => e.stopPropagation()}
            >
              <img
                src={MAP_IMAGE_SRC}
                alt="Peta Administrasi Desa Karangresik"
                className="max-h-[88vh] w-auto max-w-full rounded-xl object-contain shadow-2xl"
              />
            </div>
          </div>,
          document.body
        )}
    </div>
  );
}
