import { useEffect, useMemo, useState } from 'react';
import {
  Clock,
  MapPin,
  MessageCircle,
  Search,
  ShoppingBag,
  Store,
  Tag,
} from 'lucide-react';
import { CardSkeleton } from '../../components/common/Skeleton';
import { usePageMeta } from '../../hooks/usePageMeta';
import { fetchPublicUmkm } from '../../lib/publicData';
import type { Umkm } from '../../types/database';
import { buildWhatsAppOrderUrl } from '../../utils/formatWhatsApp';
import { buildGoogleMapsUrl } from '../../utils/parseCoordinates';

const KATEGORI_OPTIONS = ['Semua', 'Kuliner', 'Kelontong', 'Jasa', 'Kerajinan'];

export function UmkmPage() {
  usePageMeta(
    'Direktori UMKM',
    'Katalog produk kuliner, kelontong, jasa, dan kerajinan warga Desa Karangresik terhubung langsung ke WhatsApp.'
  );

  const [loading, setLoading] = useState(true);
  const [umkmList, setUmkmList] = useState<Umkm[]>([]);
  const [selectedKategori, setSelectedKategori] = useState('Semua');
  const [selectedDusun, setSelectedDusun] = useState('Semua');
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    let active = true;
    fetchPublicUmkm().then((data) => {
      if (!active) return;
      setUmkmList(data);
      setLoading(false);
    });
    return () => {
      active = false;
    };
  }, []);

  const dusunOptions = useMemo(() => {
    const unique = new Set(
      umkmList.map((u) => u.dusun).filter((d): d is string => Boolean(d))
    );
    return ['Semua', ...Array.from(unique)];
  }, [umkmList]);

  const filteredUmkm = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return umkmList.filter((item) => {
      const matchKategori =
        selectedKategori === 'Semua' || item.kategori === selectedKategori;
      const matchDusun =
        selectedDusun === 'Semua' || item.dusun === selectedDusun;
      const matchQuery =
        !q ||
        item.nama_usaha.toLowerCase().includes(q) ||
        (item.daftar_produk?.toLowerCase().includes(q) ?? false) ||
        (item.deskripsi?.toLowerCase().includes(q) ?? false) ||
        (item.pemilik?.toLowerCase().includes(q) ?? false);
      return matchKategori && matchDusun && matchQuery;
    });
  }, [umkmList, selectedKategori, selectedDusun, searchQuery]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      {/* Header */}
      <div className="mb-8 border-b border-paper-line pb-6">
        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-ochre-700">
          Ekonomi Lokal Warga
        </p>
        <h1 className="mt-1.5 font-serif text-3xl font-semibold text-ink sm:text-4xl">
          Direktori UMKM Desa Karangresik
        </h1>
        <p className="mt-2 max-w-2xl text-sm text-ink-muted">
          Temukan usaha kuliner, kelontong, kerajinan, dan jasa milik warga desa.
          Hubungi langsung pelaku usaha melalui WhatsApp tanpa perantara.
        </p>
      </div>

      {/* Filter & Pencarian */}
      <div className="mb-8 space-y-4 rounded-2xl border border-paper-line bg-white p-4 sm:p-5">
        <div className="grid gap-3 md:grid-cols-3">
          <div className="relative md:col-span-2">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-subtle" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Cari nama usaha, produk, atau layanan..."
              className="w-full rounded-xl border border-paper-line bg-paper/40 py-2.5 pl-10 pr-4 text-sm text-ink placeholder:text-ink-subtle focus:border-forest-700 focus:bg-white focus:outline-none focus:ring-2 focus:ring-forest-700/15"
            />
          </div>
          <select
            value={selectedDusun}
            onChange={(e) => setSelectedDusun(e.target.value)}
            aria-label="Filter Dusun"
            className="rounded-xl border border-paper-line bg-paper/40 px-3.5 py-2.5 text-sm text-ink focus:border-forest-700 focus:bg-white focus:outline-none focus:ring-2 focus:ring-forest-700/15"
          >
            {dusunOptions.map((dusun) => (
              <option key={dusun} value={dusun}>
                {dusun === 'Semua' ? 'Semua Dusun' : dusun}
              </option>
            ))}
          </select>
        </div>

        <div className="flex flex-wrap gap-2">
          {KATEGORI_OPTIONS.map((kat) => (
            <button
              key={kat}
              type="button"
              onClick={() => setSelectedKategori(kat)}
              className={`rounded-lg px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                selectedKategori === kat
                  ? 'bg-forest-700 text-white'
                  : 'bg-paper text-ink-muted hover:bg-paper-warm hover:text-ink'
              }`}
            >
              {kat}
            </button>
          ))}
        </div>
      </div>

      {/* Daftar UMKM */}
      {loading ? (
        <CardSkeleton count={6} />
      ) : filteredUmkm.length === 0 ? (
        <div className="rounded-2xl border border-paper-line bg-white p-12 text-center">
          <Store className="mx-auto h-10 w-10 text-ink-subtle/50" />
          <h2 className="mt-3 font-serif text-lg font-semibold text-ink">
            UMKM tidak ditemukan
          </h2>
          <p className="mt-1 text-sm text-ink-muted">
            Coba ubah kata kunci pencarian atau pilih kategori lainnya.
          </p>
        </div>
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {filteredUmkm.map((item) => (
            <article
              key={item.id}
              className="flex flex-col overflow-hidden rounded-2xl border border-paper-line bg-white transition-colors hover:border-forest-200"
            >
              <div className="relative h-48 w-full bg-paper-warm">
                {item.foto_url ? (
                  <img
                    src={item.foto_url}
                    alt={item.nama_usaha}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="flex h-full w-full flex-col items-center justify-center bg-contour text-forest-700/50">
                    <Store className="h-10 w-10" />
                    <span className="mt-1.5 font-serif text-xs italic text-ink-muted">
                      {item.kategori} Desa Karangresik
                    </span>
                  </div>
                )}
                <span className="absolute left-3 top-3 rounded-md bg-white/95 px-2.5 py-1 text-xs font-semibold text-ochre-700 ring-1 ring-paper-line">
                  {item.kategori}
                </span>
              </div>

              <div className="flex flex-1 flex-col p-5">
                <h2 className="font-serif text-xl font-semibold text-ink">
                  {item.nama_usaha}
                </h2>
                {item.pemilik && (
                  <p className="text-xs text-ink-subtle">Pemilik: {item.pemilik}</p>
                )}

                <p className="mt-2.5 text-sm leading-relaxed text-ink-muted">
                  {item.deskripsi}
                </p>

                {item.daftar_produk && (
                  <div className="mt-3 rounded-xl border border-paper-line bg-paper/50 p-3">
                    <p className="flex items-center gap-1.5 text-xs font-semibold text-ink">
                      <ShoppingBag className="h-3.5 w-3.5 text-forest-700" />
                      Produk / Layanan
                    </p>
                    <p className="mt-1 text-xs leading-relaxed text-ink-muted">
                      {item.daftar_produk}
                    </p>
                  </div>
                )}

                <div className="mt-4 space-y-1.5 text-xs text-ink-muted">
                  {item.kisaran_harga && (
                    <p className="flex items-center gap-1.5 font-mono font-semibold text-forest-700">
                      <Tag className="h-3.5 w-3.5 shrink-0" />
                      {item.kisaran_harga}
                    </p>
                  )}
                  {item.jam_buka && (
                    <p className="flex items-center gap-1.5">
                      <Clock className="h-3.5 w-3.5 shrink-0 text-ink-subtle" />
                      {item.jam_buka}
                    </p>
                  )}
                  {item.dusun && (
                    <p className="flex items-center gap-1.5">
                      <MapPin className="h-3.5 w-3.5 shrink-0 text-ink-subtle" />
                      {item.dusun}
                    </p>
                  )}
                </div>

                <div className="mt-5 flex flex-wrap gap-2 border-t border-paper-line pt-4">
                  <a
                    href={buildWhatsAppOrderUrl(item.no_wa, item.nama_usaha)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-green-700 px-3.5 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-green-800"
                  >
                    <MessageCircle className="h-4 w-4" />
                    Pesan via WhatsApp
                  </a>
                  {item.lat !== null && item.lng !== null && (
                    <a
                      href={buildGoogleMapsUrl(item.lat, item.lng)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center justify-center gap-1 rounded-xl border border-paper-line bg-paper px-3 py-2.5 text-xs font-semibold text-ink transition-colors hover:bg-paper-warm"
                    >
                      <MapPin className="h-3.5 w-3.5 text-forest-700" />
                      Rute Maps
                    </a>
                  )}
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
