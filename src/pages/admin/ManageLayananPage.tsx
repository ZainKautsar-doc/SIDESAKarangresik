import { FormEvent, useEffect, useState } from 'react';
import {
  Clock,
  Download,
  Edit2,
  FileText,
  Plus,
  Trash2,
} from 'lucide-react';
import { AdminModal } from '../../components/admin/AdminModal';
import { TableRowSkeleton } from '../../components/common/Skeleton';
import { useToast } from '../../components/common/ToastContext';
import { usePageMeta } from '../../hooks/usePageMeta';
import { supabase } from '../../lib/supabase';
import type { LayananSurat } from '../../types/database';
import { exportToCsv } from '../../utils/exportCsv';

interface LayananFormState {
  nama_surat: string;
  deskripsi: string;
  persyaratan: string[];
  alur: string;
  estimasi_waktu: string;
}

const EMPTY_FORM: LayananFormState = {
  nama_surat: '',
  deskripsi: '',
  persyaratan: ['Fotokopi KTP Pemohon', 'Fotokopi Kartu Keluarga'],
  alur: '',
  estimasi_waktu: '1 Hari Kerja',
};

export function ManageLayananPage() {
  usePageMeta('Kelola Layanan Surat');
  const { showToast } = useToast();
  const [items, setItems] = useState<LayananSurat[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<LayananFormState>(EMPTY_FORM);
  const [newSyarat, setNewSyarat] = useState('');
  const [saving, setSaving] = useState(false);

  async function loadData() {
    setLoading(true);
    const { data, error } = await supabase
      .from('layanan_surat')
      .select('*')
      .order('created_at', { ascending: true });
    if (error) {
      showToast(`Gagal memuat layanan: ${error.message}`, 'error');
    } else {
      setItems((data as LayananSurat[]) ?? []);
    }
    setLoading(false);
  }

  useEffect(() => {
    loadData();
  }, []);

  function openCreate() {
    setEditingId(null);
    setForm(EMPTY_FORM);
    setNewSyarat('');
    setModalOpen(true);
  }

  function openEdit(item: LayananSurat) {
    setEditingId(item.id);
    setForm({
      nama_surat: item.nama_surat,
      deskripsi: item.deskripsi ?? '',
      persyaratan: item.persyaratan.length > 0 ? [...item.persyaratan] : [],
      alur: item.alur ?? '',
      estimasi_waktu: item.estimasi_waktu || '1 Hari Kerja',
    });
    setNewSyarat('');
    setModalOpen(true);
  }

  function addSyarat() {
    const trimmed = newSyarat.trim();
    if (!trimmed) return;
    setForm((prev) => ({
      ...prev,
      persyaratan: [...prev.persyaratan, trimmed],
    }));
    setNewSyarat('');
  }

  function updateSyarat(index: number, value: string) {
    setForm((prev) => {
      const next = [...prev.persyaratan];
      next[index] = value;
      return { ...prev, persyaratan: next };
    });
  }

  function removeSyarat(index: number) {
    setForm((prev) => ({
      ...prev,
      persyaratan: prev.persyaratan.filter((_, i) => i !== index),
    }));
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setSaving(true);

    const cleanedSyarat = form.persyaratan
      .map((s) => s.trim())
      .filter((s) => s.length > 0);

    const payload = {
      nama_surat: form.nama_surat.trim(),
      deskripsi: form.deskripsi.trim() || null,
      persyaratan: cleanedSyarat,
      alur: form.alur.trim() || null,
      estimasi_waktu: form.estimasi_waktu.trim() || '1 Hari Kerja',
    };

    const { error } = editingId
      ? await supabase.from('layanan_surat').update(payload).eq('id', editingId)
      : await supabase.from('layanan_surat').insert(payload);

    setSaving(false);
    if (error) {
      showToast(`Gagal menyimpan layanan: ${error.message}`, 'error');
      return;
    }

    showToast(
      editingId
        ? 'Panduan layanan berhasil diperbarui.'
        : 'Panduan layanan baru berhasil ditambahkan.',
      'success'
    );
    setModalOpen(false);
    loadData();
  }

  async function handleDelete(item: LayananSurat) {
    if (!window.confirm(`Hapus layanan "${item.nama_surat}"?`)) return;
    const { error } = await supabase
      .from('layanan_surat')
      .delete()
      .eq('id', item.id);
    if (error) {
      showToast(`Gagal menghapus: ${error.message}`, 'error');
      return;
    }
    showToast('Panduan layanan berhasil dihapus.', 'success');
    loadData();
  }

  function handleExportCsv() {
    if (items.length === 0) {
      showToast('Tidak ada data layanan untuk diekspor.', 'info');
      return;
    }
    exportToCsv(
      'rekap-layanan-surat-karangresik.csv',
      [
        { key: 'nama_surat', label: 'Nama Surat' },
        { key: 'deskripsi', label: 'Deskripsi' },
        { key: 'persyaratan', label: 'Persyaratan' },
        { key: 'alur', label: 'Alur Pengurusan' },
        { key: 'estimasi_waktu', label: 'Estimasi Waktu' },
      ],
      items as unknown as Record<string, unknown>[]
    );
    showToast(`Berhasil mengekspor ${items.length} data layanan ke CSV.`, 'success');
  }

  return (
    <div className="space-y-5 sm:space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-serif text-2xl font-semibold text-ink sm:text-3xl">
            Kelola Panduan Layanan Surat
          </h1>
          <p className="mt-1 text-sm text-ink-muted">
            Atur daftar jenis surat, persyaratan berkas dinamis, alur pengurusan,
            dan estimasi waktu selesai.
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
            Tambah Layanan
          </button>
        </div>
      </div>

      {loading ? (
        <TableRowSkeleton rows={4} />
      ) : items.length === 0 ? (
        <div className="rounded-2xl border border-paper-line bg-white p-12 text-center">
          <FileText className="mx-auto h-10 w-10 text-slate-300" />
          <p className="mt-3 text-sm font-semibold text-ink">
            Belum ada panduan layanan surat.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {items.map((item) => (
            <div
              key={item.id}
              className="flex flex-col justify-between gap-3.5 rounded-2xl border border-paper-line bg-white p-4 shadow-sm sm:flex-row sm:items-start sm:gap-4 sm:p-5"
            >
              <div className="min-w-0 flex-1">
                <h2 className="font-bold text-ink">{item.nama_surat}</h2>
                {item.deskripsi && (
                  <p className="mt-1 text-xs text-ink-muted">{item.deskripsi}</p>
                )}
                <div className="mt-2 flex flex-wrap items-center gap-3 text-xs text-ink-subtle">
                  <span className="inline-flex items-center gap-1">
                    <Clock className="h-3.5 w-3.5 text-forest-700" />
                    {item.estimasi_waktu}
                  </span>
                  <span>• {item.persyaratan.length} persyaratan berkas</span>
                </div>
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
        title={editingId ? 'Edit Panduan Layanan' : 'Tambah Panduan Layanan'}
        subtitle="Lengkapi jenis surat, persyaratan berkas, dan alur pengurusan."
        onClose={() => setModalOpen(false)}
        onSubmit={handleSubmit}
        submitLabel={editingId ? 'Simpan Perubahan' : 'Simpan Layanan'}
        saving={saving}
        size="xl"
      >
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-ink">
                    Nama Surat *
                  </label>
                  <input
                    required
                    value={form.nama_surat}
                    onChange={(e) => setForm({ ...form, nama_surat: e.target.value })}
                    placeholder="Surat Keterangan Usaha (SKU)"
                    className="w-full rounded-xl border border-paper-line px-3 py-2 text-sm focus:border-forest-700 focus:outline-none focus:ring-2 focus:ring-forest-700/15"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-ink">
                    Estimasi Waktu
                  </label>
                  <input
                    value={form.estimasi_waktu}
                    onChange={(e) =>
                      setForm({ ...form, estimasi_waktu: e.target.value })
                    }
                    placeholder="1 Hari Kerja"
                    className="w-full rounded-xl border border-paper-line px-3 py-2 text-sm focus:border-forest-700 focus:outline-none focus:ring-2 focus:ring-forest-700/15"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-ink">
                  Deskripsi Singkat
                </label>
                <textarea
                  rows={2}
                  value={form.deskripsi}
                  onChange={(e) => setForm({ ...form, deskripsi: e.target.value })}
                  className="w-full rounded-xl border border-paper-line px-3 py-2 text-sm focus:border-forest-700 focus:outline-none focus:ring-2 focus:ring-forest-700/15"
                />
              </div>

              {/* Daftar Syarat Dinamis */}
              <div className="rounded-xl border border-paper-line bg-paper/60 p-4">
                <label className="mb-2 block text-xs font-semibold text-ink">
                  Daftar Persyaratan Berkas
                </label>
                <div className="space-y-2">
                  {form.persyaratan.map((syarat, idx) => (
                    <div key={idx} className="flex items-center gap-2">
                      <input
                        value={syarat}
                        onChange={(e) => updateSyarat(idx, e.target.value)}
                        className="flex-1 rounded-lg border border-paper-line bg-white px-3 py-1.5 text-sm focus:border-forest-700 focus:outline-none focus:ring-2 focus:ring-forest-700/15"
                      />
                      <button
                        type="button"
                        onClick={() => removeSyarat(idx)}
                        className="rounded-lg p-1.5 text-red-600 hover:bg-red-50"
                        aria-label="Hapus syarat"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  ))}
                </div>
                <div className="mt-3 flex gap-2">
                  <input
                    value={newSyarat}
                    onChange={(e) => setNewSyarat(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        addSyarat();
                      }
                    }}
                    placeholder="Tambah persyaratan baru..."
                    className="flex-1 rounded-lg border border-paper-line bg-white px-3 py-1.5 text-sm focus:border-forest-700 focus:outline-none focus:ring-2 focus:ring-forest-700/15"
                  />
                  <button
                    type="button"
                    onClick={addSyarat}
                    className="inline-flex items-center gap-1 rounded-lg bg-forest-700 px-3 py-1.5 text-xs font-semibold text-white hover:bg-forest-800"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    Tambah
                  </button>
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-ink">
                  Alur Pengurusan
                </label>
                <textarea
                  rows={3}
                  value={form.alur}
                  onChange={(e) => setForm({ ...form, alur: e.target.value })}
                  placeholder="Langkah 1 -> Langkah 2 -> Surat selesai"
                  className="w-full rounded-xl border border-paper-line px-3 py-2 text-sm focus:border-forest-700 focus:outline-none focus:ring-2 focus:ring-forest-700/15"
                />
              </div>
      </AdminModal>
    </div>
  );
}
