import { FormEvent, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { KeyRound, Loader2, LogOut, ShieldCheck } from 'lucide-react';
import { useToast } from '../../components/common/ToastContext';
import { usePageMeta } from '../../hooks/usePageMeta';
import { supabase } from '../../lib/supabase';

export function SettingsPage() {
  usePageMeta('Pengaturan Akun');
  const navigate = useNavigate();
  const { showToast } = useToast();
  const [email, setEmail] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => {
      if (data.user?.email) setEmail(data.user.email);
    });
  }, []);

  async function handleUpdatePassword(e: FormEvent) {
    e.preventDefault();

    if (newPassword.length < 6) {
      showToast('Kata sandi baru minimal 6 karakter.', 'error');
      return;
    }

    if (newPassword !== confirmPassword) {
      showToast('Konfirmasi kata sandi tidak cocok.', 'error');
      return;
    }

    setSaving(true);
    const { error } = await supabase.auth.updateUser({ password: newPassword });
    setSaving(false);

    if (error) {
      showToast(`Gagal mengubah kata sandi: ${error.message}`, 'error');
      return;
    }

    setNewPassword('');
    setConfirmPassword('');
    showToast('Kata sandi akun admin berhasil diperbarui.', 'success');
  }

  async function handleLogout() {
    await supabase.auth.signOut();
    showToast('Anda telah keluar dari sesi admin.', 'info');
    navigate('/login', { replace: true });
  }

  return (
    <div className="max-w-2xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Pengaturan Akun Admin</h1>
        <p className="mt-1 text-sm text-slate-600">
          Kelola keamanan akun operator Desa Karangresik dan sesi masuk.
        </p>
      </div>

      {/* Info Akun */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700">
            <ShieldCheck className="h-6 w-6" />
          </div>
          <div>
            <p className="text-xs font-medium text-slate-500">Email Admin Aktif</p>
            <p className="text-sm font-bold text-slate-900">{email || '—'}</p>
          </div>
        </div>
      </div>

      {/* Ganti Password */}
      <form
        onSubmit={handleUpdatePassword}
        className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
      >
        <div className="flex items-center gap-2 text-emerald-700">
          <KeyRound className="h-5 w-5" />
          <h2 className="text-base font-bold text-slate-900">Ganti Kata Sandi</h2>
        </div>

        <div>
          <label className="mb-1 block text-xs font-semibold text-slate-700">
            Kata Sandi Baru (minimal 6 karakter)
          </label>
          <input
            type="password"
            required
            minLength={6}
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            placeholder="••••••••"
            className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-emerald-600 focus:outline-none"
          />
        </div>

        <div>
          <label className="mb-1 block text-xs font-semibold text-slate-700">
            Ulangi Kata Sandi Baru
          </label>
          <input
            type="password"
            required
            minLength={6}
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            placeholder="••••••••"
            className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-emerald-600 focus:outline-none"
          />
        </div>

        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center gap-2 rounded-xl bg-emerald-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-emerald-800 disabled:opacity-60"
        >
          {saving && <Loader2 className="h-4 w-4 animate-spin" />}
          Simpan Kata Sandi Baru
        </button>
      </form>

      {/* Logout */}
      <div className="rounded-2xl border border-red-200 bg-red-50/60 p-6">
        <h2 className="text-sm font-bold text-red-900">Keluar dari Dashboard</h2>
        <p className="mt-1 text-xs text-red-700">
          Pastikan selalu keluar setelah selesai menggunakan komputer bersama di
          Kantor Desa.
        </p>
        <button
          type="button"
          onClick={handleLogout}
          className="mt-4 inline-flex items-center gap-2 rounded-xl bg-red-600 px-4 py-2 text-sm font-semibold text-white hover:bg-red-700"
        >
          <LogOut className="h-4 w-4" />
          Keluar (Logout)
        </button>
      </div>
    </div>
  );
}
