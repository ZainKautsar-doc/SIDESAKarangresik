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
        badge: 'bg-red-50 text-red-700',
        border: 'border-red-200',
        icon: AlertTriangle,
        iconBg: 'bg-red-50 text-red-700',
      };
    case 'Kesehatan':
      return {
        badge: 'bg-forest-50 text-forest-800',
        border: 'border-paper-line',
        icon: HeartPulse,
        iconBg: 'bg-forest-50 text-forest-700',
      };
    case 'Keamanan':
      return {
        badge: 'bg-sky-50 text-sky-800',
        border: 'border-paper-line',
        icon: Shield,
        iconBg: 'bg-sky-50 text-sky-700',
      };
    default:
      return {
        badge: 'bg-ochre-50 text-ochre-700',
        border: 'border-paper-line',
        icon: Building2,
        iconBg: 'bg-ochre-50 text-ochre-700',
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
      <div className="mb-8 border-b border-paper-line pb-6">
        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-red-700">
          Layanan Cepat &amp; Tanggap Darurat
        </p>
        <h1 className="mt-1.5 font-serif text-3xl font-semibold text-ink sm:text-4xl">
          Kontak Penting &amp; Darurat Desa
        </h1>
        <p className="mt-2 text-sm text-ink-muted">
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
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((item) => {
            const style = getCategoryStyle(item.kategori);
            const Icon = style.icon;
            const waNumber = item.no_wa ? normalizeWhatsAppNumber(item.no_wa) : '';

            return (
              <div
                key={item.id}
                className={`flex flex-col justify-between rounded-2xl border bg-white p-5 ${style.border}`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <div className={`rounded-xl p-2.5 ${style.iconBg}`}>
                      <Icon className="h-5 w-5" />
                    </div>
                    <span
                      className={`rounded-md px-2.5 py-0.5 text-xs font-semibold ${style.badge}`}
                    >
                      {item.kategori}
                    </span>
                  </div>

                  <h2 className="mt-4 font-serif text-xl font-semibold text-ink">
                    {item.nama}
                  </h2>
                  <p className="text-xs font-medium text-ink-subtle">
                    {item.jabatan_instansi}
                  </p>
                  {item.keterangan && (
                    <p className="mt-2 text-xs leading-relaxed text-ink-muted">
                      {item.keterangan}
                    </p>
                  )}
                </div>

                <div className="mt-5 flex flex-wrap gap-2 border-t border-paper-line pt-4">
                  {item.no_telp && (
                    <a
                      href={`tel:${item.no_telp.replace(/[^\d+]/g, '')}`}
                      className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-forest-700 px-3 py-2 text-xs font-semibold text-white transition-colors hover:bg-forest-800"
                    >
                      <Phone className="h-3.5 w-3.5" />
                      {item.no_telp}
                    </a>
                  )}
                  {waNumber && (
                    <a
                      href={`https://wa.me/${waNumber}?text=${encodeURIComponent(
                        `Halo ${item.nama}, saya warga Desa Karangresik ingin menghubungi terkait layanan.`
                      )}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-green-700 px-3 py-2 text-xs font-semibold text-white transition-colors hover:bg-green-800"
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
        <div className="mt-10 rounded-2xl border border-paper-line bg-white p-6">
          <h2 className="font-serif text-lg font-semibold text-ink">
            Alamat &amp; Jam Operasional {identitas.nama_desa}
          </h2>
          <p className="mt-1 text-sm text-ink-muted">{identitas.alamat}</p>
          <p className="mt-1 text-xs text-ink-subtle">
            Jam Pelayanan: {identitas.jam_kerja} • Email: {identitas.email}
          </p>
        </div>
      )}
    </div>
  );
}
