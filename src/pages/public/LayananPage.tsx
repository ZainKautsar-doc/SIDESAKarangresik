import { useEffect, useMemo, useState } from 'react';
import {
  CheckCircle2,
  ChevronDown,
  Clock,
  FileText,
  Info,
  Search,
  Workflow,
} from 'lucide-react';
import { TableRowSkeleton } from '../../components/common/Skeleton';
import { usePageMeta } from '../../hooks/usePageMeta';
import { fetchInfoDesa, fetchPublicLayanan } from '../../lib/publicData';
import type { InfoIdentitas, LayananSurat } from '../../types/database';

export function LayananPage() {
  usePageMeta(
    'Layanan Administrasi',
    'Panduan syarat berkas, alur pengurusan, dan estimasi waktu penerbitan surat di Kantor Desa Karangresik.'
  );

  const [loading, setLoading] = useState(true);
  const [layananList, setLayananList] = useState<LayananSurat[]>([]);
  const [identitas, setIdentitas] = useState<InfoIdentitas | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [openId, setOpenId] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    Promise.all([fetchPublicLayanan(), fetchInfoDesa('identitas')]).then(
      ([layanan, info]) => {
        if (!active) return;
        setLayananList(layanan);
        setIdentitas(info);
        if (layanan.length > 0) setOpenId(layanan[0].id);
        setLoading(false);
      }
    );
    return () => {
      active = false;
    };
  }, []);

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return layananList;
    return layananList.filter(
      (item) =>
        item.nama_surat.toLowerCase().includes(q) ||
        (item.deskripsi?.toLowerCase().includes(q) ?? false) ||
        item.persyaratan.some((s) => s.toLowerCase().includes(q))
    );
  }, [layananList, searchQuery]);

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-8 border-b border-paper-line pb-6">
        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-ochre-700">
          Pelayanan Administrasi
        </p>
        <h1 className="mt-1.5 font-serif text-3xl font-semibold text-ink sm:text-4xl">
          Panduan Layanan Surat Desa
        </h1>
        <p className="mt-2 text-sm text-ink-muted">
          Periksa persyaratan berkas sebelum datang ke Kantor Desa agar pengurusan
          surat berjalan cepat dan tertib.
        </p>
      </div>

      {/* Info Jam Pelayanan */}
      <div className="mb-6 flex items-start gap-3 rounded-2xl border border-forest-200 bg-forest-50/70 p-4 text-sm text-forest-900">
        <Info className="mt-0.5 h-5 w-5 shrink-0 text-forest-700" />
        <div>
          <p className="font-semibold">Jam Pelayanan Kantor Desa</p>
          <p className="mt-0.5 text-xs text-forest-800/90">
            {identitas?.jam_kerja || 'Senin - Jumat, 08.00 - 15.00 WIB'} •{' '}
            {identitas?.alamat || 'Kantor Desa Karangresik'}
          </p>
        </div>
      </div>

      {/* Pencarian */}
      <div className="relative mb-6">
        <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-subtle" />
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Cari jenis surat (misal: SKU, Domisili, KTP, SKTM)..."
          className="w-full rounded-xl border border-paper-line bg-white py-2.5 pl-10 pr-4 text-sm text-ink placeholder:text-ink-subtle focus:border-forest-700 focus:outline-none focus:ring-2 focus:ring-forest-700/15"
        />
      </div>

      {/* Daftar Akordeon */}
      {loading ? (
        <TableRowSkeleton rows={4} />
      ) : filtered.length === 0 ? (
        <div className="rounded-2xl border border-paper-line bg-white p-10 text-center">
          <FileText className="mx-auto h-10 w-10 text-ink-subtle/50" />
          <p className="mt-3 text-sm font-semibold text-ink">
            Jenis surat tidak ditemukan.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map((item, idx) => {
            const isOpen = openId === item.id;
            return (
              <div
                key={item.id}
                className="overflow-hidden rounded-2xl border border-paper-line bg-white"
              >
                <button
                  type="button"
                  onClick={() => setOpenId(isOpen ? null : item.id)}
                  className="flex w-full items-center justify-between gap-4 p-5 text-left transition-colors hover:bg-paper/40"
                >
                  <div className="flex items-start gap-4">
                    <span className="mt-1 font-mono text-xs font-semibold text-ochre-700">
                      {String(idx + 1).padStart(2, '0')}
                    </span>
                    <div>
                      <h2 className="font-serif text-lg font-semibold text-ink">
                        {item.nama_surat}
                      </h2>
                      <div className="mt-1 flex flex-wrap items-center gap-3 text-xs text-ink-subtle">
                        <span className="inline-flex items-center gap-1">
                          <Clock className="h-3.5 w-3.5 text-forest-700" />
                          Estimasi: {item.estimasi_waktu}
                        </span>
                        <span>• {item.persyaratan.length} berkas persyaratan</span>
                      </div>
                    </div>
                  </div>
                  <ChevronDown
                    className={`h-5 w-5 shrink-0 text-ink-subtle transition-transform duration-300 ${
                      isOpen ? 'rotate-180 text-forest-700' : ''
                    }`}
                  />
                </button>

                <div
                  className={`grid transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                    isOpen ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'
                  }`}
                >
                  <div className="overflow-hidden">
                    <div className="border-t border-paper-line bg-paper/40 px-5 pb-6 pt-4">
                      {item.deskripsi && (
                        <p className="text-sm leading-relaxed text-ink-muted">
                          {item.deskripsi}
                        </p>
                      )}

                      <div className="mt-5 grid gap-5 md:grid-cols-2">
                        <div className="rounded-xl border border-paper-line bg-white p-4">
                          <h3 className="text-xs font-semibold uppercase tracking-[0.12em] text-forest-800">
                            Persyaratan Berkas
                          </h3>
                          <ul className="mt-3 space-y-2 text-sm text-ink">
                            {item.persyaratan.map((syarat, sIdx) => (
                              <li key={sIdx} className="flex items-start gap-2">
                                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-forest-700" />
                                <span>{syarat}</span>
                              </li>
                            ))}
                          </ul>
                        </div>

                        <div className="rounded-xl border border-paper-line bg-white p-4">
                          <h3 className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.12em] text-ochre-700">
                            <Workflow className="h-4 w-4 text-ochre-600" />
                            Alur Pengurusan
                          </h3>
                          <p className="mt-3 whitespace-pre-line text-sm leading-relaxed text-ink-muted">
                            {item.alur ||
                              'Bawa seluruh dokumen persyaratan ke loket pelayanan Kantor Desa Karangresik pada jam kerja.'}
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
