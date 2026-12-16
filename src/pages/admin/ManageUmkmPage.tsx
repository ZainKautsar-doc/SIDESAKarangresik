import { FormEvent, useEffect, useMemo, useState } from 'react';
import {
  Download,
  Edit2,
  Loader2,
  MapPin,
  MessageCircle,
  Plus,
  Search,
  Store,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { TableRowSkeleton } from '../../components/common/Skeleton';
import { useToast } from '../../components/common/ToastContext';
import { usePageMeta } from '../../hooks/usePageMeta';
import { supabase } from '../../lib/supabase';
import type { Umkm, UmkmKategori } from '../../types/database';
import { exportToCsv } from '../../utils/exportCsv';
import {
  buildWhatsAppOrderUrl,
  normalizeWhatsAppNumber,
} from '../../utils/formatWhatsApp';
import { parseCoordinates } from '../../utils/parseCoordinates';
import { deleteStorageFileByUrl, uploadCompressedImage } from '../../utils/storage';

const KATEGORI_LIST: UmkmKategori[] = ['Kuliner', 'Kelontong', 'Jasa', 'Kerajinan'];

interface UmkmFormState {
  nama_usaha: string;
  pemilik: string;
  kategori: string;
  deskripsi: string;
  daftar_produk: string;
  kisaran_harga: string;
  jam_buka: string;
  no_wa: string;
  dusun: string;
  coordInput: string;
  lat: string;
  lng: string;
  foto_url: string;
}

const EMPTY_FORM: UmkmFormState = {
  nama_usaha: '',
  pemilik: '',
  kategori: 'Kuliner',
  deskripsi: '',
  daftar_produk: '',
  kisaran_harga: '',
  jam_buka: '',
  no_wa: '',
  dusun: '',
  coordInput: '',
  lat: '',
  lng: '',
  foto_url: '',
};

export function ManageUmkmPage() {
  usePageMeta('Kelola UMKM');
  const { showToast } = useToast();
  const [items, setItems] = useState<Umkm[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterKategori, setFilterKategori] = useState('Semua');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [originalFotoUrl, setOriginalFotoUrl] = useState<string>('');
  const [form, setForm] = useState<UmkmFormState>(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);

  const filteredItems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return items.filter((item) => {
      const matchKat =
        filterKategori === 'Semua' || item.kategori === filterKategori;
      const matchQ =
        !q ||
        item.nama_usaha.toLowerCase().includes(q) ||
        (item.pemilik?.toLowerCase().includes(q) ?? false) ||
        (item.dusun?.toLowerCase().includes(q) ?? false);
      return matchKat && matchQ;
    });
  }, [items, searchQuery, filterKategori]);

  async function loadData() {
    setLoading(true);
    const { data, error } = await supabase
      .from('umkm')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) {
      showToast(`Gagal memuat UMKM: ${error.message}`, 'error');
    } else {
      setItems((data as Umkm[]) ?? []);
    }
    setLoading(false);
  }

  useEffect(() => {
    loadData();
  }, []);

  function openCreate() {
    setEditingId(null);
    setOriginalFotoUrl('');
    setForm(EMPTY_FORM);
    setModalOpen(true);
  }

  function openEdit(item: Umkm) {
    setEditingId(item.id);
    setOriginalFotoUrl(item.foto_url ?? '');
    setForm({
      nama_usaha: item.nama_usaha,
      pemilik: item.pemilik ?? '',
      kategori: item.kategori,
      deskripsi: item.deskripsi ?? '',
      daftar_produk: item.daftar_produk ?? '',
      kisaran_harga: item.kisaran_harga ?? '',
      jam_buka: item.jam_buka ?? '',
      no_wa: item.no_wa,
      dusun: item.dusun ?? '',
      coordInput:
        item.lat !== null && item.lng !== null ? `${item.lat}, ${item.lng}` : '',
      lat: item.lat !== null ? String(item.lat) : '',
      lng: item.lng !== null ? String(item.lng) : '',
      foto_url: item.foto_url ?? '',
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

  async function handleFileChange(file: File | undefined) {
    if (!file) return;
    setUploading(true);
    try {
      const publicUrl = await uploadCompressedImage(file, 'umkm');
      setForm((prev) => ({ ...prev, foto_url: publicUrl }));
      showToast('Foto berhasil dikompres & diunggah.', 'success');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Gagal unggah foto', 'error');
    } finally {
      setUploading(false);
    }
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    const normalizedWa = normalizeWhatsAppNumber(form.no_wa);
    if (!normalizedWa) {
      showToast('Nomor WhatsApp tidak valid.', 'error');
      return;
    }

    setSaving(true);
    const payload = {
      nama_usaha: form.nama_usaha.trim(),
      pemilik: form.pemilik.trim() || null,
      kategori: form.kategori,
      deskripsi: form.deskripsi.trim() || null,
      daftar_produk: form.daftar_produk.trim() || null,
      kisaran_harga: form.kisaran_harga.trim() || null,
      jam_buka: form.jam_buka.trim() || null,
      no_wa: normalizedWa,
      dusun: form.dusun.trim() || null,
      lat: form.lat ? Number.parseFloat(form.lat) : null,
      lng: form.lng ? Number.parseFloat(form.lng) : null,
      foto_url: form.foto_url.trim() || null,
    };

    const { error } = editingId
      ? await supabase.from('umkm').update(payload).eq('id', editingId)
      : await supabase.from('umkm').insert(payload);

    setSaving(false);
    if (error) {
      showToast(`Gagal menyimpan UMKM: ${error.message}`, 'error');
      return;
    }

    if (editingId && originalFotoUrl && originalFotoUrl !== payload.foto_url) {
      await deleteStorageFileByUrl(originalFotoUrl);
    }

    showToast(
      editingId ? 'Data UMKM berhasil diperbarui.' : 'UMKM baru berhasil ditambahkan.',
      'success'
    );
    setModalOpen(false);
    loadData();
  }

  async function handleDelete(item: Umkm) {
    if (!window.confirm(`Hapus UMKM "${item.nama_usaha}"?`)) return;
    const { error } = await supabase.from('umkm').delete().eq('id', item.id);
    if (error) {
      showToast(`Gagal menghapus: ${error.message}`, 'error');
      return;
    }
    await deleteStorageFileByUrl(item.foto_url);
    showToast('Data UMKM berhasil dihapus.', 'success');
    loadData();
  }

  function handleExportCsv() {
    if (filteredItems.length === 0) {
      showToast('Tidak ada data UMKM untuk diekspor.', 'info');
      return;
    }
    exportToCsv(
      'rekap-umkm-desa-karangresik.csv',
      [
        { key: 'nama_usaha', label: 'Nama Usaha' },
        { key: 'pemilik', label: 'Pemilik' },
        { key: 'kategori', label: 'Kategori' },
        { key: 'daftar_produk', label: 'Daftar Produk' },
        { key: 'kisaran_harga', label: 'Kisaran Harga' },
        { key: 'jam_buka', label: 'Jam Buka' },
        { key: 'no_wa', label: 'WhatsApp' },
        { key: 'dusun', label: 'Dusun' },
        { key: 'lat', label: 'Latitude' },
        { key: 'lng', label: 'Longitude' },
      ],
      filteredItems as unknown as Record<string, unknown>[]
    );
    showToast(`Berhasil mengekspor ${filteredItems.length} data UMKM ke CSV.`, 'success');
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Kelola Direktori UMKM</h1>
          <p className="mt-1 text-sm text-slate-600">
            Tambah, ubah, atau hapus katalog usaha warga (otomatis tampil di peta jika
            koordinat diisi).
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
            Tambah UMKM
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
            placeholder="Cari nama usaha, pemilik, atau dusun..."
            className="w-full rounded-xl border border-slate-300 bg-white py-2 pl-9 pr-3 text-sm focus:border-emerald-600 focus:outline-none"
          />
        </div>
        <select
          value={filterKategori}
          onChange={(e) => setFilterKategori(e.target.value)}
          className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-700 focus:border-emerald-600 focus:outline-none"
        >
          <option value="Semua">Semua Kategori</option>
          {KATEGORI_LIST.map((kat) => (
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
          <Store className="mx-auto h-10 w-10 text-slate-300" />
          <p className="mt-3 text-sm font-semibold text-slate-700">
            {items.length === 0 ? 'Belum ada data UMKM.' : 'UMKM tidak cocok dengan filter.'}
          </p>
          {items.length === 0 && (
            <button
              type="button"
              onClick={openCreate}
              className="mt-4 inline-flex items-center gap-1.5 rounded-xl bg-emerald-700 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-800"
            >
              <Plus className="h-4 w-4" />
              Tambah UMKM Pertama
            </button>
          )}
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {filteredItems.map((item) => (
            <div
              key={item.id}
              className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:flex-row"
            >
              <div className="flex gap-4">
                <div className="h-20 w-20 shrink-0 overflow-hidden rounded-xl bg-emerald-50">
                  {item.foto_url ? (
                    <img
                      src={item.foto_url}
                      alt={item.nama_usaha}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center text-emerald-700/50">
                      <Store className="h-7 w-7" />
                    </div>
                  )}
                </div>
                <div className="min-w-0">
                  <span className="inline-block rounded-full bg-amber-50 px-2.5 py-0.5 text-[11px] font-semibold text-amber-700">
                    {item.kategori}
                  </span>
                  <h2 className="mt-1 font-bold text-slate-900">{item.nama_usaha}</h2>
                  <p className="text-xs text-slate-500">
                    {item.pemilik || 'Pemilik -'} • {item.dusun || 'Dusun -'}
                  </p>
                  <div className="mt-2 flex flex-wrap items-center gap-3 text-xs">
                    <a
                      href={buildWhatsAppOrderUrl(item.no_wa, item.nama_usaha)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 font-medium text-green-700 hover:underline"
                    >
                      <MessageCircle className="h-3.5 w-3.5" />
                      {item.no_wa}
                    </a>
                    {item.lat !== null && item.lng !== null && (
                      <span className="inline-flex items-center gap-1 text-emerald-700">
                        <MapPin className="h-3.5 w-3.5" />
                        Terpasang di Peta
                      </span>
                    )}
                  </div>
                </div>
              </div>

              <div className="flex shrink-0 items-start gap-2">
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

      {/* Modal Form */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
          <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white p-6 shadow-xl">
            <div className="mb-4 flex items-center justify-between border-b border-slate-200 pb-3">
              <h2 className="text-lg font-bold text-slate-900">
                {editingId ? 'Edit Data UMKM' : 'Tambah UMKM Baru'}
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
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">
                    Nama Usaha *
                  </label>
                  <input
                    required
                    value={form.nama_usaha}
                    onChange={(e) => setForm({ ...form, nama_usaha: e.target.value })}
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-emerald-600 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">
                    Kategori *
                  </label>
                  <select
                    value={form.kategori}
                    onChange={(e) => setForm({ ...form, kategori: e.target.value })}
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-emerald-600 focus:outline-none"
                  >
                    {KATEGORI_LIST.map((kat) => (
                      <option key={kat} value={kat}>
                        {kat}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">
                    Nama Pemilik
                  </label>
                  <input
                    value={form.pemilik}
                    onChange={(e) => setForm({ ...form, pemilik: e.target.value })}
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-emerald-600 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">
                    Nomor WhatsApp * (otomatis format 628...)
                  </label>
                  <input
                    required
                    placeholder="0812-3456-7890"
                    value={form.no_wa}
                    onChange={(e) => setForm({ ...form, no_wa: e.target.value })}
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-emerald-600 focus:outline-none"
                  />
                  {form.no_wa && (
                    <p className="mt-1 text-[11px] text-emerald-700">
                      Tersimpan sebagai: {normalizeWhatsAppNumber(form.no_wa)}
                    </p>
                  )}
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">
                    Kisaran Harga
                  </label>
                  <input
                    placeholder="Rp 10.000 - Rp 50.000"
                    value={form.kisaran_harga}
                    onChange={(e) => setForm({ ...form, kisaran_harga: e.target.value })}
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-emerald-600 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">
                    Jam Buka
                  </label>
                  <input
                    placeholder="Senin - Sabtu, 08.00 - 17.00 WIB"
                    value={form.jam_buka}
                    onChange={(e) => setForm({ ...form, jam_buka: e.target.value })}
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-emerald-600 focus:outline-none"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="mb-1 block text-xs font-semibold text-slate-700">
                    Dusun / Lokasi
                  </label>
                  <input
                    placeholder="Dusun Karangresik Krajan"
                    value={form.dusun}
                    onChange={(e) => setForm({ ...form, dusun: e.target.value })}
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-emerald-600 focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Daftar Produk / Layanan
                </label>
                <input
                  placeholder="Pisahkan dengan koma, misal: Keripik Singkong, Sale Pisang"
                  value={form.daftar_produk}
                  onChange={(e) => setForm({ ...form, daftar_produk: e.target.value })}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-emerald-600 focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Deskripsi Singkat
                </label>
                <textarea
                  rows={3}
                  value={form.deskripsi}
                  onChange={(e) => setForm({ ...form, deskripsi: e.target.value })}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-emerald-600 focus:outline-none"
                />
              </div>

              {/* Parser Koordinat Google Maps */}
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5">
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Tempel Koordinat dari Google Maps (opsional agar muncul di Peta)
                </label>
                <input
                  placeholder="-7.304210, 108.229450"
                  value={form.coordInput}
                  onChange={(e) => handleCoordPaste(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-emerald-600 focus:outline-none"
                />
                <div className="mt-2 grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-[11px] text-slate-500">Latitude</label>
                    <input
                      value={form.lat}
                      onChange={(e) => setForm({ ...form, lat: e.target.value })}
                      placeholder="-7.304210"
                      className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs"
                    />
                  </div>
                  <div>
                    <label className="text-[11px] text-slate-500">Longitude</label>
                    <input
                      value={form.lng}
                      onChange={(e) => setForm({ ...form, lng: e.target.value })}
                      placeholder="108.229450"
                      className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs"
                    />
                  </div>
                </div>
              </div>

              {/* Upload Foto Terkompresi */}
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Foto Usaha / Produk (otomatis dikompres &lt;400KB)
                </label>
                <div className="flex flex-wrap items-center gap-3">
                  <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50">
                    {uploading ? (
                      <Loader2 className="h-4 w-4 animate-spin text-emerald-700" />
                    ) : (
                      <Upload className="h-4 w-4 text-emerald-700" />
                    )}
                    {uploading ? 'Mengompres & Mengunggah...' : 'Pilih Foto'}
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      disabled={uploading}
                      onChange={(e) => handleFileChange(e.target.files?.[0])}
                    />
                  </label>
                  {form.foto_url && (
                    <img
                      src={form.foto_url}
                      alt="Preview"
                      className="h-12 w-12 rounded-lg border border-slate-200 object-cover"
                    />
                  )}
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
                  disabled={saving || uploading}
                  className="inline-flex items-center gap-2 rounded-xl bg-emerald-700 px-5 py-2 text-sm font-semibold text-white hover:bg-emerald-800 disabled:opacity-60"
                >
                  {saving && <Loader2 className="h-4 w-4 animate-spin" />}
                  {editingId ? 'Simpan Perubahan' : 'Simpan UMKM'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
