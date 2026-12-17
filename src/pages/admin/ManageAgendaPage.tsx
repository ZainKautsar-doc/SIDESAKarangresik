import { FormEvent, useEffect, useMemo, useState } from 'react';
import {
  Calendar,
  Clock,
  Download,
  Edit2,
  Loader2,
  MapPin,
  Plus,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import { TableRowSkeleton } from '../../components/common/Skeleton';
import { useToast } from '../../components/common/ToastContext';
import { usePageMeta } from '../../hooks/usePageMeta';
import { supabase } from '../../lib/supabase';
import type { Agenda, AgendaKategori } from '../../types/database';
import { exportToCsv } from '../../utils/exportCsv';
import { formatTanggal } from '../../utils/formatters';

const AGENDA_KATEGORI: AgendaKategori[] = [
  'Pemerintahan',
  'Kesehatan',
  'Kegiatan',
  'Sosial',
  'Bantuan',
];

interface AgendaFormState {
  judul: string;
  kategori: string;
  tanggal: string;
  waktu: string;
  lokasi: string;
  deskripsi: string;
}

const EMPTY_FORM: AgendaFormState = {
  judul: '',
  kategori: 'Kegiatan',
  tanggal: new Date().toISOString().slice(0, 10),
  waktu: '08.00 - 12.00 WIB',
  lokasi: '',
  deskripsi: '',
};

export function ManageAgendaPage() {
  usePageMeta('Kelola Agenda Desa');
  const { showToast } = useToast();
  const [items, setItems] = useState<Agenda[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterKategori, setFilterKategori] = useState('Semua');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<AgendaFormState>(EMPTY_FORM);
  const [saving, setSaving] = useState(false);

  async function loadData() {
    setLoading(true);
    const { data, error } = await supabase
      .from('agenda')
      .select('*')
      .order('tanggal', { ascending: true });
    if (error) {
      showToast(`Gagal memuat agenda: ${error.message}`, 'error');
    } else {
      setItems((data as Agenda[]) ?? []);
    }
    setLoading(false);
  }

  useEffect(() => {
    loadData();
  }, []);

  const filteredItems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return items.filter((item) => {
      const matchKat =
        filterKategori === 'Semua' || item.kategori === filterKategori;
      const matchQ =
        !q ||
        item.judul.toLowerCase().includes(q) ||
        (item.lokasi?.toLowerCase().includes(q) ?? false);
      return matchKat && matchQ;
    });
  }, [items, searchQuery, filterKategori]);

  function openCreate() {
    setEditingId(null);
    setForm(EMPTY_FORM);
    setModalOpen(true);
  }

  function openEdit(item: Agenda) {
    setEditingId(item.id);
    setForm({
      judul: item.judul,
      kategori: item.kategori,
      tanggal: item.tanggal,
      waktu: item.waktu ?? '',
      lokasi: item.lokasi ?? '',
      deskripsi: item.deskripsi ?? '',
    });
    setModalOpen(true);
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setSaving(true);

    const payload = {
      judul: form.judul.trim(),
      kategori: form.kategori,
      tanggal: form.tanggal,
      waktu: form.waktu.trim() || null,
      lokasi: form.lokasi.trim() || null,
      deskripsi: form.deskripsi.trim() || null,
    };

    const { error } = editingId
      ? await supabase.from('agenda').update(payload).eq('id', editingId)
      : await supabase.from('agenda').insert(payload);

    setSaving(false);
    if (error) {
      showToast(`Gagal menyimpan agenda: ${error.message}`, 'error');
      return;
    }

    showToast(
      editingId ? 'Agenda berhasil diperbarui.' : 'Agenda baru berhasil ditambahkan.',
      'success'
    );
    setModalOpen(false);
    loadData();
  }

  async function handleDelete(item: Agenda) {
    if (!window.confirm(`Hapus agenda "${item.judul}"?`)) return;
    const { error } = await supabase.from('agenda').delete().eq('id', item.id);
    if (error) {
      showToast(`Gagal menghapus: ${error.message}`, 'error');
      return;
    }
    showToast('Agenda berhasil dihapus.', 'success');
    loadData();
  }

  function handleExportCsv() {
    if (filteredItems.length === 0) {
      showToast('Tidak ada data agenda untuk diekspor.', 'info');
      return;
    }
    exportToCsv(
      'rekap-agenda-desa-karangresik.csv',
      [
        { key: 'tanggal', label: 'Tanggal' },
        { key: 'judul', label: 'Judul Agenda' },
        { key: 'kategori', label: 'Kategori' },
        { key: 'waktu', label: 'Waktu' },
        { key: 'lokasi', label: 'Lokasi' },
        { key: 'deskripsi', label: 'Deskripsi' },
      ],
      filteredItems as unknown as Record<string, unknown>[]
    );
    showToast(`Berhasil mengekspor ${filteredItems.length} agenda ke CSV.`, 'success');
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Kelola Agenda Desa</h1>
          <p className="mt-1 text-sm text-slate-600">
            Atur jadwal Posyandu, Musdes, kerja bakti, dan kegiatan resmi desa.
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
            Tambah Agenda
          </button>
        </div>
      </div>

      <div className="flex flex-col gap-3 sm:flex-row">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Cari judul atau lokasi agenda..."
            className="w-full rounded-xl border border-slate-300 bg-white py-2 pl-9 pr-3 text-sm focus:border-emerald-600 focus:outline-none"
          />
        </div>
        <select
          value={filterKategori}
          onChange={(e) => setFilterKategori(e.target.value)}
          className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-700 focus:border-emerald-600 focus:outline-none"
        >
          <option value="Semua">Semua Kategori</option>
          {AGENDA_KATEGORI.map((kat) => (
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
          <Calendar className="mx-auto h-10 w-10 text-slate-300" />
          <p className="mt-3 text-sm font-semibold text-slate-700">
            Belum ada agenda sesuai filter.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {filteredItems.map((item) => (
            <div
              key={item.id}
              className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:flex-row sm:items-center"
            >
              <div>
                <div className="flex flex-wrap items-center gap-2 text-xs">
                  <span className="rounded-full bg-amber-50 px-2.5 py-0.5 font-semibold text-amber-700">
                    {item.kategori}
                  </span>
                  <span className="inline-flex items-center gap-1 font-semibold text-emerald-700">
                    <Calendar className="h-3.5 w-3.5" />
                    {formatTanggal(item.tanggal)}
                  </span>
                </div>
                <h2 className="mt-1 font-bold text-slate-900">{item.judul}</h2>
                <div className="mt-1 flex flex-wrap gap-3 text-xs text-slate-500">
                  {item.waktu && (
                    <span className="inline-flex items-center gap-1">
                      <Clock className="h-3.5 w-3.5" />
                      {item.waktu}
                    </span>
                  )}
                  {item.lokasi && (
                    <span className="inline-flex items-center gap-1">
                      <MapPin className="h-3.5 w-3.5" />
                      {item.lokasi}
                    </span>
                  )}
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
          <div className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-xl">
            <div className="mb-4 flex items-center justify-between border-b border-slate-200 pb-3">
              <h2 className="text-lg font-bold text-slate-900">
                {editingId ? 'Edit Agenda' : 'Tambah Agenda Baru'}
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
                  Judul Kegiatan *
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
                    Kategori *
                  </label>
                  <select
                    value={form.kategori}
                    onChange={(e) => setForm({ ...form, kategori: e.target.value })}
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-emerald-600 focus:outline-none"
                  >
                    {AGENDA_KATEGORI.map((kat) => (
                      <option key={kat} value={kat}>
                        {kat}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">
                    Tanggal *
                  </label>
                  <input
                    type="date"
                    required
                    value={form.tanggal}
                    onChange={(e) => setForm({ ...form, tanggal: e.target.value })}
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-emerald-600 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">
                    Waktu
                  </label>
                  <input
                    placeholder="08.30 - 11.30 WIB"
                    value={form.waktu}
                    onChange={(e) => setForm({ ...form, waktu: e.target.value })}
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-emerald-600 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">
                    Lokasi
                  </label>
                  <input
                    placeholder="Aula Kantor Desa"
                    value={form.lokasi}
                    onChange={(e) => setForm({ ...form, lokasi: e.target.value })}
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-emerald-600 focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Deskripsi / Catatan
                </label>
                <textarea
                  rows={3}
                  value={form.deskripsi}
                  onChange={(e) => setForm({ ...form, deskripsi: e.target.value })}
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
                  {editingId ? 'Simpan Perubahan' : 'Simpan Agenda'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
