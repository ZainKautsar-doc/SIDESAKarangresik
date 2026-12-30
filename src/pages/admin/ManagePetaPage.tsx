import { FormEvent, useEffect, useMemo, useState } from 'react';
import {
  Download,
  Edit2,
  ExternalLink,
  MapPin,
  Plus,
  Search,
  Trash2,
} from 'lucide-react';
import { AdminModal } from '../../components/admin/AdminModal';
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
    <div className="space-y-5 sm:space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-serif text-2xl font-semibold text-ink sm:text-3xl">
            Kelola Peta & Fasilitas Umum
          </h1>
          <p className="mt-1 text-sm text-ink-muted">
            Tambahkan titik kantor desa, sekolah, masjid, pustu, atau sarana olahraga.
          </p>
        </div>
        <div className="grid grid-cols-2 gap-2 sm:flex sm:shrink-0 sm:items-center">
          <button
            type="button"
            onClick={handleExportCsv}
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-paper-line bg-white px-3.5 py-2.5 text-xs font-semibold text-ink shadow-sm hover:bg-paper/60 sm:px-4 sm:text-sm"
          >
            <Download className="h-4 w-4 text-forest-700" />
            Export CSV
          </button>
          <button
            type="button"
            onClick={openCreate}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-forest-700 px-3.5 py-2.5 text-xs font-semibold text-white shadow-sm hover:bg-forest-800 sm:px-4 sm:text-sm"
          >
            <Plus className="h-4 w-4" />
            Tambah Fasum
          </button>
        </div>
      </div>

      {/* Pencarian & Filter */}
      <div className="flex flex-col gap-3 sm:flex-row">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-subtle" />
          <input
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Cari nama fasilitas, dusun, atau alamat..."
            className="w-full rounded-xl border border-paper-line bg-white py-2 pl-9 pr-3 text-sm focus:border-forest-700 focus:outline-none focus:ring-2 focus:ring-forest-700/15"
          />
        </div>
        <select
          value={filterKategori}
          onChange={(e) => setFilterKategori(e.target.value)}
          className="rounded-xl border border-paper-line bg-white px-3 py-2 text-sm text-ink focus:border-forest-700 focus:outline-none focus:ring-2 focus:ring-forest-700/15"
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
        <div className="rounded-2xl border border-paper-line bg-white p-12 text-center">
          <MapPin className="mx-auto h-10 w-10 text-slate-300" />
          <p className="mt-3 text-sm font-semibold text-ink">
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
              className="flex flex-col justify-between gap-3.5 rounded-2xl border border-paper-line bg-white p-4 shadow-sm sm:flex-row sm:items-center sm:gap-4 sm:p-5"
            >
              <div className="min-w-0">
                <span className="inline-block rounded-full bg-forest-50 px-2.5 py-0.5 text-xs font-semibold text-forest-700">
                  {item.kategori}
                </span>
                <h2 className="mt-1 font-bold text-ink">{item.nama}</h2>
                <p className="text-xs text-ink-subtle">
                  {item.dusun || '-'} • {item.alamat || '-'}
                </p>
                <a
                  href={buildGoogleMapsUrl(item.lat, item.lng)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-1.5 inline-flex items-center gap-1 font-mono text-xs font-medium text-forest-700 hover:underline"
                >
                  {item.lat.toFixed(6)}, {item.lng.toFixed(6)}
                  <ExternalLink className="h-3 w-3" />
                </a>
              </div>

              <div className="flex items-center gap-2 border-t border-paper-line/80 pt-3 sm:shrink-0 sm:border-t-0 sm:pt-0">
                <button
                  type="button"
                  onClick={() => openEdit(item)}
                  className="inline-flex flex-1 items-center justify-center gap-1 rounded-lg border border-paper-line px-3 py-2 text-xs font-semibold text-ink hover:bg-paper/60 sm:flex-none sm:py-1.5"
                >
                  <Edit2 className="h-3.5 w-3.5" />
                  Edit
                </button>
                <button
                  type="button"
                  onClick={() => handleDelete(item)}
                  className="inline-flex flex-1 items-center justify-center gap-1 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs font-semibold text-red-700 hover:bg-red-100 sm:flex-none sm:py-1.5"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  Hapus
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      <AdminModal
        open={modalOpen}
        title={editingId ? 'Edit Lokasi Fasum' : 'Tambah Lokasi Fasum'}
        subtitle="Tempel koordinat dari Google Maps untuk memisahkan Latitude & Longitude."
        onClose={() => setModalOpen(false)}
        onSubmit={handleSubmit}
        submitLabel={editingId ? 'Simpan Perubahan' : 'Simpan Lokasi'}
        saving={saving}
        size="lg"
      >
              <div>
                <label className="mb-1 block text-xs font-semibold text-ink">
                  Nama Fasilitas *
                </label>
                <input
                  required
                  value={form.nama}
                  onChange={(e) => setForm({ ...form, nama: e.target.value })}
                  placeholder="Kantor Desa Karangresik"
                  className="w-full rounded-xl border border-paper-line px-3 py-2 text-sm focus:border-forest-700 focus:outline-none focus:ring-2 focus:ring-forest-700/15"
                />
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-ink">
                    Kategori *
                  </label>
                  <select
                    value={form.kategori}
                    onChange={(e) => setForm({ ...form, kategori: e.target.value })}
                    className="w-full rounded-xl border border-paper-line px-3 py-2 text-sm focus:border-forest-700 focus:outline-none focus:ring-2 focus:ring-forest-700/15"
                  >
                    {FASUM_KATEGORI.map((kat) => (
                      <option key={kat} value={kat}>
                        {kat}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-ink">
                    Dusun
                  </label>
                  <input
                    value={form.dusun}
                    onChange={(e) => setForm({ ...form, dusun: e.target.value })}
                    placeholder="contoh: Dusun Gereba Kidul / Pangkalan"
                    className="w-full rounded-xl border border-paper-line px-3 py-2 text-sm focus:border-forest-700 focus:outline-none focus:ring-2 focus:ring-forest-700/15"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-ink">
                  Alamat Singkat
                </label>
                <input
                  value={form.alamat}
                  onChange={(e) => setForm({ ...form, alamat: e.target.value })}
                  className="w-full rounded-xl border border-paper-line px-3 py-2 text-sm focus:border-forest-700 focus:outline-none focus:ring-2 focus:ring-forest-700/15"
                />
              </div>

              <div className="rounded-xl border border-paper-line bg-paper/60 p-3.5">
                <label className="mb-1 block text-xs font-semibold text-ink">
                  Tempel Koordinat dari Google Maps *
                </label>
                <input
                  placeholder="-7.304850, 108.230150"
                  value={form.coordInput}
                  onChange={(e) => handleCoordPaste(e.target.value)}
                  className="w-full rounded-lg border border-paper-line bg-white px-3 py-2 text-sm focus:border-forest-700 focus:outline-none focus:ring-2 focus:ring-forest-700/15"
                />
                <div className="mt-2 grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-xs text-ink-subtle">Latitude *</label>
                    <input
                      required
                      value={form.lat}
                      onChange={(e) => setForm({ ...form, lat: e.target.value })}
                      className="w-full rounded-lg border border-paper-line bg-white px-2.5 py-1.5 text-xs"
                    />
                  </div>
                  <div>
                    <label className="text-xs text-ink-subtle">Longitude *</label>
                    <input
                      required
                      value={form.lng}
                      onChange={(e) => setForm({ ...form, lng: e.target.value })}
                      className="w-full rounded-lg border border-paper-line bg-white px-2.5 py-1.5 text-xs"
                    />
                  </div>
                </div>
              </div>
      </AdminModal>
    </div>
  );
}
