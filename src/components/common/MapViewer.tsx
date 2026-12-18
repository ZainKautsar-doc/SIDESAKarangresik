import { useEffect } from 'react';
import L from 'leaflet';
import { ExternalLink, MessageCircle } from 'lucide-react';
import { MapContainer, Marker, Popup, TileLayer, useMap } from 'react-leaflet';
import { buildGoogleMapsUrl } from '../../utils/parseCoordinates';

function createPinIcon(fill: string, stroke: string) {
  const svg = encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 42" width="32" height="42">
      <path d="M16 1C7.716 1 1 7.716 1 16c0 10.5 15 25 15 25s15-14.5 15-25C31 7.716 24.284 1 16 1z" fill="${fill}" stroke="${stroke}" stroke-width="2"/>
      <circle cx="16" cy="15" r="5.5" fill="#ffffff"/>
    </svg>`
  );
  return L.icon({
    iconUrl: `data:image/svg+xml;charset=UTF-8,${svg}`,
    iconSize: [30, 40],
    iconAnchor: [15, 40],
    popupAnchor: [0, -36],
  });
}

const fasumIcon = createPinIcon('#14452F', '#0A2519');
const umkmIcon = createPinIcon('#B47B2B', '#78350F');

export interface MapMarkerItem {
  id: string;
  title: string;
  category: string;
  description?: string | null;
  dusun?: string | null;
  lat: number;
  lng: number;
  type: 'fasum' | 'umkm';
  waUrl?: string;
}

interface MapViewerProps {
  markers?: MapMarkerItem[];
  center?: [number, number];
  focusPosition?: [number, number] | null;
  zoom?: number;
  heightClassName?: string;
  scrollWheelZoom?: boolean;
}

// Koordinat pusat Desa Karangresik, Kec. Jamanis, Kab. Tasikmalaya (7°10'35"LS, 108°09'50"BT)
const DEFAULT_CENTER: [number, number] = [-7.176389, 108.163889];

function MapController({
  focusPosition,
}: {
  focusPosition?: [number, number] | null;
}) {
  const map = useMap();

  useEffect(() => {
    if (focusPosition) {
      map.flyTo(focusPosition, 16, { duration: 0.7 });
    }
  }, [focusPosition, map]);

  return null;
}

export function MapViewer({
  markers = [],
  center = DEFAULT_CENTER,
  focusPosition = null,
  zoom = 14,
  heightClassName = 'h-[420px]',
  scrollWheelZoom = false,
}: MapViewerProps) {
  return (
    <div
      className={`w-full overflow-hidden rounded-2xl border border-paper-line bg-white ${heightClassName}`}
    >
      <MapContainer
        center={focusPosition ?? center}
        zoom={focusPosition ? 16 : zoom}
        scrollWheelZoom={scrollWheelZoom}
        className="h-full w-full"
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        <MapController focusPosition={focusPosition} />
        {markers.map((marker) => (
          <Marker
            key={`${marker.type}-${marker.id}`}
            position={[marker.lat, marker.lng]}
            icon={marker.type === 'umkm' ? umkmIcon : fasumIcon}
          >
            <Popup>
              <div className="min-w-[200px] space-y-1.5 text-sm">
                <div className="flex items-center gap-1.5">
                  <span
                    className={`inline-block rounded-full px-2 py-0.5 text-[11px] font-semibold ${
                      marker.type === 'umkm'
                        ? 'bg-amber-100 text-amber-800'
                        : 'bg-emerald-100 text-emerald-800'
                    }`}
                  >
                    {marker.type === 'umkm' ? `UMKM • ${marker.category}` : marker.category}
                  </span>
                </div>
                <p className="font-bold text-slate-900">{marker.title}</p>
                {marker.dusun && (
                  <p className="text-xs text-slate-500">{marker.dusun}</p>
                )}
                {marker.description && (
                  <p className="text-xs text-slate-600">{marker.description}</p>
                )}
                <div className="flex flex-wrap items-center gap-2 pt-1.5">
                  <a
                    href={buildGoogleMapsUrl(marker.lat, marker.lng)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 rounded-lg bg-forest-700 px-2.5 py-1.5 text-xs font-semibold !text-white transition-colors hover:bg-forest-800"
                  >
                    Rute Google Maps
                    <ExternalLink className="h-3 w-3" />
                  </a>
                  {marker.waUrl && (
                    <a
                      href={marker.waUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 rounded-lg bg-green-600 px-2.5 py-1.5 text-xs font-semibold !text-white transition-colors hover:bg-green-700"
                    >
                      <MessageCircle className="h-3 w-3" />
                      WhatsApp
                    </a>
                  )}
                </div>
              </div>
            </Popup>
          </Marker>
        ))}
      </MapContainer>
    </div>
  );
}
