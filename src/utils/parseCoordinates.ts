export interface ParsedCoordinates {
  lat: number;
  lng: number;
}

/**
 * Mem-parsing string koordinat yang disalin dari Google Maps.
 * Mendukung format seperti:
 * - "-7.312456, 108.221345"
 * - "-7.312456 108.221345"
 * - "https://www.google.com/maps/@-7.312456,108.221345,17z"
 * - "https://www.google.com/maps/search/?api=1&query=-7.312456,108.221345"
 */
export function parseCoordinates(input: string): ParsedCoordinates | null {
  const trimmed = input.trim();
  if (!trimmed) return null;

  // Coba ekstrak pasangan angka desimal bertanda minus opsional
  const pairRegex = /(-?\d{1,2}\.\d+)\s*[,;\s]\s*(-?\d{1,3}\.\d+)/;
  const match = trimmed.match(pairRegex);

  if (!match) return null;

  const lat = Number.parseFloat(match[1]);
  const lng = Number.parseFloat(match[2]);

  if (
    Number.isNaN(lat) ||
    Number.isNaN(lng) ||
    lat < -90 ||
    lat > 90 ||
    lng < -180 ||
    lng > 180
  ) {
    return null;
  }

  return { lat, lng };
}

/**
 * Membuat tautan navigasi Google Maps dari koordinat lat & lng.
 */
export function buildGoogleMapsUrl(lat: number, lng: number): string {
  return `https://www.google.com/maps/search/?api=1&query=${lat},${lng}`;
}
