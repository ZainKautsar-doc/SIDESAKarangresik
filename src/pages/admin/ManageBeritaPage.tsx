import { FormEvent, useEffect, useMemo, useState } from 'react';
import {
  Edit2,
  Eye,
  EyeOff,
  Loader2,
  Newspaper,
  Plus,
  Search,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { TableRowSkeleton } from '../../components/common/Skeleton';
import { useToast } from '../../components/common/ToastContext';
import { usePageMeta } from '../../hooks/usePageMeta';
import { supabase } from '../../lib/supabase';
import type { Berita } from '../../types/database';
import { formatTanggal } from '../../utils/formatters';
import { slugify } from '../../utils/slugify';
import { deleteStorageFileByUrl, uploadCompressedImage } from '../../utils/storage';

const KATEGORI_BERITA = ['Kegiatan', 'Pengumuman', 'Ekonomi', 'Pembangunan', 'Sosial'];

interface BeritaFormState {
  judul: string;
  slug: string;
  kategori: string;
  konten: string;
  gambar_url: string;
  is_published: boolean;
}

const EMPTY_FORM: BeritaFormState = {
  judul: '',
  slug: '',
  kategori: 'Kegiatan',
  konten: '',
  gambar_url: '',
  is_published: true,
};

export function ManageBeritaPage() {
  usePageMeta('Kelola Berita');
  const { showToast } = useToast();
  const [items, setItems] = useState<Berita[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'published' | 'draft'>('all');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [originalGambarUrl, setOriginalGambarUrl] = useState<string>('');
  const [form, setForm] = useState<BeritaFormState>(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);

  const filteredItems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return items.filter((item) => {
      const matchStatus =
        statusFilter === 'all' ||
        (statusFilter === 'published' && item.is_published) ||
        (statusFilter === 'draft' && !item.is_published);
      const matchQ =
        !q ||
        item.judul.toLowerCase().includes(q) ||
        item.kategori.toLowerCase().includes(q);
      return matchStatus && matchQ;
    });
  }, [items, searchQuery, statusFilter]);

  async function loadData() {
    setLoading(true);
    const { data, error } = await supabase
      .from('berita')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) {
      showToast(`Gagal memuat berita: ${error.message}`, 'error');
    } else {
      setItems((data as Berita[]) ?? []);
    }
    setLoading(false);
  }

  useEffect(() => {
    loadData();
  }, []);

  function openCreate() {
    setEditingId(null);
    setOriginalGambarUrl('');
    setForm(EMPTY_FORM);
    setModalOpen(true);
  }

  function openEdit(item: Berita) {
    setEditingId(item.id);
    setOriginalGambarUrl(item.gambar_url ?? '');
    setForm({
      judul: item.judul,
      slug: item.slug,
      kategori: item.kategori,
      konten: item.konten,
      gambar_url: item.gambar_url ?? '',
      is_published: item.is_published,
    });
    setModalOpen(true);
  }

  function handleJudulChange(judul: string) {
    setForm((prev) => ({
      ...prev,
      judul,
      slug: editingId ? prev.slug : slugify(judul),
    }));
  }

  async function handleFileChange(file: File | undefined) {
    if (!file) return;
    setUploading(true);
    try {
      const url = await uploadCompressedImage(file, 'berita');
      setForm((prev) => ({ ...prev, gambar_url: url }));
      showToast('Gambar sampul berhasil diunggah.', 'success');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Gagal unggah gambar', 'error');
    } finally {
      setUploading(false);
    }
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setSaving(true);

    const finalSlug =
      form.slug.trim() || slugify(form.judul, true);

    const payload = {
      judul: form.judul.trim(),
      slug: finalSlug,
      kategori: form.kategori,
      konten: form.konten.trim(),
      gambar_url: form.gambar_url.trim() || null,
      is_published: form.is_published,
    };

    const { error } = editingId
      ? await supabase.from('berita').update(payload).eq('id', editingId)
      : await supabase.from('berita').insert(payload);

    setSaving(false);
    if (error) {
      if (error.code === '23505') {
        const uniqueSlug = slugify(form.judul, true);
        setForm((prev) => ({ ...prev, slug: uniqueSlug }));
        showToast(
          'Slug sudah dipakai. Slug unik otomatis dibuatkan — silakan klik Simpan lagi.',
          'info'
        );
        return;
      }
      showToast(`Gagal menyimpan berita: ${error.message}`, 'error');
      return;
    }

    if (editingId && originalGambarUrl && originalGambarUrl !== payload.gambar_url) {
      await deleteStorageFileByUrl(originalGambarUrl);
    }

    showToast(
      editingId ? 'Berita berhasil diperbarui.' : 'Berita baru berhasil disimpan.',
      'success'
    );
    setModalOpen(false);
    loadData();
  }

  async function togglePublish(item: Berita) {
    const nextState = !item.is_published;
    const { error } = await supabase
      .from('berita')
      .update({ is_published: nextState })
      .eq('id', item.id);

    if (error) {
      showToast(`Gagal mengubah status: ${error.message}`, 'error');
      return;
    }
    showToast(
      nextState ? 'Berita dipublikasikan.' : 'Berita dipindahkan ke Draft.',
      'success'
    );
    loadData();
  }

  async function handleDelete(item: Berita) {
    if (!window.confirm(`Hapus berita "${item.judul}"?`)) return;
    const { error } = await supabase.from('berita').delete().eq('id', item.id);
    if (error) {
      showToast(`Gagal menghapus: ${error.message}`, 'error');
      return;
    }
    await deleteStorageFileByUrl(item.gambar_url);
    showToast('Berita berhasil dihapus.', 'success');
    loadData();
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            Kelola Berita & Kegiatan
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Tulis artikel kegiatan desa, atur status Publish/Draft, dan unggah foto
            dokumentasi.
          </p>
        </div>
        <button
          type="button"
          onClick={openCreate}
          className="inline-flex items-center gap-2 rounded-xl bg-emerald-700 px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-emerald-800"
        >
          <Plus className="h-4 w-4" />
          Tulis Berita
        </button>
      </div>

      {/* Pencarian & Filter */}
      <div className="flex flex-col gap-3 sm:flex-row">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Cari judul atau kategori berita..."
            className="w-full rounded-xl border border-slate-300 bg-white py-2 pl-9 pr-3 text-sm focus:border-emerald-600 focus:outline-none"
          />
        </div>
        <select
          value={statusFilter}
          onChange={(e) =>
            setStatusFilter(e.target.value as 'all' | 'published' | 'draft')
          }
          className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-700 focus:border-emerald-600 focus:outline-none"
        >
          <option value="all">Semua Status</option>
          <option value="published">Published</option>
          <option value="draft">Draft</option>
        </select>
      </div>

      {loading ? (
        <TableRowSkeleton rows={4} />
      ) : filteredItems.length === 0 ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-12 text-center">
          <Newspaper className="mx-auto h-10 w-10 text-slate-300" />
          <p className="mt-3 text-sm font-semibold text-slate-700">
            {items.length === 0
              ? 'Belum ada berita atau kegiatan.'
              : 'Berita tidak cocok dengan filter.'}
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {filteredItems.map((item) => (
            <div
              key={item.id}
              className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:flex-row sm:items-center"
            >
              <div className="flex items-start gap-4">
                <div className="h-16 w-20 shrink-0 overflow-hidden rounded-xl bg-slate-100">
                  {item.gambar_url ? (
                    <img
                      src={item.gambar_url}
                      alt={item.judul}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center text-slate-400">
                      <Newspaper className="h-6 w-6" />
                    </div>
                  )}
                </div>
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                        item.is_published
                          ? 'bg-emerald-50 text-emerald-700'
                          : 'bg-slate-100 text-slate-600'
                      }`}
                    >
                      {item.is_published ? 'Published' : 'Draft'}
                    </span>
                    <span className="text-xs font-medium text-amber-700">
                      {item.kategori}
                    </span>
                    <span className="text-xs text-slate-400">
                      • {formatTanggal(item.created_at)}
                    </span>
                  </div>
                  <h2 className="mt-1 font-bold text-slate-900">{item.judul}</h2>
                  <p className="mt-0.5 text-xs text-slate-500">/{item.slug}</p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => togglePublish(item)}
                  className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                >
                  {item.is_published ? (
                    <>
                      <EyeOff className="h-3.5 w-3.5" />
                      Jadikan Draft
                    </>
                  ) : (
                    <>
                      <Eye className="h-3.5 w-3.5 text-emerald-700" />
                      Publish
                    </>
                  )}
                </button>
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
          <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white p-6 shadow-xl">
            <div className="mb-4 flex items-center justify-between border-b border-slate-200 pb-3">
              <h2 className="text-lg font-bold text-slate-900">
                {editingId ? 'Edit Berita' : 'Tulis Berita Baru'}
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
                  Judul Berita *
                </label>
                <input
                  required
                  value={form.judul}
                  onChange={(e) => handleJudulChange(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-emerald-600 focus:outline-none"
                />
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">
                    Slug URL *
                  </label>
                  <input
                    required
                    value={form.slug}
                    onChange={(e) => setForm({ ...form, slug: slugify(e.target.value) })}
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-emerald-600 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">
                    Kategori
                  </label>
                  <select
                    value={form.kategori}
                    onChange={(e) => setForm({ ...form, kategori: e.target.value })}
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-emerald-600 focus:outline-none"
                  >
                    {KATEGORI_BERITA.map((kat) => (
                      <option key={kat} value={kat}>
                        {kat}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Isi Artikel *
                </label>
                <textarea
                  required
                  rows={7}
                  value={form.konten}
                  onChange={(e) => setForm({ ...form, konten: e.target.value })}
                  placeholder="Tulis isi berita lengkap di sini..."
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-emerald-600 focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Foto Sampul (otomatis dikompres &lt;400KB)
                </label>
                <div className="flex flex-wrap items-center gap-3">
                  <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50">
                    {uploading ? (
                      <Loader2 className="h-4 w-4 animate-spin text-emerald-700" />
                    ) : (
                      <Upload className="h-4 w-4 text-emerald-700" />
                    )}
                    {uploading ? 'Mengunggah...' : 'Unggah Cover'}
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      disabled={uploading}
                      onChange={(e) => handleFileChange(e.target.files?.[0])}
                    />
                  </label>
                  {form.gambar_url && (
                    <img
                      src={form.gambar_url}
                      alt="Cover"
                      className="h-12 w-20 rounded-lg border border-slate-200 object-cover"
                    />
                  )}
                </div>
              </div>

              <label className="flex items-center gap-2.5 text-sm font-medium text-slate-700">
                <input
                  type="checkbox"
                  checked={form.is_published}
                  onChange={(e) =>
                    setForm({ ...form, is_published: e.target.checked })
                  }
                  className="h-4 w-4 rounded border-slate-300 text-emerald-700 focus:ring-emerald-600"
                />
                Langsung tampilkan ke publik (Publish)
              </label>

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
                  {editingId ? 'Simpan Perubahan' : 'Simpan Berita'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
