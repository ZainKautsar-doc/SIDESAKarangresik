import L from 'leaflet';
import markerIcon2x from 'leaflet/dist/images/marker-icon-2x.png';
import markerIcon from 'leaflet/dist/images/marker-icon.png';
import markerShadow from 'leaflet/dist/images/marker-shadow.png';
import { ExternalLink } from 'lucide-react';
import { MapContainer, Marker, Popup, TileLayer } from 'react-leaflet';
import { buildGoogleMapsUrl } from '../../utils/parseCoordinates';

// Perbaikan ikon default Leaflet saat dibundel dengan Vite
const defaultIcon = L.icon({
  iconUrl: markerIcon,
  iconRetinaUrl: markerIcon2x,
  shadowUrl: markerShadow,
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41],
});

L.Marker.prototype.options.icon = defaultIcon;

export interface MapMarkerItem {
  id: string;
  title: string;
  category: string;
  description?: string | null;
  dusun?: string | null;
  lat: number;
  lng: number;
  type: 'fasum' | 'umkm';
}

interface MapViewerProps {
  markers?: MapMarkerItem[];
  /** Koordinat pusat peta default (Karangresik / Tasikmalaya sekitar) */
  center?: [number, number];
  zoom?: number;
  heightClassName?: string;
}

const DEFAULT_CENTER: [number, number] = [-7.305, 108.23];

export function MapViewer({
  markers = [],
  center = DEFAULT_CENTER,
  zoom = 14,
  heightClassName = 'h-[420px]',
}: MapViewerProps) {
  return (
    <div
      className={`w-full overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm ${heightClassName}`}
    >
      <MapContainer
        center={center}
        zoom={zoom}
        scrollWheelZoom={false}
        className="h-full w-full"
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        {markers.map((marker) => (
          <Marker key={`${marker.type}-${marker.id}`} position={[marker.lat, marker.lng]}>
            <Popup>
              <div className="min-w-[180px] space-y-1.5 text-sm">
                <span
                  className={`inline-block rounded-full px-2 py-0.5 text-xs font-semibold ${
                    marker.type === 'umkm'
                      ? 'bg-amber-100 text-amber-800'
                      : 'bg-emerald-100 text-emerald-800'
                  }`}
                >
                  {marker.category}
                </span>
                <p className="font-semibold text-slate-900">{marker.title}</p>
                {marker.dusun && (
                  <p className="text-xs text-slate-500">{marker.dusun}</p>
                )}
                {marker.description && (
                  <p className="text-xs text-slate-600">{marker.description}</p>
                )}
                <a
                  href={buildGoogleMapsUrl(marker.lat, marker.lng)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-1 inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 hover:text-emerald-800 hover:underline"
                >
                  Buka di Google Maps
                  <ExternalLink className="h-3 w-3" />
                </a>
              </div>
            </Popup>
          </Marker>
        ))}
      </MapContainer>
    </div>
  );
}
