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
      <div className="mb-8">
        <span className="inline-block rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700">
          Panduan Pelayanan Administrasi
        </span>
        <h1 className="mt-2 text-2xl font-extrabold text-slate-900 sm:text-3xl">
          Layanan Surat & Administrasi Desa
        </h1>
        <p className="mt-1.5 text-sm text-slate-600">
          Siapkan dokumen persyaratan berikut sebelum datang ke Kantor Desa agar
          proses penerbitan surat berjalan cepat dan lancar.
        </p>
      </div>

      {/* Info Jam Pelayanan */}
      <div className="mb-6 flex items-start gap-3 rounded-2xl border border-emerald-200 bg-emerald-50/70 p-4 text-sm text-emerald-900">
        <Info className="mt-0.5 h-5 w-5 shrink-0 text-emerald-700" />
        <div>
          <p className="font-semibold">Jam Pelayanan Kantor Desa</p>
          <p className="mt-0.5 text-xs text-emerald-800">
            {identitas?.jam_kerja || 'Senin - Jumat, 08.00 - 15.00 WIB'} •{' '}
            {identitas?.alamat || 'Kantor Desa Karangresik'}
          </p>
        </div>
      </div>

      {/* Pencarian */}
      <div className="relative mb-6">
        <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Cari jenis surat (misal: SKU, Domisili, KTP, SKTM)..."
          className="w-full rounded-xl border border-slate-300 bg-white py-2.5 pl-10 pr-4 text-sm text-slate-900 placeholder:text-slate-400 focus:border-emerald-600 focus:outline-none focus:ring-2 focus:ring-emerald-600/20"
        />
      </div>

      {/* Daftar Akordeon */}
      {loading ? (
        <TableRowSkeleton rows={4} />
      ) : filtered.length === 0 ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center">
          <FileText className="mx-auto h-10 w-10 text-slate-300" />
          <p className="mt-3 text-sm font-semibold text-slate-700">
            Jenis surat tidak ditemukan.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map((item) => {
            const isOpen = openId === item.id;
            return (
              <div
                key={item.id}
                className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm"
              >
                <button
                  type="button"
                  onClick={() => setOpenId(isOpen ? null : item.id)}
                  className="flex w-full items-center justify-between gap-4 p-5 text-left transition-colors hover:bg-slate-50"
                >
                  <div className="flex items-start gap-3.5">
                    <div className="mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700">
                      <FileText className="h-5 w-5" />
                    </div>
                    <div>
                      <h2 className="text-base font-bold text-slate-900">
                        {item.nama_surat}
                      </h2>
                      <div className="mt-1 flex flex-wrap items-center gap-3 text-xs text-slate-500">
                        <span className="inline-flex items-center gap-1">
                          <Clock className="h-3.5 w-3.5 text-emerald-600" />
                          Estimasi: {item.estimasi_waktu}
                        </span>
                        <span>• {item.persyaratan.length} berkas persyaratan</span>
                      </div>
                    </div>
                  </div>
                  <ChevronDown
                    className={`h-5 w-5 shrink-0 text-slate-400 transition-transform ${
                      isOpen ? 'rotate-180 text-emerald-700' : ''
                    }`}
                  />
                </button>

                {isOpen && (
                  <div className="border-t border-slate-100 bg-slate-50/50 px-5 pb-6 pt-4">
                    {item.deskripsi && (
                      <p className="text-sm leading-relaxed text-slate-600">
                        {item.deskripsi}
                      </p>
                    )}

                    <div className="mt-5 grid gap-5 md:grid-cols-2">
                      <div className="rounded-xl border border-slate-200 bg-white p-4">
                        <h3 className="text-xs font-bold uppercase tracking-wider text-emerald-800">
                          Persyaratan Berkas
                        </h3>
                        <ul className="mt-3 space-y-2 text-sm text-slate-700">
                          {item.persyaratan.map((syarat, idx) => (
                            <li key={idx} className="flex items-start gap-2">
                              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                              <span>{syarat}</span>
                            </li>
                          ))}
                        </ul>
                      </div>

                      <div className="rounded-xl border border-slate-200 bg-white p-4">
                        <h3 className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-amber-800">
                          <Workflow className="h-4 w-4 text-amber-600" />
                          Alur Pengurusan
                        </h3>
                        <p className="mt-3 whitespace-pre-line text-sm leading-relaxed text-slate-700">
                          {item.alur ||
                            'Bawa seluruh dokumen persyaratan ke loket pelayanan Kantor Desa Karangresik pada jam kerja.'}
                        </p>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
