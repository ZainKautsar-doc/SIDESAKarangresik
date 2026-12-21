import { FormEvent, useEffect, useMemo, useState } from 'react';
import {
  Edit2,
  ImageIcon,
  Loader2,
  Plus,
  Trash2,
  Upload,
} from 'lucide-react';
import { AdminModal } from '../../components/admin/AdminModal';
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
    <div className="space-y-5 sm:space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-serif text-2xl font-semibold text-ink sm:text-3xl">
            Kelola Galeri Desa
          </h1>
          <p className="mt-1 text-sm text-ink-muted">
            Unggah dokumentasi foto kegiatan, potensi alam, pembangunan, dan UMKM
            (otomatis terkompresi).
          </p>
        </div>
        <button
          type="button"
          onClick={openCreate}
          className="inline-flex w-full shrink-0 items-center justify-center gap-2 rounded-xl bg-forest-700 px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-forest-800 sm:w-auto"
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
                ? 'bg-forest-700 text-white'
                : 'bg-white text-ink ring-1 ring-slate-200 hover:bg-forest-50'
            }`}
          >
            {kat}
          </button>
        ))}
      </div>

      {loading ? (
        <CardSkeleton count={3} />
      ) : filteredItems.length === 0 ? (
        <div className="rounded-2xl border border-paper-line bg-white p-12 text-center">
          <ImageIcon className="mx-auto h-10 w-10 text-slate-300" />
          <p className="mt-3 text-sm font-semibold text-ink">
            Belum ada foto pada kategori ini.
          </p>
        </div>
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {filteredItems.map((item) => (
            <div
              key={item.id}
              className="overflow-hidden rounded-2xl border border-paper-line bg-white shadow-sm"
            >
              <div className="relative h-48 bg-slate-100">
                <img
                  src={item.foto_url}
                  alt={item.judul}
                  className="h-full w-full object-cover"
                />
                <span className="absolute left-3 top-3 rounded-full bg-slate-900/75 px-2.5 py-0.5 text-xs font-semibold text-white">
                  {item.kategori}
                </span>
              </div>
              <div className="p-4">
                <h2 className="line-clamp-1 font-bold text-ink">{item.judul}</h2>
                {item.tanggal && (
                  <p className="mt-0.5 text-xs text-ink-subtle">
                    {formatTanggal(item.tanggal)}
                  </p>
                )}
                <div className="mt-4 flex gap-2 border-t border-slate-100 pt-3 sm:justify-end">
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
            </div>
          ))}
        </div>
      )}

      <AdminModal
        open={modalOpen}
        title={editingId ? 'Edit Foto Galeri' : 'Unggah Foto Galeri'}
        subtitle="Foto otomatis dikompres agar ringan saat dibuka warga."
        onClose={() => setModalOpen(false)}
        onSubmit={handleSubmit}
        submitLabel={editingId ? 'Simpan Perubahan' : 'Simpan Foto'}
        saving={saving}
        disabled={uploading}
        size="lg"
      >
              <div>
                <label className="mb-1 block text-xs font-semibold text-ink">
                  Foto Dokumentasi * (otomatis dikompres &lt;400KB)
                </label>
                <div className="flex flex-wrap items-center gap-3">
                  <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-paper-line bg-white px-3.5 py-2 text-xs font-semibold text-ink hover:bg-paper/60">
                    {uploading ? (
                      <Loader2 className="h-4 w-4 animate-spin text-forest-700" />
                    ) : (
                      <Upload className="h-4 w-4 text-forest-700" />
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
                    className="mt-3 max-h-48 w-full rounded-xl border border-paper-line object-cover"
                  />
                )}
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-ink">
                  Judul Foto *
                </label>
                <input
                  required
                  value={form.judul}
                  onChange={(e) => setForm({ ...form, judul: e.target.value })}
                  className="w-full rounded-xl border border-paper-line px-3 py-2 text-sm focus:border-forest-700 focus:outline-none focus:ring-2 focus:ring-forest-700/15"
                />
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-ink">
                    Kategori
                  </label>
                  <select
                    value={form.kategori}
                    onChange={(e) => setForm({ ...form, kategori: e.target.value })}
                    className="w-full rounded-xl border border-paper-line px-3 py-2 text-sm focus:border-forest-700 focus:outline-none focus:ring-2 focus:ring-forest-700/15"
                  >
                    {GALERI_KATEGORI.map((kat) => (
                      <option key={kat} value={kat}>
                        {kat}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-ink">
                    Tanggal Foto
                  </label>
                  <input
                    type="date"
                    value={form.tanggal}
                    onChange={(e) => setForm({ ...form, tanggal: e.target.value })}
                    className="w-full rounded-xl border border-paper-line px-3 py-2 text-sm focus:border-forest-700 focus:outline-none focus:ring-2 focus:ring-forest-700/15"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-ink">
                  Keterangan Singkat
                </label>
                <textarea
                  rows={2}
                  value={form.keterangan}
                  onChange={(e) => setForm({ ...form, keterangan: e.target.value })}
                  className="w-full rounded-xl border border-paper-line px-3 py-2 text-sm focus:border-forest-700 focus:outline-none focus:ring-2 focus:ring-forest-700/15"
                />
              </div>
      </AdminModal>
    </div>
  );
}
