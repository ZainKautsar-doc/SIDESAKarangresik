import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Building2, ExternalLink, MapPin, Store } from 'lucide-react';
import { MapViewer, type MapMarkerItem } from '../../components/common/MapViewer';
import { usePageMeta } from '../../hooks/usePageMeta';
import { fetchPublicFasum, fetchPublicUmkm } from '../../lib/publicData';
import type { Fasum, Umkm } from '../../types/database';
import { buildWhatsAppOrderUrl } from '../../utils/formatWhatsApp';
import { buildGoogleMapsUrl } from '../../utils/parseCoordinates';

type LayerFilter = 'semua' | 'fasum' | 'umkm';

export function PetaPage() {
  usePageMeta(
    'Peta Interaktif Desa',
    'Peta digital titik fasilitas umum dan lokasi UMKM Desa Karangresik dengan rute Google Maps.'
  );

  const [searchParams] = useSearchParams();
  const [loading, setLoading] = useState(true);
  const [fasumList, setFasumList] = useState<Fasum[]>([]);
  const [umkmList, setUmkmList] = useState<Umkm[]>([]);
  const [layer, setLayer] = useState<LayerFilter>('semua');
  const [selectedCategory, setSelectedCategory] = useState('Semua');
  const [focusPosition, setFocusPosition] = useState<[number, number] | null>(() => {
    const lat = Number(searchParams.get('lat'));
    const lng = Number(searchParams.get('lng'));
    if (!Number.isNaN(lat) && !Number.isNaN(lng) && lat !== 0 && lng !== 0) {
      return [lat, lng];
    }
    return null;
  });

  useEffect(() => {
    let active = true;
    Promise.all([fetchPublicFasum(), fetchPublicUmkm()]).then(([fasum, umkm]) => {
      if (!active) return;
      setFasumList(fasum);
      setUmkmList(umkm);
      setLoading(false);
    });
    return () => {
      active = false;
    };
  }, []);

  const allMarkers = useMemo<MapMarkerItem[]>(() => {
    const fasumMarkers: MapMarkerItem[] = fasumList.map((f) => ({
      id: f.id,
      title: f.nama,
      category: f.kategori,
      description: f.alamat,
      dusun: f.dusun,
      lat: f.lat,
      lng: f.lng,
      type: 'fasum',
    }));

    const umkmMarkers: MapMarkerItem[] = umkmList
      .filter((u) => u.lat !== null && u.lng !== null)
      .map((u) => ({
        id: u.id,
        title: u.nama_usaha,
        category: u.kategori,
        description: u.kisaran_harga || u.deskripsi,
        dusun: u.dusun,
        lat: u.lat as number,
        lng: u.lng as number,
        type: 'umkm',
        waUrl: buildWhatsAppOrderUrl(u.no_wa, u.nama_usaha),
      }));

    return [...fasumMarkers, ...umkmMarkers];
  }, [fasumList, umkmList]);

  const categories = useMemo(() => {
    const source =
      layer === 'semua'
        ? allMarkers
        : allMarkers.filter((m) => m.type === layer);
    return ['Semua', ...Array.from(new Set(source.map((m) => m.category)))];
  }, [allMarkers, layer]);

  const filteredMarkers = useMemo(() => {
    return allMarkers.filter((m) => {
      const matchLayer = layer === 'semua' || m.type === layer;
      const matchCat =
        selectedCategory === 'Semua' || m.category === selectedCategory;
      return matchLayer && matchCat;
    });
  }, [allMarkers, layer, selectedCategory]);

  function handleLayerChange(nextLayer: LayerFilter) {
    setLayer(nextLayer);
    setSelectedCategory('Semua');
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-8 border-b border-paper-line pb-6">
        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-forest-700">
          Spasial Wilayah
        </p>
        <h1 className="mt-1.5 font-serif text-3xl font-semibold text-ink sm:text-4xl">
          Peta Interaktif Desa Karangresik
        </h1>
        <p className="mt-2 text-sm text-ink-muted">
          Eksplorasi titik Fasilitas Umum (pin hijau) dan lokasi UMKM warga (pin
          kuning) lengkap dengan rute langsung ke Google Maps.
        </p>
      </div>

      {/* Filter Layer & Kategori */}
      <div className="mb-5 flex flex-col gap-3 rounded-2xl border border-paper-line bg-white p-4">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => handleLayerChange('semua')}
            className={`inline-flex items-center gap-1.5 rounded-lg px-4 py-2 text-xs font-semibold transition-colors ${
              layer === 'semua'
                ? 'bg-ink text-white'
                : 'bg-paper text-ink-muted hover:bg-paper-warm hover:text-ink'
            }`}
          >
            <MapPin className="h-3.5 w-3.5" />
            Semua ({allMarkers.length})
          </button>
          <button
            type="button"
            onClick={() => handleLayerChange('fasum')}
            className={`inline-flex items-center gap-1.5 rounded-lg px-4 py-2 text-xs font-semibold transition-colors ${
              layer === 'fasum'
                ? 'bg-forest-700 text-white'
                : 'bg-forest-50 text-forest-800 hover:bg-forest-100'
            }`}
          >
            <Building2 className="h-3.5 w-3.5" />
            Fasilitas Umum ({fasumList.length})
          </button>
          <button
            type="button"
            onClick={() => handleLayerChange('umkm')}
            className={`inline-flex items-center gap-1.5 rounded-lg px-4 py-2 text-xs font-semibold transition-colors ${
              layer === 'umkm'
                ? 'bg-ochre-600 text-white'
                : 'bg-ochre-50 text-ochre-700 hover:bg-ochre-100'
            }`}
          >
            <Store className="h-3.5 w-3.5" />
            UMKM ({allMarkers.filter((m) => m.type === 'umkm').length})
          </button>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setSelectedCategory(cat)}
              className={`rounded-md px-3 py-1 text-xs font-medium transition-colors ${
                selectedCategory === cat
                  ? 'bg-forest-700 text-white'
                  : 'bg-paper text-ink-muted hover:bg-paper-warm hover:text-ink'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Peta + Daftar Lokasi */}
      <div className="grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <MapViewer
            markers={filteredMarkers}
            focusPosition={focusPosition}
            heightClassName="h-[460px] lg:h-[560px]"
            scrollWheelZoom
          />
        </div>

        <div className="flex flex-col rounded-2xl border border-paper-line bg-white lg:h-[560px]">
          <div className="border-b border-paper-line px-4 py-3.5">
            <h2 className="font-serif text-base font-semibold text-ink">
              Daftar Lokasi ({filteredMarkers.length})
            </h2>
            <p className="text-xs text-ink-subtle">
              Klik lokasi untuk memfokuskan peta
            </p>
          </div>
          <div className="flex-1 divide-y divide-paper-line overflow-y-auto p-2">
            {loading ? (
              <p className="p-4 text-center text-xs text-ink-subtle">
                Memuat titik lokasi...
              </p>
            ) : filteredMarkers.length === 0 ? (
              <p className="p-4 text-center text-xs text-ink-subtle">
                Tidak ada lokasi pada filter ini.
              </p>
            ) : (
              filteredMarkers.map((item) => (
                <div
                  key={`${item.type}-${item.id}`}
                  className="flex items-start justify-between gap-2 rounded-xl p-3 transition-colors hover:bg-paper/60"
                >
                  <button
                    type="button"
                    onClick={() => setFocusPosition([item.lat, item.lng])}
                    className="flex-1 text-left"
                  >
                    <span
                      className={`inline-block rounded-md px-2 py-0.5 text-[10px] font-semibold ${
                        item.type === 'umkm'
                          ? 'bg-ochre-50 text-ochre-700'
                          : 'bg-forest-50 text-forest-800'
                      }`}
                    >
                      {item.type === 'umkm' ? `UMKM • ${item.category}` : item.category}
                    </span>
                    <p className="mt-1 text-sm font-semibold text-ink">
                      {item.title}
                    </p>
                    {item.dusun && (
                      <p className="text-xs text-ink-subtle">{item.dusun}</p>
                    )}
                  </button>
                  <a
                    href={buildGoogleMapsUrl(item.lat, item.lng)}
                    target="_blank"
                    rel="noopener noreferrer"
                    title="Buka rute di Google Maps"
                    className="mt-1 rounded-lg p-2 text-forest-700 hover:bg-forest-50"
                  >
                    <ExternalLink className="h-4 w-4" />
                  </a>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
