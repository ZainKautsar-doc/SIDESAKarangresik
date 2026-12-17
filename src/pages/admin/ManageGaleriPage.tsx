import { FormEvent, useEffect, useMemo, useState } from 'react';
import {
  Edit2,
  ImageIcon,
  Loader2,
  Plus,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { CardSkeleton } from '../../components/common/Skeleton';
import { useToast } from '../../components/common/ToastContext';
import { usePageMeta } from '../../hooks/usePageMeta';
import { supabase } from '../../lib/supabase';
import type { GaleriItem, GaleriKategori } from '../../types/database';
import { formatTanggal } from '../../utils/formatters';
import { deleteStorageFileByUrl, uploadCompressedImage } from '../../utils/storage';

const GALERI_KATEGORI: GaleriKategori[] = [
  'Kegiatan',
  'Potensi Desa',
  'Pembangunan',
  'UMKM',
];

interface GaleriFormState {
  judul: string;
  kategori: string;
  keterangan: string;
  foto_url: string;
  tanggal: string;
}

const EMPTY_FORM: GaleriFormState = {
  judul: '',
  kategori: 'Kegiatan',
  keterangan: '',
  foto_url: '',
  tanggal: new Date().toISOString().slice(0, 10),
};

export function ManageGaleriPage() {
  usePageMeta('Kelola Galeri Desa');
  const { showToast } = useToast();
  const [items, setItems] = useState<GaleriItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [filterKategori, setFilterKategori] = useState('Semua');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [originalFotoUrl, setOriginalFotoUrl] = useState('');
  const [form, setForm] = useState<GaleriFormState>(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);

  async function loadData() {
    setLoading(true);
    const { data, error } = await supabase
      .from('galeri')
      .select('*')
      .order('tanggal', { ascending: false });
    if (error) {
      showToast(`Gagal memuat galeri: ${error.message}`, 'error');
    } else {
      setItems((data as GaleriItem[]) ?? []);
    }
    setLoading(false);
  }

  useEffect(() => {
    loadData();
  }, []);

  const filteredItems = useMemo(() => {
    if (filterKategori === 'Semua') return items;
    return items.filter((item) => item.kategori === filterKategori);
  }, [items, filterKategori]);

  function openCreate() {
    setEditingId(null);
    setOriginalFotoUrl('');
    setForm(EMPTY_FORM);
    setModalOpen(true);
  }

  function openEdit(item: GaleriItem) {
    setEditingId(item.id);
    setOriginalFotoUrl(item.foto_url);
    setForm({
      judul: item.judul,
      kategori: item.kategori,
      keterangan: item.keterangan ?? '',
      foto_url: item.foto_url,
      tanggal: item.tanggal ?? new Date().toISOString().slice(0, 10),
    });
    setModalOpen(true);
  }

  async function handleFileChange(file: File | undefined) {
    if (!file) return;
    setUploading(true);
    try {
      const url = await uploadCompressedImage(file, 'desa', 'galeri');
      setForm((prev) => ({ ...prev, foto_url: url }));
      showToast('Foto berhasil dikompres & diunggah.', 'success');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Gagal unggah foto', 'error');
    } finally {
      setUploading(false);
    }
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!form.foto_url.trim()) {
      showToast('Silakan unggah foto terlebih dahulu.', 'error');
      return;
    }

    setSaving(true);
    const payload = {
      judul: form.judul.trim(),
      kategori: form.kategori,
      keterangan: form.keterangan.trim() || null,
      foto_url: form.foto_url.trim(),
      tanggal: form.tanggal || null,
    };

    const { error } = editingId
      ? await supabase.from('galeri').update(payload).eq('id', editingId)
      : await supabase.from('galeri').insert(payload);

    setSaving(false);
    if (error) {
      showToast(`Gagal menyimpan foto: ${error.message}`, 'error');
      return;
    }

    if (editingId && originalFotoUrl && originalFotoUrl !== payload.foto_url) {
      await deleteStorageFileByUrl(originalFotoUrl);
    }

    showToast(
      editingId ? 'Foto galeri berhasil diperbarui.' : 'Foto berhasil ditambahkan ke galeri.',
      'success'
    );
    setModalOpen(false);
    loadData();
  }

  async function handleDelete(item: GaleriItem) {
    if (!window.confirm(`Hapus foto "${item.judul}" dari galeri?`)) return;
    const { error } = await supabase.from('galeri').delete().eq('id', item.id);
    if (error) {
      showToast(`Gagal menghapus: ${error.message}`, 'error');
      return;
    }
    await deleteStorageFileByUrl(item.foto_url);
    showToast('Foto galeri berhasil dihapus.', 'success');
    loadData();
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Kelola Galeri Desa</h1>
          <p className="mt-1 text-sm text-slate-600">
            Unggah dokumentasi foto kegiatan, potensi alam, pembangunan, dan UMKM
            (otomatis terkompresi).
          </p>
        </div>
        <button
          type="button"
          onClick={openCreate}
          className="inline-flex items-center gap-2 rounded-xl bg-emerald-700 px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-emerald-800"
        >
          <Plus className="h-4 w-4" />
          Unggah Foto
        </button>
      </div>

      <div className="flex flex-wrap gap-2">
        {['Semua', ...GALERI_KATEGORI].map((kat) => (
          <button
            key={kat}
            type="button"
            onClick={() => setFilterKategori(kat)}
            className={`rounded-full px-4 py-1.5 text-xs font-semibold transition-colors ${
              filterKategori === kat
                ? 'bg-emerald-700 text-white'
                : 'bg-white text-slate-700 ring-1 ring-slate-200 hover:bg-emerald-50'
            }`}
          >
            {kat}
          </button>
        ))}
      </div>

      {loading ? (
        <CardSkeleton count={3} />
      ) : filteredItems.length === 0 ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-12 text-center">
          <ImageIcon className="mx-auto h-10 w-10 text-slate-300" />
          <p className="mt-3 text-sm font-semibold text-slate-700">
            Belum ada foto pada kategori ini.
          </p>
        </div>
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {filteredItems.map((item) => (
            <div
              key={item.id}
              className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm"
            >
              <div className="relative h-48 bg-slate-100">
                <img
                  src={item.foto_url}
                  alt={item.judul}
                  className="h-full w-full object-cover"
                />
                <span className="absolute left-3 top-3 rounded-full bg-slate-900/75 px-2.5 py-0.5 text-[11px] font-semibold text-white">
                  {item.kategori}
                </span>
              </div>
              <div className="p-4">
                <h2 className="line-clamp-1 font-bold text-slate-900">{item.judul}</h2>
                {item.tanggal && (
                  <p className="mt-0.5 text-[11px] text-slate-400">
                    {formatTanggal(item.tanggal)}
                  </p>
                )}
                <div className="mt-4 flex justify-end gap-2 border-t border-slate-100 pt-3">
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
            </div>
          ))}
        </div>
      )}

      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
          <div className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-xl">
            <div className="mb-4 flex items-center justify-between border-b border-slate-200 pb-3">
              <h2 className="text-lg font-bold text-slate-900">
                {editingId ? 'Edit Foto Galeri' : 'Unggah Foto Galeri'}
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
                  Foto Dokumentasi * (otomatis dikompres &lt;400KB)
                </label>
                <div className="flex flex-wrap items-center gap-3">
                  <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50">
                    {uploading ? (
                      <Loader2 className="h-4 w-4 animate-spin text-emerald-700" />
                    ) : (
                      <Upload className="h-4 w-4 text-emerald-700" />
                    )}
                    {uploading ? 'Mengunggah...' : 'Pilih Foto'}
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      disabled={uploading}
                      onChange={(e) => handleFileChange(e.target.files?.[0])}
                    />
                  </label>
                </div>
                {form.foto_url && (
                  <img
                    src={form.foto_url}
                    alt="Preview"
                    className="mt-3 max-h-48 w-full rounded-xl border border-slate-200 object-cover"
                  />
                )}
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Judul Foto *
                </label>
                <input
                  required
                  value={form.judul}
                  onChange={(e) => setForm({ ...form, judul: e.target.value })}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-emerald-600 focus:outline-none"
                />
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">
                    Kategori
                  </label>
                  <select
                    value={form.kategori}
                    onChange={(e) => setForm({ ...form, kategori: e.target.value })}
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-emerald-600 focus:outline-none"
                  >
                    {GALERI_KATEGORI.map((kat) => (
                      <option key={kat} value={kat}>
                        {kat}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">
                    Tanggal Foto
                  </label>
                  <input
                    type="date"
                    value={form.tanggal}
                    onChange={(e) => setForm({ ...form, tanggal: e.target.value })}
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-emerald-600 focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Keterangan Singkat
                </label>
                <textarea
                  rows={2}
                  value={form.keterangan}
                  onChange={(e) => setForm({ ...form, keterangan: e.target.value })}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-emerald-600 focus:outline-none"
                />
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
                  {editingId ? 'Simpan Perubahan' : 'Simpan Foto'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
