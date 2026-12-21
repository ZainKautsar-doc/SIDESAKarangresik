import { FormEvent, useEffect, useMemo, useRef, useState } from 'react';
import {
  Bold,
  Edit2,
  Eye,
  EyeOff,
  Heading2,
  ImagePlus,
  Italic,
  List,
  Loader2,
  Newspaper,
  Plus,
  Quote,
  Search,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { AdminModal } from '../../components/admin/AdminModal';
import { TableRowSkeleton } from '../../components/common/Skeleton';
import { useToast } from '../../components/common/ToastContext';
import { usePageMeta } from '../../hooks/usePageMeta';
import { supabase } from '../../lib/supabase';
import type { Berita } from '../../types/database';
import {
  ArticleBody,
  estimateReadingMinutes,
} from '../../utils/articleContent';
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
  galeri_urls: string[];
  is_published: boolean;
}

const EMPTY_FORM: BeritaFormState = {
  judul: '',
  slug: '',
  kategori: 'Kegiatan',
  konten: '',
  gambar_url: '',
  galeri_urls: [],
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
  const [originalGaleriUrls, setOriginalGaleriUrls] = useState<string[]>([]);
  const [form, setForm] = useState<BeritaFormState>(EMPTY_FORM);
  const [editorTab, setEditorTab] = useState<'write' | 'preview'>('write');
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [uploadingInline, setUploadingInline] = useState(false);
  const [uploadingGallery, setUploadingGallery] = useState(false);
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);

  function insertFormat(prefix: string, suffix = '', placeholder = 'teks') {
    const el = textareaRef.current;
    if (!el) {
      setForm((prev) => ({
        ...prev,
        konten: `${prev.konten}${prev.konten ? '\n\n' : ''}${prefix}${placeholder}${suffix}`,
      }));
      return;
    }
    const start = el.selectionStart;
    const end = el.selectionEnd;
    const selected = form.konten.slice(start, end) || placeholder;
    const nextContent =
      form.konten.slice(0, start) +
      prefix +
      selected +
      suffix +
      form.konten.slice(end);
    setForm((prev) => ({ ...prev, konten: nextContent }));
    window.setTimeout(() => {
      el.focus();
      el.setSelectionRange(
        start + prefix.length,
        start + prefix.length + selected.length
      );
    }, 0);
  }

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
    setOriginalGaleriUrls([]);
    setForm(EMPTY_FORM);
    setEditorTab('write');
    setModalOpen(true);
  }

  function openEdit(item: Berita) {
    setEditingId(item.id);
    setOriginalGambarUrl(item.gambar_url ?? '');
    const galeri = Array.isArray(item.galeri_urls) ? item.galeri_urls : [];
    setOriginalGaleriUrls(galeri);
    setEditorTab('write');
    setForm({
      judul: item.judul,
      slug: item.slug,
      kategori: item.kategori,
      konten: item.konten,
      gambar_url: item.gambar_url ?? '',
      galeri_urls: galeri,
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

  async function handleInlineImageUpload(file: File | undefined) {
    if (!file) return;
    setUploadingInline(true);
    try {
      const url = await uploadCompressedImage(file, 'berita', 'inline');
      insertFormat(`\n\n![`, `](${url})\n\n`, 'Keterangan foto dokumentasi');
      showToast('Foto berhasil disisipkan ke dalam artikel.', 'success');
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : 'Gagal menyisipkan foto',
        'error'
      );
    } finally {
      setUploadingInline(false);
    }
  }

  async function handleGalleryFilesChange(files: FileList | null) {
    if (!files || files.length === 0) return;
    setUploadingGallery(true);
    try {
      const uploadedUrls: string[] = [];
      for (const file of Array.from(files)) {
        const url = await uploadCompressedImage(file, 'berita', 'galeri');
        uploadedUrls.push(url);
      }
      setForm((prev) => ({
        ...prev,
        galeri_urls: [...prev.galeri_urls, ...uploadedUrls],
      }));
      showToast(
        `${uploadedUrls.length} foto tambahan berhasil diunggah.`,
        'success'
      );
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : 'Gagal unggah foto galeri',
        'error'
      );
    } finally {
      setUploadingGallery(false);
    }
  }

  function removeGalleryPhoto(index: number) {
    setForm((prev) => ({
      ...prev,
      galeri_urls: prev.galeri_urls.filter((_, i) => i !== index),
    }));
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
      galeri_urls: form.galeri_urls,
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

    if (editingId && originalGaleriUrls.length > 0) {
      const removedUrls = originalGaleriUrls.filter(
        (oldUrl) => !payload.galeri_urls.includes(oldUrl)
      );
      for (const oldUrl of removedUrls) {
        await deleteStorageFileByUrl(oldUrl);
      }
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
    if (Array.isArray(item.galeri_urls)) {
      for (const url of item.galeri_urls) {
        await deleteStorageFileByUrl(url);
      }
    }
    showToast('Berita berhasil dihapus.', 'success');
    loadData();
  }

  return (
    <div className="space-y-5 sm:space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-serif text-2xl font-semibold text-ink sm:text-3xl">
            Kelola Berita & Kegiatan
          </h1>
          <p className="mt-1 text-sm text-ink-muted">
            Tulis artikel kegiatan desa, atur status Publish/Draft, dan unggah foto
            dokumentasi.
          </p>
        </div>
        <button
          type="button"
          onClick={openCreate}
          className="inline-flex w-full shrink-0 items-center justify-center gap-2 rounded-xl bg-forest-700 px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-forest-800 sm:w-auto"
        >
          <Plus className="h-4 w-4" />
          Tulis Berita
        </button>
      </div>

      {/* Pencarian & Filter */}
      <div className="flex flex-col gap-3 sm:flex-row">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-subtle" />
          <input
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Cari judul atau kategori berita..."
            className="w-full rounded-xl border border-paper-line bg-white py-2 pl-9 pr-3 text-sm focus:border-forest-700 focus:outline-none focus:ring-2 focus:ring-forest-700/15"
          />
        </div>
        <select
          value={statusFilter}
          onChange={(e) =>
            setStatusFilter(e.target.value as 'all' | 'published' | 'draft')
          }
          className="rounded-xl border border-paper-line bg-white px-3 py-2 text-sm text-ink focus:border-forest-700 focus:outline-none focus:ring-2 focus:ring-forest-700/15"
        >
          <option value="all">Semua Status</option>
          <option value="published">Published</option>
          <option value="draft">Draft</option>
        </select>
      </div>

      {loading ? (
        <TableRowSkeleton rows={4} />
      ) : filteredItems.length === 0 ? (
        <div className="rounded-2xl border border-paper-line bg-white p-12 text-center">
          <Newspaper className="mx-auto h-10 w-10 text-slate-300" />
          <p className="mt-3 text-sm font-semibold text-ink">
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
              className="flex flex-col justify-between gap-3.5 rounded-2xl border border-paper-line bg-white p-4 shadow-sm sm:flex-row sm:items-center sm:gap-4 sm:p-5"
            >
              <div className="flex min-w-0 items-start gap-3.5 sm:gap-4">
                <div className="h-16 w-20 shrink-0 overflow-hidden rounded-xl bg-slate-100">
                  {item.gambar_url ? (
                    <img
                      src={item.gambar_url}
                      alt={item.judul}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center text-ink-subtle">
                      <Newspaper className="h-6 w-6" />
                    </div>
                  )}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                        item.is_published
                          ? 'bg-forest-50 text-forest-700'
                          : 'bg-slate-100 text-ink-muted'
                      }`}
                    >
                      {item.is_published ? 'Published' : 'Draft'}
                    </span>
                    <span className="text-xs font-medium text-ochre-700">
                      {item.kategori}
                    </span>
                    <span className="text-xs text-ink-subtle">
                      • {formatTanggal(item.created_at)}
                    </span>
                  </div>
                  <h2 className="mt-1 font-bold leading-snug text-ink">{item.judul}</h2>
                  <p className="mt-0.5 truncate text-xs text-ink-subtle">/{item.slug}</p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2 border-t border-paper-line/80 pt-3 sm:shrink-0 sm:border-t-0 sm:pt-0">
                <button
                  type="button"
                  onClick={() => togglePublish(item)}
                  className="inline-flex flex-1 items-center justify-center gap-1 rounded-lg border border-paper-line px-3 py-2 text-xs font-semibold text-ink hover:bg-paper/60 sm:flex-none sm:py-1.5"
                >
                  {item.is_published ? (
                    <>
                      <EyeOff className="h-3.5 w-3.5" />
                      Draft
                    </>
                  ) : (
                    <>
                      <Eye className="h-3.5 w-3.5 text-forest-700" />
                      Publish
                    </>
                  )}
                </button>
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
        title={editingId ? 'Edit Berita' : 'Tulis Berita Baru'}
        subtitle="Artikel berstatus Draft tidak tampil ke publik sebelum dipublikasikan."
        onClose={() => setModalOpen(false)}
        onSubmit={handleSubmit}
        submitLabel={editingId ? 'Simpan Perubahan' : 'Simpan Berita'}
        saving={saving}
        disabled={uploading || uploadingInline || uploadingGallery}
        size="xl"
      >
              <div>
                <label className="mb-1 block text-xs font-semibold text-ink">
                  Judul Berita *
                </label>
                <input
                  required
                  value={form.judul}
                  onChange={(e) => handleJudulChange(e.target.value)}
                  className="w-full rounded-xl border border-paper-line px-3 py-2 text-sm focus:border-forest-700 focus:outline-none focus:ring-2 focus:ring-forest-700/15"
                />
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-ink">
                    Slug URL *
                  </label>
                  <input
                    required
                    value={form.slug}
                    onChange={(e) => setForm({ ...form, slug: slugify(e.target.value) })}
                    className="w-full rounded-xl border border-paper-line px-3 py-2 text-sm focus:border-forest-700 focus:outline-none focus:ring-2 focus:ring-forest-700/15"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-ink">
                    Kategori
                  </label>
                  <select
                    value={form.kategori}
                    onChange={(e) => setForm({ ...form, kategori: e.target.value })}
                    className="w-full rounded-xl border border-paper-line px-3 py-2 text-sm focus:border-forest-700 focus:outline-none focus:ring-2 focus:ring-forest-700/15"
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
                <div className="mb-1.5 flex flex-wrap items-center justify-between gap-2">
                  <label className="text-xs font-semibold text-ink">
                    Isi Artikel *
                  </label>
                  <div className="inline-flex rounded-lg border border-paper-line bg-paper/60 p-0.5 text-xs">
                    <button
                      type="button"
                      onClick={() => setEditorTab('write')}
                      className={`rounded-md px-3 py-1 font-semibold transition-colors ${
                        editorTab === 'write'
                          ? 'bg-white text-forest-800 shadow-xs'
                          : 'text-ink-muted hover:text-ink'
                      }`}
                    >
                      Tulis
                    </button>
                    <button
                      type="button"
                      onClick={() => setEditorTab('preview')}
                      className={`rounded-md px-3 py-1 font-semibold transition-colors ${
                        editorTab === 'preview'
                          ? 'bg-white text-forest-800 shadow-xs'
                          : 'text-ink-muted hover:text-ink'
                      }`}
                    >
                      Pratinjau
                    </button>
                  </div>
                </div>

                {editorTab === 'write' ? (
                  <div className="overflow-hidden rounded-xl border border-paper-line bg-white focus-within:border-forest-700 focus-within:ring-2 focus-within:ring-forest-700/15">
                    {/* Toolbar Pemformatan Berita */}
                    <div className="flex flex-wrap items-center gap-1 border-b border-paper-line bg-paper/50 px-2.5 py-1.5">
                      <button
                        type="button"
                        onClick={() => insertFormat('\n\n## ', '\n\n', 'Subjudul Bagian')}
                        title="Tambah Subjudul"
                        className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs font-medium text-ink-muted hover:bg-white hover:text-ink"
                      >
                        <Heading2 className="h-3.5 w-3.5" />
                        Subjudul
                      </button>
                      <button
                        type="button"
                        onClick={() => insertFormat('**', '**', 'teks tebal')}
                        title="Teks Tebal"
                        className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs font-medium text-ink-muted hover:bg-white hover:text-ink"
                      >
                        <Bold className="h-3.5 w-3.5" />
                        Tebal
                      </button>
                      <button
                        type="button"
                        onClick={() => insertFormat('*', '*', 'teks miring')}
                        title="Teks Miring"
                        className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs font-medium text-ink-muted hover:bg-white hover:text-ink"
                      >
                        <Italic className="h-3.5 w-3.5" />
                        Miring
                      </button>
                      <button
                        type="button"
                        onClick={() => insertFormat('\n\n> ', '\n\n', 'Kutipan pernyataan Kepala Desa atau warga')}
                        title="Tambah Kutipan"
                        className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs font-medium text-ink-muted hover:bg-white hover:text-ink"
                      >
                        <Quote className="h-3.5 w-3.5" />
                        Kutipan
                      </button>
                      <button
                        type="button"
                        onClick={() => insertFormat('\n\n- ', '\n- Poin kedua', 'Poin pertama')}
                        title="Daftar Poin"
                        className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs font-medium text-ink-muted hover:bg-white hover:text-ink"
                      >
                        <List className="h-3.5 w-3.5" />
                        Daftar
                      </button>
                      <label
                        title="Sisipkan Foto di Tengah Artikel"
                        className="ml-auto inline-flex cursor-pointer items-center gap-1 rounded-md bg-forest-50 px-2.5 py-1 text-xs font-semibold text-forest-800 hover:bg-forest-100"
                      >
                        {uploadingInline ? (
                          <Loader2 className="h-3.5 w-3.5 animate-spin" />
                        ) : (
                          <ImagePlus className="h-3.5 w-3.5" />
                        )}
                        {uploadingInline ? 'Mengunggah...' : 'Sisipkan Foto'}
                        <input
                          type="file"
                          accept="image/jpeg,image/png,image/webp"
                          className="hidden"
                          disabled={uploadingInline}
                          onChange={(e) => {
                            handleInlineImageUpload(e.target.files?.[0]);
                            e.target.value = '';
                          }}
                        />
                      </label>
                    </div>
                    <textarea
                      ref={textareaRef}
                      required
                      rows={9}
                      value={form.konten}
                      onChange={(e) => setForm({ ...form, konten: e.target.value })}
                      placeholder="Tulis paragraf pembuka berita di sini. Tekan Enter 2x untuk paragraf baru, atau gunakan tombol Subjudul / Kutipan di atas..."
                      className="w-full resize-y border-0 px-3.5 py-3 text-sm leading-relaxed text-ink focus:outline-none"
                    />
                  </div>
                ) : (
                  <div className="min-h-[220px] rounded-xl border border-paper-line bg-paper/30 p-5">
                    {form.konten.trim() ? (
                      <ArticleBody content={form.konten} />
                    ) : (
                      <p className="text-xs italic text-ink-subtle">
                        Belum ada isi artikel untuk dipratinjau.
                      </p>
                    )}
                  </div>
                )}

                <div className="mt-1.5 flex items-center justify-between text-xs text-ink-subtle">
                  <span>Gunakan baris kosong antar paragraf agar bacaan rapi.</span>
                  <span className="font-mono">
                    {form.konten.trim() ? form.konten.trim().split(/\s+/).length : 0} kata •{' '}
                    {estimateReadingMinutes(form.konten)} mnt baca
                  </span>
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-ink">
                  Foto Sampul (otomatis dikompres &lt;400KB)
                </label>
                <div className="flex flex-wrap items-center gap-3">
                  <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-paper-line bg-white px-3.5 py-2 text-xs font-semibold text-ink hover:bg-paper/60">
                    {uploading ? (
                      <Loader2 className="h-4 w-4 animate-spin text-forest-700" />
                    ) : (
                      <Upload className="h-4 w-4 text-forest-700" />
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
                      className="h-12 w-20 rounded-lg border border-paper-line object-cover"
                    />
                  )}
                </div>
              </div>

              {/* Galeri Foto Tambahan (Multi-Upload) */}
              <div className="rounded-xl border border-paper-line bg-paper/40 p-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <label className="block text-xs font-semibold text-ink">
                      Foto Dokumentasi Tambahan ({form.galeri_urls.length} foto)
                    </label>
                    <p className="text-xs text-ink-subtle">
                      Bisa pilih banyak foto sekaligus — tampil sebagai galeri di bawah artikel.
                    </p>
                  </div>
                  <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-paper-line bg-white px-3 py-2 text-xs font-semibold text-ink hover:bg-paper">
                    {uploadingGallery ? (
                      <Loader2 className="h-4 w-4 animate-spin text-forest-700" />
                    ) : (
                      <ImagePlus className="h-4 w-4 text-forest-700" />
                    )}
                    {uploadingGallery ? 'Mengunggah...' : 'Tambah Foto'}
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      multiple
                      className="hidden"
                      disabled={uploadingGallery}
                      onChange={(e) => {
                        handleGalleryFilesChange(e.target.files);
                        e.target.value = '';
                      }}
                    />
                  </label>
                </div>

                {form.galeri_urls.length > 0 && (
                  <div className="mt-3 grid grid-cols-3 gap-2.5 sm:grid-cols-4">
                    {form.galeri_urls.map((url, idx) => (
                      <div
                        key={`${url}-${idx}`}
                        className="group relative aspect-[4/3] overflow-hidden rounded-lg border border-paper-line bg-white"
                      >
                        <img
                          src={url}
                          alt={`Dokumentasi ${idx + 1}`}
                          className="h-full w-full object-cover"
                        />
                        <button
                          type="button"
                          onClick={() => removeGalleryPhoto(idx)}
                          aria-label="Hapus foto tambahan"
                          className="absolute right-1 top-1 rounded-full bg-ink/75 p-1 text-white opacity-90 transition-opacity hover:bg-red-600"
                        >
                          <X className="h-3 w-3" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <label className="flex items-center gap-2.5 text-sm font-medium text-ink">
                <input
                  type="checkbox"
                  checked={form.is_published}
                  onChange={(e) =>
                    setForm({ ...form, is_published: e.target.checked })
                  }
                  className="h-4 w-4 rounded border-paper-line text-forest-700 focus:ring-forest-700"
                />
                Langsung tampilkan ke publik (Publish)
              </label>
      </AdminModal>
    </div>
  );
}
