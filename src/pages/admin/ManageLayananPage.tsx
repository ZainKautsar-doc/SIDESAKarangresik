import { FormEvent, useEffect, useState } from 'react';
import {
  Clock,
  Download,
  Edit2,
  FileText,
  Loader2,
  Plus,
  Trash2,
  X,
} from 'lucide-react';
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
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            Kelola Panduan Layanan Surat
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Atur daftar jenis surat, persyaratan berkas dinamis, alur pengurusan,
            dan estimasi waktu selesai.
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
            Tambah Layanan
          </button>
        </div>
      </div>

      {loading ? (
        <TableRowSkeleton rows={4} />
      ) : items.length === 0 ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-12 text-center">
          <FileText className="mx-auto h-10 w-10 text-slate-300" />
          <p className="mt-3 text-sm font-semibold text-slate-700">
            Belum ada panduan layanan surat.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {items.map((item) => (
            <div
              key={item.id}
              className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:flex-row sm:items-start"
            >
              <div className="flex-1">
                <h2 className="font-bold text-slate-900">{item.nama_surat}</h2>
                {item.deskripsi && (
                  <p className="mt-1 text-xs text-slate-600">{item.deskripsi}</p>
                )}
                <div className="mt-2 flex flex-wrap items-center gap-3 text-xs text-slate-500">
                  <span className="inline-flex items-center gap-1">
                    <Clock className="h-3.5 w-3.5 text-emerald-700" />
                    {item.estimasi_waktu}
                  </span>
                  <span>• {item.persyaratan.length} persyaratan berkas</span>
                </div>
              </div>
              <div className="flex shrink-0 items-center gap-2">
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
                {editingId ? 'Edit Panduan Layanan' : 'Tambah Panduan Layanan'}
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
                    Nama Surat *
                  </label>
                  <input
                    required
                    value={form.nama_surat}
                    onChange={(e) => setForm({ ...form, nama_surat: e.target.value })}
                    placeholder="Surat Keterangan Usaha (SKU)"
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-emerald-600 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">
                    Estimasi Waktu
                  </label>
                  <input
                    value={form.estimasi_waktu}
                    onChange={(e) =>
                      setForm({ ...form, estimasi_waktu: e.target.value })
                    }
                    placeholder="1 Hari Kerja"
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-emerald-600 focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Deskripsi Singkat
                </label>
                <textarea
                  rows={2}
                  value={form.deskripsi}
                  onChange={(e) => setForm({ ...form, deskripsi: e.target.value })}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-emerald-600 focus:outline-none"
                />
              </div>

              {/* Daftar Syarat Dinamis */}
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
                <label className="mb-2 block text-xs font-semibold text-slate-700">
                  Daftar Persyaratan Berkas
                </label>
                <div className="space-y-2">
                  {form.persyaratan.map((syarat, idx) => (
                    <div key={idx} className="flex items-center gap-2">
                      <input
                        value={syarat}
                        onChange={(e) => updateSyarat(idx, e.target.value)}
                        className="flex-1 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm focus:border-emerald-600 focus:outline-none"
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
                    className="flex-1 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm focus:border-emerald-600 focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={addSyarat}
                    className="inline-flex items-center gap-1 rounded-lg bg-emerald-700 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-800"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    Tambah
                  </button>
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Alur Pengurusan
                </label>
                <textarea
                  rows={3}
                  value={form.alur}
                  onChange={(e) => setForm({ ...form, alur: e.target.value })}
                  placeholder="Langkah 1 -> Langkah 2 -> Surat selesai"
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
                  disabled={saving}
                  className="inline-flex items-center gap-2 rounded-xl bg-emerald-700 px-5 py-2 text-sm font-semibold text-white hover:bg-emerald-800 disabled:opacity-60"
                >
                  {saving && <Loader2 className="h-4 w-4 animate-spin" />}
                  {editingId ? 'Simpan Perubahan' : 'Simpan Layanan'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
