import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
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
      <div className="mb-8">
        <span className="inline-block rounded-full bg-amber-50 px-3 py-1 text-xs font-semibold text-amber-700">
          Direktori Ekonomi Lokal
        </span>
        <h1 className="mt-2 text-2xl font-extrabold text-slate-900 sm:text-3xl">
          UMKM Desa Karangresik
        </h1>
        <p className="mt-1.5 max-w-2xl text-sm text-slate-600">
          Dukung produk dan layanan warga Desa Karangresik. Pilih kategori atau
          dusun, lalu hubungi pelaku usaha langsung melalui WhatsApp.
        </p>
      </div>

      {/* Filter & Pencarian */}
      <div className="mb-8 space-y-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5">
        <div className="grid gap-3 md:grid-cols-3">
          <div className="relative md:col-span-2">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Cari nama usaha, produk, atau layanan..."
              className="w-full rounded-xl border border-slate-300 bg-white py-2.5 pl-10 pr-4 text-sm text-slate-900 placeholder:text-slate-400 focus:border-emerald-600 focus:outline-none focus:ring-2 focus:ring-emerald-600/20"
            />
          </div>
          <select
            value={selectedDusun}
            onChange={(e) => setSelectedDusun(e.target.value)}
            aria-label="Filter Dusun"
            className="rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-700 focus:border-emerald-600 focus:outline-none focus:ring-2 focus:ring-emerald-600/20"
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
              className={`rounded-full px-4 py-1.5 text-xs font-semibold transition-colors ${
                selectedKategori === kat
                  ? 'bg-emerald-700 text-white shadow-sm'
                  : 'bg-slate-100 text-slate-700 hover:bg-emerald-50 hover:text-emerald-800'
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
        <div className="rounded-2xl border border-slate-200 bg-white p-12 text-center">
          <Store className="mx-auto h-10 w-10 text-slate-300" />
          <h2 className="mt-3 text-base font-bold text-slate-800">
            UMKM tidak ditemukan
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            Coba ubah kata kunci pencarian atau pilih kategori lainnya.
          </p>
        </div>
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {filteredUmkm.map((item) => (
            <article
              key={item.id}
              className="flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition-shadow hover:shadow-md"
            >
              <div className="relative h-48 w-full bg-gradient-to-br from-emerald-100 via-emerald-50 to-amber-50">
                {item.foto_url ? (
                  <img
                    src={item.foto_url}
                    alt={item.nama_usaha}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="flex h-full w-full flex-col items-center justify-center text-emerald-700/50">
                    <Store className="h-12 w-12" />
                    <span className="mt-1 text-xs font-semibold">{item.kategori}</span>
                  </div>
                )}
                <span className="absolute left-3 top-3 rounded-full bg-white/95 px-3 py-1 text-xs font-bold text-amber-700 shadow-sm">
                  {item.kategori}
                </span>
              </div>

              <div className="flex flex-1 flex-col p-5">
                <h2 className="text-lg font-bold text-slate-900">
                  {item.nama_usaha}
                </h2>
                {item.pemilik && (
                  <p className="text-xs text-slate-500">Pemilik: {item.pemilik}</p>
                )}

                <p className="mt-2.5 text-sm leading-relaxed text-slate-600">
                  {item.deskripsi}
                </p>

                {item.daftar_produk && (
                  <div className="mt-3 rounded-xl bg-slate-50 p-3">
                    <p className="flex items-center gap-1.5 text-xs font-semibold text-slate-700">
                      <ShoppingBag className="h-3.5 w-3.5 text-emerald-700" />
                      Produk / Layanan:
                    </p>
                    <p className="mt-1 text-xs leading-relaxed text-slate-600">
                      {item.daftar_produk}
                    </p>
                  </div>
                )}

                <div className="mt-4 space-y-1.5 text-xs text-slate-600">
                  {item.kisaran_harga && (
                    <p className="flex items-center gap-1.5 font-semibold text-emerald-700">
                      <Tag className="h-3.5 w-3.5 shrink-0" />
                      {item.kisaran_harga}
                    </p>
                  )}
                  {item.jam_buka && (
                    <p className="flex items-center gap-1.5">
                      <Clock className="h-3.5 w-3.5 shrink-0 text-slate-400" />
                      {item.jam_buka}
                    </p>
                  )}
                  {item.dusun && (
                    <p className="flex items-center gap-1.5">
                      <MapPin className="h-3.5 w-3.5 shrink-0 text-slate-400" />
                      {item.dusun}
                    </p>
                  )}
                </div>

                <div className="mt-5 flex flex-wrap gap-2 pt-2">
                  <a
                    href={buildWhatsAppOrderUrl(item.no_wa, item.nama_usaha)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-green-600 px-3.5 py-2.5 text-xs font-semibold text-white shadow-sm transition-colors hover:bg-green-700"
                  >
                    <MessageCircle className="h-4 w-4" />
                    Pesan via WhatsApp
                  </a>
                  {item.lat !== null && item.lng !== null && (
                    <Link
                      to={`/peta?lat=${item.lat}&lng=${item.lng}`}
                      className="inline-flex items-center justify-center gap-1 rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-50"
                    >
                      <MapPin className="h-4 w-4 text-emerald-700" />
                      Lihat di Peta
                    </Link>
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
