import { FormEvent, useEffect, useState } from 'react';
import {
  Download,
  Edit2,
  Loader2,
  Plus,
  Trash2,
  Upload,
  UserCircle2,
  Users,
} from 'lucide-react';
import { AdminModal } from '../../components/admin/AdminModal';
import { TableRowSkeleton } from '../../components/common/Skeleton';
import { useToast } from '../../components/common/ToastContext';
import { usePageMeta } from '../../hooks/usePageMeta';
import { supabase } from '../../lib/supabase';
import type { PerangkatDesa } from '../../types/database';
import { exportToCsv } from '../../utils/exportCsv';
import { deleteStorageFileByUrl, uploadCompressedImage } from '../../utils/storage';

interface PerangkatFormState {
  nama: string;
  jabatan: string;
  urutan: string;
  foto_url: string;
}

const EMPTY_FORM: PerangkatFormState = {
  nama: '',
  jabatan: '',
  urutan: '10',
  foto_url: '',
};

export function ManagePerangkatPage() {
  usePageMeta('Kelola Perangkat Desa');
  const { showToast } = useToast();
  const [items, setItems] = useState<PerangkatDesa[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [originalFotoUrl, setOriginalFotoUrl] = useState<string>('');
  const [form, setForm] = useState<PerangkatFormState>(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);

  async function loadData() {
    setLoading(true);
    const { data, error } = await supabase
      .from('perangkat_desa')
      .select('*')
      .order('urutan', { ascending: true });
    if (error) {
      showToast(`Gagal memuat perangkat desa: ${error.message}`, 'error');
    } else {
      setItems((data as PerangkatDesa[]) ?? []);
    }
    setLoading(false);
  }

  useEffect(() => {
    loadData();
  }, []);

  function openCreate() {
    setEditingId(null);
    setOriginalFotoUrl('');
    setForm({ ...EMPTY_FORM, urutan: String(items.length + 1) });
    setModalOpen(true);
  }

  function openEdit(item: PerangkatDesa) {
    setEditingId(item.id);
    setOriginalFotoUrl(item.foto_url ?? '');
    setForm({
      nama: item.nama,
      jabatan: item.jabatan,
      urutan: String(item.urutan),
      foto_url: item.foto_url ?? '',
    });
    setModalOpen(true);
  }

  async function handleFileChange(file: File | undefined) {
    if (!file) return;
    setUploading(true);
    try {
      const url = await uploadCompressedImage(file, 'desa', 'perangkat');
      setForm((prev) => ({ ...prev, foto_url: url }));
      showToast('Foto perangkat berhasil diunggah.', 'success');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Gagal unggah foto', 'error');
    } finally {
      setUploading(false);
    }
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setSaving(true);

    const payload = {
      nama: form.nama.trim(),
      jabatan: form.jabatan.trim(),
      urutan: Number.parseInt(form.urutan, 10) || 99,
      foto_url: form.foto_url.trim() || null,
    };

    const { error } = editingId
      ? await supabase.from('perangkat_desa').update(payload).eq('id', editingId)
      : await supabase.from('perangkat_desa').insert(payload);

    setSaving(false);
    if (error) {
      showToast(`Gagal menyimpan: ${error.message}`, 'error');
      return;
    }

    if (editingId && originalFotoUrl && originalFotoUrl !== payload.foto_url) {
      await deleteStorageFileByUrl(originalFotoUrl);
    }

    showToast(
      editingId
        ? 'Data perangkat desa berhasil diperbarui.'
        : 'Perangkat desa berhasil ditambahkan.',
      'success'
    );
    setModalOpen(false);
    loadData();
  }

  async function handleDelete(item: PerangkatDesa) {
    if (!window.confirm(`Hapus perangkat "${item.nama}"?`)) return;
    const { error } = await supabase
      .from('perangkat_desa')
      .delete()
      .eq('id', item.id);
    if (error) {
      showToast(`Gagal menghapus: ${error.message}`, 'error');
      return;
    }
    await deleteStorageFileByUrl(item.foto_url);
    showToast('Data perangkat desa berhasil dihapus.', 'success');
    loadData();
  }

  function handleExportCsv() {
    if (items.length === 0) {
      showToast('Tidak ada data perangkat desa untuk diekspor.', 'info');
      return;
    }
    exportToCsv(
      'rekap-perangkat-desa-karangresik.csv',
      [
        { key: 'urutan', label: 'Urutan' },
        { key: 'nama', label: 'Nama Lengkap' },
        { key: 'jabatan', label: 'Jabatan' },
      ],
      items as unknown as Record<string, unknown>[]
    );
    showToast(`Berhasil mengekspor ${items.length} data perangkat desa ke CSV.`, 'success');
  }

  return (
    <div className="space-y-5 sm:space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-serif text-2xl font-semibold text-ink sm:text-3xl">
            Kelola Perangkat & Struktur Desa
          </h1>
          <p className="mt-1 text-sm text-ink-muted">
            Kelola nama, jabatan, urutan tampil, dan foto perangkat Pemerintah Desa
            Karangresik.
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
            Tambah Perangkat
          </button>
        </div>
      </div>

      {loading ? (
        <TableRowSkeleton rows={4} />
      ) : items.length === 0 ? (
        <div className="rounded-2xl border border-paper-line bg-white p-12 text-center">
          <Users className="mx-auto h-10 w-10 text-slate-300" />
          <p className="mt-3 text-sm font-semibold text-ink">
            Belum ada data perangkat desa.
          </p>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((item) => (
            <div
              key={item.id}
              className="flex flex-col justify-between rounded-2xl border border-paper-line bg-white p-5 shadow-sm"
            >
              <div className="flex items-center gap-4">
                {item.foto_url ? (
                  <img
                    src={item.foto_url}
                    alt={item.nama}
                    className="h-16 w-16 shrink-0 rounded-full object-cover ring-2 ring-forest-100"
                  />
                ) : (
                  <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full bg-forest-50 text-forest-700">
                    <UserCircle2 className="h-10 w-10" />
                  </div>
                )}
                <div className="min-w-0">
                  <span className="text-xs font-semibold text-ink-subtle">
                    Urutan #{item.urutan}
                  </span>
                  <h2 className="truncate font-bold text-ink">{item.nama}</h2>
                  <p className="text-xs font-medium text-ochre-700">{item.jabatan}</p>
                </div>
              </div>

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
          ))}
        </div>
      )}

      <AdminModal
        open={modalOpen}
        title={editingId ? 'Edit Perangkat Desa' : 'Tambah Perangkat Desa'}
        subtitle="Perangkat urutan #1 otomatis tampil paling awal di Struktur Perangkat Desa."
        onClose={() => setModalOpen(false)}
        onSubmit={handleSubmit}
        submitLabel={editingId ? 'Simpan Perubahan' : 'Simpan'}
        saving={saving}
        disabled={uploading}
        size="md"
      >
              <div>
                <label className="mb-1 block text-xs font-semibold text-ink">
                  Nama Lengkap & Gelar *
                </label>
                <input
                  required
                  value={form.nama}
                  onChange={(e) => setForm({ ...form, nama: e.target.value })}
                  className="w-full rounded-xl border border-paper-line px-3 py-2 text-sm focus:border-forest-700 focus:outline-none focus:ring-2 focus:ring-forest-700/15"
                />
              </div>

              <div className="grid gap-3 sm:grid-cols-3">
                <div className="col-span-2">
                  <label className="mb-1 block text-xs font-semibold text-ink">
                    Jabatan *
                  </label>
                  <input
                    required
                    value={form.jabatan}
                    onChange={(e) => setForm({ ...form, jabatan: e.target.value })}
                    placeholder="Kepala Desa"
                    className="w-full rounded-xl border border-paper-line px-3 py-2 text-sm focus:border-forest-700 focus:outline-none focus:ring-2 focus:ring-forest-700/15"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-ink">
                    Urutan
                  </label>
                  <input
                    type="number"
                    min={1}
                    value={form.urutan}
                    onChange={(e) => setForm({ ...form, urutan: e.target.value })}
                    className="w-full rounded-xl border border-paper-line px-3 py-2 text-sm focus:border-forest-700 focus:outline-none focus:ring-2 focus:ring-forest-700/15"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-ink">
                  Foto Profil (otomatis dikompres)
                </label>
                <div className="flex items-center gap-3">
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
                  {form.foto_url && (
                    <img
                      src={form.foto_url}
                      alt="Preview"
                      className="h-12 w-12 rounded-full border border-paper-line object-cover"
                    />
                  )}
                </div>
              </div>
      </AdminModal>
    </div>
  );
}
