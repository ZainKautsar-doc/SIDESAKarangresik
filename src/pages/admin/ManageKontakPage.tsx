import { FormEvent, useEffect, useState } from 'react';
import {
  Download,
  Edit2,
  MessageCircle,
  Phone,
  Plus,
  Trash2,
} from 'lucide-react';
import { AdminModal } from '../../components/admin/AdminModal';
import { TableRowSkeleton } from '../../components/common/Skeleton';
import { useToast } from '../../components/common/ToastContext';
import { usePageMeta } from '../../hooks/usePageMeta';
import { supabase } from '../../lib/supabase';
import type { KontakKategori, KontakPenting } from '../../types/database';
import { exportToCsv } from '../../utils/exportCsv';
import { normalizeWhatsAppNumber } from '../../utils/formatWhatsApp';

const KONTAK_KATEGORI: KontakKategori[] = [
  'Darurat',
  'Kesehatan',
  'Keamanan',
  'Pelayanan',
];

interface KontakFormState {
  nama: string;
  jabatan_instansi: string;
  kategori: string;
  no_telp: string;
  no_wa: string;
  keterangan: string;
  urutan: string;
}

const EMPTY_FORM: KontakFormState = {
  nama: '',
  jabatan_instansi: '',
  kategori: 'Pelayanan',
  no_telp: '',
  no_wa: '',
  keterangan: '',
  urutan: '10',
};

export function ManageKontakPage() {
  usePageMeta('Kelola Kontak Penting');
  const { showToast } = useToast();
  const [items, setItems] = useState<KontakPenting[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<KontakFormState>(EMPTY_FORM);
  const [saving, setSaving] = useState(false);

  async function loadData() {
    setLoading(true);
    const { data, error } = await supabase
      .from('kontak_penting')
      .select('*')
      .order('urutan', { ascending: true });
    if (error) {
      showToast(`Gagal memuat kontak: ${error.message}`, 'error');
    } else {
      setItems((data as KontakPenting[]) ?? []);
    }
    setLoading(false);
  }

  useEffect(() => {
    loadData();
  }, []);

  function openCreate() {
    setEditingId(null);
    setForm({ ...EMPTY_FORM, urutan: String(items.length + 1) });
    setModalOpen(true);
  }

  function openEdit(item: KontakPenting) {
    setEditingId(item.id);
    setForm({
      nama: item.nama,
      jabatan_instansi: item.jabatan_instansi,
      kategori: item.kategori,
      no_telp: item.no_telp ?? '',
      no_wa: item.no_wa ?? '',
      keterangan: item.keterangan ?? '',
      urutan: String(item.urutan),
    });
    setModalOpen(true);
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setSaving(true);

    const payload = {
      nama: form.nama.trim(),
      jabatan_instansi: form.jabatan_instansi.trim(),
      kategori: form.kategori,
      no_telp: form.no_telp.trim() || null,
      no_wa: form.no_wa.trim() ? normalizeWhatsAppNumber(form.no_wa) : null,
      keterangan: form.keterangan.trim() || null,
      urutan: Number.parseInt(form.urutan, 10) || 99,
    };

    const { error } = editingId
      ? await supabase.from('kontak_penting').update(payload).eq('id', editingId)
      : await supabase.from('kontak_penting').insert(payload);

    setSaving(false);
    if (error) {
      showToast(`Gagal menyimpan kontak: ${error.message}`, 'error');
      return;
    }

    showToast(
      editingId ? 'Kontak berhasil diperbarui.' : 'Kontak penting berhasil ditambahkan.',
      'success'
    );
    setModalOpen(false);
    loadData();
  }

  async function handleDelete(item: KontakPenting) {
    if (!window.confirm(`Hapus kontak "${item.nama}"?`)) return;
    const { error } = await supabase
      .from('kontak_penting')
      .delete()
      .eq('id', item.id);
    if (error) {
      showToast(`Gagal menghapus: ${error.message}`, 'error');
      return;
    }
    showToast('Kontak berhasil dihapus.', 'success');
    loadData();
  }

  function handleExportCsv() {
    if (items.length === 0) {
      showToast('Tidak ada data kontak untuk diekspor.', 'info');
      return;
    }
    exportToCsv(
      'rekap-kontak-penting-karangresik.csv',
      [
        { key: 'urutan', label: 'Urutan' },
        { key: 'nama', label: 'Nama Layanan / Petugas' },
        { key: 'jabatan_instansi', label: 'Instansi' },
        { key: 'kategori', label: 'Kategori' },
        { key: 'no_telp', label: 'No Telepon' },
        { key: 'no_wa', label: 'No WhatsApp' },
        { key: 'keterangan', label: 'Keterangan' },
      ],
      items as unknown as Record<string, unknown>[]
    );
    showToast(`Berhasil mengekspor ${items.length} kontak ke CSV.`, 'success');
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-serif text-2xl font-semibold text-ink sm:text-3xl">
            Kelola Kontak Penting & Darurat
          </h1>
          <p className="mt-1 text-sm text-ink-muted">
            Atur nomor darurat, bidan desa, ambulans, Babinsa, dan pelayanan desa.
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
            Tambah Kontak
          </button>
        </div>
      </div>

      {loading ? (
        <TableRowSkeleton rows={4} />
      ) : items.length === 0 ? (
        <div className="rounded-2xl border border-paper-line bg-white p-12 text-center">
          <Phone className="mx-auto h-10 w-10 text-slate-300" />
          <p className="mt-3 text-sm font-semibold text-ink">
            Belum ada kontak penting.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {items.map((item) => (
            <div
              key={item.id}
              className="flex flex-col justify-between gap-3.5 rounded-2xl border border-paper-line bg-white p-4 shadow-sm sm:flex-row sm:items-center sm:gap-4 sm:p-5"
            >
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-semibold text-ink-subtle">
                    #{item.urutan}
                  </span>
                  <span className="rounded-full bg-forest-50 px-2.5 py-0.5 text-xs font-semibold text-forest-700">
                    {item.kategori}
                  </span>
                </div>
                <h2 className="mt-1 font-bold text-ink">{item.nama}</h2>
                <p className="text-xs text-ink-subtle">{item.jabatan_instansi}</p>
                <div className="mt-1.5 flex flex-wrap gap-3 text-xs">
                  {item.no_telp && (
                    <span className="inline-flex items-center gap-1 text-ink">
                      <Phone className="h-3.5 w-3.5 text-forest-700" />
                      {item.no_telp}
                    </span>
                  )}
                  {item.no_wa && (
                    <span className="inline-flex items-center gap-1 text-green-700">
                      <MessageCircle className="h-3.5 w-3.5" />
                      {item.no_wa}
                    </span>
                  )}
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
        title={editingId ? 'Edit Kontak Penting' : 'Tambah Kontak Penting'}
        subtitle="Nomor WhatsApp otomatis diformat ke 628... untuk tombol sekali klik."
        onClose={() => setModalOpen(false)}
        onSubmit={handleSubmit}
        submitLabel={editingId ? 'Simpan Perubahan' : 'Simpan Kontak'}
        saving={saving}
        size="lg"
      >
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-ink">
                    Nama Layanan / Petugas *
                  </label>
                  <input
                    required
                    value={form.nama}
                    onChange={(e) => setForm({ ...form, nama: e.target.value })}
                    placeholder="Ambulans Siaga Desa"
                    className="w-full rounded-xl border border-paper-line px-3 py-2 text-sm focus:border-forest-700 focus:outline-none focus:ring-2 focus:ring-forest-700/15"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-ink">
                    Instansi / Jabatan *
                  </label>
                  <input
                    required
                    value={form.jabatan_instansi}
                    onChange={(e) =>
                      setForm({ ...form, jabatan_instansi: e.target.value })
                    }
                    placeholder="Layanan Darurat Medis 24 Jam"
                    className="w-full rounded-xl border border-paper-line px-3 py-2 text-sm focus:border-forest-700 focus:outline-none focus:ring-2 focus:ring-forest-700/15"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-ink">
                    Kategori *
                  </label>
                  <select
                    value={form.kategori}
                    onChange={(e) => setForm({ ...form, kategori: e.target.value })}
                    className="w-full rounded-xl border border-paper-line px-3 py-2 text-sm focus:border-forest-700 focus:outline-none focus:ring-2 focus:ring-forest-700/15"
                  >
                    {KONTAK_KATEGORI.map((kat) => (
                      <option key={kat} value={kat}>
                        {kat}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-ink">
                    Urutan Tampil
                  </label>
                  <input
                    type="number"
                    min={1}
                    value={form.urutan}
                    onChange={(e) => setForm({ ...form, urutan: e.target.value })}
                    className="w-full rounded-xl border border-paper-line px-3 py-2 text-sm focus:border-forest-700 focus:outline-none focus:ring-2 focus:ring-forest-700/15"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-ink">
                    No. Telepon
                  </label>
                  <input
                    value={form.no_telp}
                    onChange={(e) => setForm({ ...form, no_telp: e.target.value })}
                    placeholder="0812... atau 112"
                    className="w-full rounded-xl border border-paper-line px-3 py-2 text-sm focus:border-forest-700 focus:outline-none focus:ring-2 focus:ring-forest-700/15"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-ink">
                    No. WhatsApp (opsional)
                  </label>
                  <input
                    value={form.no_wa}
                    onChange={(e) => setForm({ ...form, no_wa: e.target.value })}
                    placeholder="0812-3456-7890"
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
