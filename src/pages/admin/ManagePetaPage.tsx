import { FormEvent, useEffect, useMemo, useState } from 'react';
import {
  Download,
  Edit2,
  ExternalLink,
  Loader2,
  MapPin,
  Plus,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import { TableRowSkeleton } from '../../components/common/Skeleton';
import { useToast } from '../../components/common/ToastContext';
import { usePageMeta } from '../../hooks/usePageMeta';
import { supabase } from '../../lib/supabase';
import type { Fasum, FasumKategori } from '../../types/database';
import { exportToCsv } from '../../utils/exportCsv';
import { buildGoogleMapsUrl, parseCoordinates } from '../../utils/parseCoordinates';

const FASUM_KATEGORI: FasumKategori[] = [
  'Pemerintahan',
  'Pendidikan',
  'Kesehatan',
  'Ibadah',
  'Olahraga',
];

interface FasumFormState {
  nama: string;
  kategori: string;
  dusun: string;
  alamat: string;
  coordInput: string;
  lat: string;
  lng: string;
}

const EMPTY_FORM: FasumFormState = {
  nama: '',
  kategori: 'Pemerintahan',
  dusun: '',
  alamat: '',
  coordInput: '',
  lat: '',
  lng: '',
};

export function ManagePetaPage() {
  usePageMeta('Kelola Peta & Fasum');
  const { showToast } = useToast();
  const [items, setItems] = useState<Fasum[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterKategori, setFilterKategori] = useState('Semua');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<FasumFormState>(EMPTY_FORM);
  const [saving, setSaving] = useState(false);

  const filteredItems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return items.filter((item) => {
      const matchKat =
        filterKategori === 'Semua' || item.kategori === filterKategori;
      const matchQ =
        !q ||
        item.nama.toLowerCase().includes(q) ||
        (item.dusun?.toLowerCase().includes(q) ?? false) ||
        (item.alamat?.toLowerCase().includes(q) ?? false);
      return matchKat && matchQ;
    });
  }, [items, searchQuery, filterKategori]);

  async function loadData() {
    setLoading(true);
    const { data, error } = await supabase
      .from('fasum')
      .select('*')
      .order('nama', { ascending: true });
    if (error) {
      showToast(`Gagal memuat data fasum: ${error.message}`, 'error');
    } else {
      setItems((data as Fasum[]) ?? []);
    }
    setLoading(false);
  }

  useEffect(() => {
    loadData();
  }, []);

  function openCreate() {
    setEditingId(null);
    setForm(EMPTY_FORM);
    setModalOpen(true);
  }

  function openEdit(item: Fasum) {
    setEditingId(item.id);
    setForm({
      nama: item.nama,
      kategori: item.kategori,
      dusun: item.dusun ?? '',
      alamat: item.alamat ?? '',
      coordInput: `${item.lat}, ${item.lng}`,
      lat: String(item.lat),
      lng: String(item.lng),
    });
    setModalOpen(true);
  }

  function handleCoordPaste(value: string) {
    const parsed = parseCoordinates(value);
    if (parsed) {
      setForm((prev) => ({
        ...prev,
        coordInput: value,
        lat: String(parsed.lat),
        lng: String(parsed.lng),
      }));
    } else {
      setForm((prev) => ({ ...prev, coordInput: value }));
    }
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    const latNum = Number.parseFloat(form.lat);
    const lngNum = Number.parseFloat(form.lng);

    if (Number.isNaN(latNum) || Number.isNaN(lngNum)) {
      showToast('Koordinat Latitude & Longitude wajib diisi dengan benar.', 'error');
      return;
    }

    setSaving(true);
    const payload = {
      nama: form.nama.trim(),
      kategori: form.kategori,
      dusun: form.dusun.trim() || null,
      alamat: form.alamat.trim() || null,
      lat: latNum,
      lng: lngNum,
    };

    const { error } = editingId
      ? await supabase.from('fasum').update(payload).eq('id', editingId)
      : await supabase.from('fasum').insert(payload);

    setSaving(false);
    if (error) {
      showToast(`Gagal menyimpan lokasi: ${error.message}`, 'error');
      return;
    }

    showToast(
      editingId ? 'Titik lokasi berhasil diperbarui.' : 'Titik lokasi berhasil ditambahkan.',
      'success'
    );
    setModalOpen(false);
    loadData();
  }

  async function handleDelete(item: Fasum) {
    if (!window.confirm(`Hapus lokasi "${item.nama}"?`)) return;
    const { error } = await supabase.from('fasum').delete().eq('id', item.id);
    if (error) {
      showToast(`Gagal menghapus: ${error.message}`, 'error');
      return;
    }
    showToast('Titik lokasi berhasil dihapus.', 'success');
    loadData();
  }

  function handleExportCsv() {
    if (filteredItems.length === 0) {
      showToast('Tidak ada data fasilitas umum untuk diekspor.', 'info');
      return;
    }
    exportToCsv(
      'rekap-fasum-desa-karangresik.csv',
      [
        { key: 'nama', label: 'Nama Fasilitas' },
        { key: 'kategori', label: 'Kategori' },
        { key: 'dusun', label: 'Dusun' },
        { key: 'alamat', label: 'Alamat' },
        { key: 'lat', label: 'Latitude' },
        { key: 'lng', label: 'Longitude' },
      ],
      filteredItems as unknown as Record<string, unknown>[]
    );
    showToast(`Berhasil mengekspor ${filteredItems.length} data Fasum ke CSV.`, 'success');
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            Kelola Peta & Fasilitas Umum
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Tambahkan titik kantor desa, sekolah, masjid, pustu, atau sarana olahraga.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleExportCsv}
            className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 shadow-sm hover:bg-slate-50"
          >
            <Download className="h-4 w-4 text-emerald-700" />
            Export CSV
          </button>
          <button
            type="button"
            onClick={openCreate}
            className="inline-flex items-center gap-2 rounded-xl bg-emerald-700 px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-emerald-800"
          >
            <Plus className="h-4 w-4" />
            Tambah Lokasi Fasum
          </button>
        </div>
      </div>

      {/* Pencarian & Filter */}
      <div className="flex flex-col gap-3 sm:flex-row">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Cari nama fasilitas, dusun, atau alamat..."
            className="w-full rounded-xl border border-slate-300 bg-white py-2 pl-9 pr-3 text-sm focus:border-emerald-600 focus:outline-none"
          />
        </div>
        <select
          value={filterKategori}
          onChange={(e) => setFilterKategori(e.target.value)}
          className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-700 focus:border-emerald-600 focus:outline-none"
        >
          <option value="Semua">Semua Kategori</option>
          {FASUM_KATEGORI.map((kat) => (
            <option key={kat} value={kat}>
              {kat}
            </option>
          ))}
        </select>
      </div>

      {loading ? (
        <TableRowSkeleton rows={4} />
      ) : filteredItems.length === 0 ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-12 text-center">
          <MapPin className="mx-auto h-10 w-10 text-slate-300" />
          <p className="mt-3 text-sm font-semibold text-slate-700">
            {items.length === 0
              ? 'Belum ada titik fasilitas umum.'
              : 'Lokasi tidak cocok dengan filter.'}
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {filteredItems.map((item) => (
            <div
              key={item.id}
              className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:flex-row sm:items-center"
            >
              <div>
                <span className="inline-block rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-700">
                  {item.kategori}
                </span>
                <h2 className="mt-1 font-bold text-slate-900">{item.nama}</h2>
                <p className="text-xs text-slate-500">
                  {item.dusun || '-'} • {item.alamat || '-'}
                </p>
                <a
                  href={buildGoogleMapsUrl(item.lat, item.lng)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-1.5 inline-flex items-center gap-1 text-xs font-medium text-emerald-700 hover:underline"
                >
                  {item.lat.toFixed(6)}, {item.lng.toFixed(6)}
                  <ExternalLink className="h-3 w-3" />
                </a>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => openEdit(item)}
                  className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                >
                  <Edit2 className="h-3.5 w-3.5" />
                  Edit
                </button>
                <button
                  type="button"
                  onClick={() => handleDelete(item)}
                  className="inline-flex items-center gap-1 rounded-lg border border-red-200 bg-red-50 px-3 py-1.5 text-xs font-semibold text-red-700 hover:bg-red-100"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  Hapus
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
          <div className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-xl">
            <div className="mb-4 flex items-center justify-between border-b border-slate-200 pb-3">
              <h2 className="text-lg font-bold text-slate-900">
                {editingId ? 'Edit Lokasi Fasum' : 'Tambah Lokasi Fasum'}
              </h2>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="rounded-lg p-1 text-slate-500 hover:bg-slate-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Nama Fasilitas *
                </label>
                <input
                  required
                  value={form.nama}
                  onChange={(e) => setForm({ ...form, nama: e.target.value })}
                  placeholder="Kantor Desa Karangresik"
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-emerald-600 focus:outline-none"
                />
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">
                    Kategori *
                  </label>
                  <select
                    value={form.kategori}
                    onChange={(e) => setForm({ ...form, kategori: e.target.value })}
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-emerald-600 focus:outline-none"
                  >
                    {FASUM_KATEGORI.map((kat) => (
                      <option key={kat} value={kat}>
                        {kat}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">
                    Dusun
                  </label>
                  <input
                    value={form.dusun}
                    onChange={(e) => setForm({ ...form, dusun: e.target.value })}
                    placeholder="Dusun Krajan"
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-emerald-600 focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Alamat Singkat
                </label>
                <input
                  value={form.alamat}
                  onChange={(e) => setForm({ ...form, alamat: e.target.value })}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-emerald-600 focus:outline-none"
                />
              </div>

              <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5">
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Tempel Koordinat dari Google Maps *
                </label>
                <input
                  placeholder="-7.304850, 108.230150"
                  value={form.coordInput}
                  onChange={(e) => handleCoordPaste(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-emerald-600 focus:outline-none"
                />
                <div className="mt-2 grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-[11px] text-slate-500">Latitude *</label>
                    <input
                      required
                      value={form.lat}
                      onChange={(e) => setForm({ ...form, lat: e.target.value })}
                      className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs"
                    />
                  </div>
                  <div>
                    <label className="text-[11px] text-slate-500">Longitude *</label>
                    <input
                      required
                      value={form.lng}
                      onChange={(e) => setForm({ ...form, lng: e.target.value })}
                      className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs"
                    />
                  </div>
                </div>
              </div>

              <div className="flex justify-end gap-2 border-t border-slate-200 pt-4">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="rounded-xl border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="inline-flex items-center gap-2 rounded-xl bg-emerald-700 px-5 py-2 text-sm font-semibold text-white hover:bg-emerald-800 disabled:opacity-60"
                >
                  {saving && <Loader2 className="h-4 w-4 animate-spin" />}
                  {editingId ? 'Simpan Perubahan' : 'Simpan Lokasi'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
