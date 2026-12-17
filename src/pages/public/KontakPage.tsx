import { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  Building2,
  HeartPulse,
  MessageCircle,
  Phone,
  Shield,
} from 'lucide-react';
import { CardSkeleton } from '../../components/common/Skeleton';
import { usePageMeta } from '../../hooks/usePageMeta';
import { fetchInfoDesa, fetchPublicKontak } from '../../lib/publicData';
import type { InfoIdentitas, KontakPenting } from '../../types/database';
import { normalizeWhatsAppNumber } from '../../utils/formatWhatsApp';

const KATEGORI_OPTIONS = ['Semua', 'Darurat', 'Kesehatan', 'Keamanan', 'Pelayanan'];

function getCategoryStyle(kategori: string) {
  switch (kategori) {
    case 'Darurat':
      return {
        badge: 'bg-red-100 text-red-700',
        border: 'border-red-200',
        icon: AlertTriangle,
        iconBg: 'bg-red-50 text-red-600',
      };
    case 'Kesehatan':
      return {
        badge: 'bg-emerald-100 text-emerald-800',
        border: 'border-slate-200',
        icon: HeartPulse,
        iconBg: 'bg-emerald-50 text-emerald-700',
      };
    case 'Keamanan':
      return {
        badge: 'bg-sky-100 text-sky-800',
        border: 'border-slate-200',
        icon: Shield,
        iconBg: 'bg-sky-50 text-sky-700',
      };
    default:
      return {
        badge: 'bg-amber-100 text-amber-800',
        border: 'border-slate-200',
        icon: Building2,
        iconBg: 'bg-amber-50 text-amber-700',
      };
  }
}

export function KontakPage() {
  usePageMeta(
    'Kontak Penting & Darurat',
    'Nomor telepon dan WhatsApp penting Desa Karangresik: Kantor Desa, Bidan, Ambulans, Babinsa, Bhabinkamtibmas, dan Darurat.'
  );

  const [loading, setLoading] = useState(true);
  const [items, setItems] = useState<KontakPenting[]>([]);
  const [identitas, setIdentitas] = useState<InfoIdentitas | null>(null);
  const [selectedKategori, setSelectedKategori] = useState('Semua');

  useEffect(() => {
    let active = true;
    Promise.all([fetchPublicKontak(), fetchInfoDesa('identitas')]).then(
      ([kontak, info]) => {
        if (!active) return;
        setItems(kontak);
        setIdentitas(info);
        setLoading(false);
      }
    );
    return () => {
      active = false;
    };
  }, []);

  const filtered = useMemo(() => {
    if (selectedKategori === 'Semua') return items;
    return items.filter((item) => item.kategori === selectedKategori);
  }, [items, selectedKategori]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-8">
        <span className="inline-block rounded-full bg-red-50 px-3 py-1 text-xs font-semibold text-red-700">
          Layanan Cepat & Tanggap Darurat
        </span>
        <h1 className="mt-2 text-2xl font-extrabold text-slate-900 sm:text-3xl">
          Kontak Penting & Darurat Desa
        </h1>
        <p className="mt-1.5 text-sm text-slate-600">
          Hubungi petugas pelayanan desa, kesehatan, keamanan, atau layanan darurat
          cukup dengan sekali klik.
        </p>
      </div>

      {/* Filter Kategori */}
      <div className="mb-6 flex flex-wrap gap-2">
        {KATEGORI_OPTIONS.map((kat) => (
          <button
            key={kat}
            type="button"
            onClick={() => setSelectedKategori(kat)}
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
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((item) => {
            const style = getCategoryStyle(item.kategori);
            const Icon = style.icon;
            const waNumber = item.no_wa ? normalizeWhatsAppNumber(item.no_wa) : '';

            return (
              <div
                key={item.id}
                className={`flex flex-col justify-between rounded-2xl border bg-white p-5 shadow-sm ${style.border}`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <div className={`rounded-xl p-2.5 ${style.iconBg}`}>
                      <Icon className="h-5 w-5" />
                    </div>
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${style.badge}`}
                    >
                      {item.kategori}
                    </span>
                  </div>

                  <h2 className="mt-4 text-base font-bold text-slate-900">
                    {item.nama}
                  </h2>
                  <p className="text-xs font-medium text-slate-500">
                    {item.jabatan_instansi}
                  </p>
                  {item.keterangan && (
                    <p className="mt-2 text-xs leading-relaxed text-slate-600">
                      {item.keterangan}
                    </p>
                  )}
                </div>

                <div className="mt-5 flex flex-wrap gap-2 pt-3 border-t border-slate-100">
                  {item.no_telp && (
                    <a
                      href={`tel:${item.no_telp.replace(/[^\d+]/g, '')}`}
                      className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-emerald-700 px-3 py-2 text-xs font-semibold text-white transition-colors hover:bg-emerald-800"
                    >
                      <Phone className="h-3.5 w-3.5" />
                      Telepon ({item.no_telp})
                    </a>
                  )}
                  {waNumber && (
                    <a
                      href={`https://wa.me/${waNumber}?text=${encodeURIComponent(
                        `Halo ${item.nama}, saya warga Desa Karangresik ingin menghubungi terkait layanan.`
                      )}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-green-600 px-3 py-2 text-xs font-semibold text-white transition-colors hover:bg-green-700"
                    >
                      <MessageCircle className="h-3.5 w-3.5" />
                      WhatsApp
                    </a>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Info Kantor Desa */}
      {identitas && (
        <div className="mt-10 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="text-base font-bold text-slate-900">
            Alamat & Jam Operasional {identitas.nama_desa}
          </h2>
          <p className="mt-1 text-sm text-slate-600">{identitas.alamat}</p>
          <p className="mt-1 text-xs text-slate-500">
            Jam Pelayanan: {identitas.jam_kerja} • Email: {identitas.email}
          </p>
        </div>
      )}
    </div>
  );
}
