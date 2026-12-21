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
    <div className="max-w-2xl space-y-5 sm:space-y-6">
      <div>
        <h1 className="font-serif text-2xl font-semibold text-ink sm:text-3xl">
          Pengaturan Akun Admin
        </h1>
        <p className="mt-1 text-sm text-ink-muted">
          Kelola keamanan akun operator Desa Karangresik dan sesi masuk.
        </p>
      </div>

      {/* Info Akun */}
      <div className="rounded-2xl border border-paper-line bg-white p-4 shadow-sm sm:p-6">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-forest-50 text-forest-700">
            <ShieldCheck className="h-6 w-6" />
          </div>
          <div className="min-w-0">
            <p className="text-xs font-medium text-ink-subtle">Email Admin Aktif</p>
            <p className="break-all text-sm font-bold text-ink">{email || '—'}</p>
          </div>
        </div>
      </div>

      {/* Ganti Password */}
      <form
        onSubmit={handleUpdatePassword}
        className="space-y-4 rounded-2xl border border-paper-line bg-white p-4 shadow-sm sm:p-6"
      >
        <div className="flex items-center gap-2 text-forest-700">
          <KeyRound className="h-5 w-5" />
          <h2 className="text-base font-bold text-ink">Ganti Kata Sandi</h2>
        </div>

        <div>
          <label className="mb-1 block text-xs font-semibold text-ink">
            Kata Sandi Baru (minimal 6 karakter)
          </label>
          <input
            type="password"
            required
            minLength={6}
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            placeholder="••••••••"
            className="w-full rounded-xl border border-paper-line px-3 py-2 text-sm focus:border-forest-700 focus:outline-none"
          />
        </div>

        <div>
          <label className="mb-1 block text-xs font-semibold text-ink">
            Ulangi Kata Sandi Baru
          </label>
          <input
            type="password"
            required
            minLength={6}
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            placeholder="••••••••"
            className="w-full rounded-xl border border-paper-line px-3 py-2 text-sm focus:border-forest-700 focus:outline-none"
          />
        </div>

        <button
          type="submit"
          disabled={saving}
          className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-forest-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-forest-800 disabled:opacity-60 sm:w-auto"
        >
          {saving && <Loader2 className="h-4 w-4 animate-spin" />}
          Simpan Kata Sandi Baru
        </button>
      </form>

      {/* Logout */}
      <div className="rounded-2xl border border-red-200 bg-red-50/60 p-4 sm:p-6">
        <h2 className="text-sm font-bold text-red-900">Keluar dari Dashboard</h2>
        <p className="mt-1 text-xs text-red-700">
          Pastikan selalu keluar setelah selesai menggunakan komputer bersama di
          Kantor Desa.
        </p>
        <button
          type="button"
          onClick={handleLogout}
          className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-red-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-red-700 sm:w-auto sm:py-2"
        >
          <LogOut className="h-4 w-4" />
          Keluar (Logout)
        </button>
      </div>
    </div>
  );
}
