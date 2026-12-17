import { FormEvent, useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  AlertCircle,
  ArrowLeft,
  Eye,
  EyeOff,
  Loader2,
  Lock,
  Mail,
} from 'lucide-react';
import { VillageLogo } from '../../components/common/VillageLogo';
import { usePageMeta } from '../../hooks/usePageMeta';
import { isSupabaseConfigured, supabase } from '../../lib/supabase';

interface LocationState {
  from?: {
    pathname: string;
  };
}

const MAX_FAILED_ATTEMPTS = 5;
const COOLDOWN_SECONDS = 30;
const LOCKOUT_KEY = 'sidesa_login_lockout_until';

export function LoginPage() {
  usePageMeta('Login Admin');
  const navigate = useNavigate();
  const location = useLocation();
  const state = location.state as LocationState | null;
  const redirectTarget = state?.from?.pathname || '/admin/dashboard';

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [checkingSession, setCheckingSession] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [failedAttempts, setFailedAttempts] = useState(0);
  const [cooldownLeft, setCooldownLeft] = useState(() => {
    const until = Number(sessionStorage.getItem(LOCKOUT_KEY) || 0);
    const diff = Math.ceil((until - Date.now()) / 1000);
    return diff > 0 ? diff : 0;
  });

  useEffect(() => {
    if (cooldownLeft <= 0) return;
    const timer = window.setInterval(() => {
      const until = Number(sessionStorage.getItem(LOCKOUT_KEY) || 0);
      const diff = Math.ceil((until - Date.now()) / 1000);
      if (diff <= 0) {
        sessionStorage.removeItem(LOCKOUT_KEY);
        setCooldownLeft(0);
        setFailedAttempts(0);
      } else {
        setCooldownLeft(diff);
      }
    }, 1000);
    return () => window.clearInterval(timer);
  }, [cooldownLeft]);

  useEffect(() => {
    if (!isSupabaseConfigured) {
      setCheckingSession(false);
      return;
    }

    let mounted = true;
    supabase.auth
      .getSession()
      .then(({ data }) => {
        if (!mounted) return;
        if (data.session) {
          navigate('/admin/dashboard', { replace: true });
        } else {
          setCheckingSession(false);
        }
      })
      .catch(() => {
        if (mounted) setCheckingSession(false);
      });

    return () => {
      mounted = false;
    };
  }, [navigate]);

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setErrorMessage(null);

    if (cooldownLeft > 0) {
      setErrorMessage(
        `Terlalu banyak percobaan gagal. Silakan coba lagi dalam ${cooldownLeft} detik.`
      );
      return;
    }

    if (!isSupabaseConfigured) {
      setErrorMessage(
        'Konfigurasi Supabase belum diisi. Salin .env.example menjadi .env.local lalu masukkan URL dan Anon Key proyek Supabase Anda.'
      );
      return;
    }

    if (!email.trim() || !password) {
      setErrorMessage('Mohon masukkan email dan kata sandi terlebih dahulu.');
      return;
    }

    setSubmitting(true);
    try {
      const { error } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      });

      if (error) {
        const nextAttempts = failedAttempts + 1;
        setFailedAttempts(nextAttempts);

        if (nextAttempts >= MAX_FAILED_ATTEMPTS) {
          const until = Date.now() + COOLDOWN_SECONDS * 1000;
          sessionStorage.setItem(LOCKOUT_KEY, String(until));
          setCooldownLeft(COOLDOWN_SECONDS);
          setErrorMessage(
            `Terlalu banyak percobaan gagal (${MAX_FAILED_ATTEMPTS}x). Login dikunci sementara selama ${COOLDOWN_SECONDS} detik.`
          );
          return;
        }

        if (error.message.toLowerCase().includes('invalid login credentials')) {
          setErrorMessage(
            `Email atau kata sandi salah (${nextAttempts}/${MAX_FAILED_ATTEMPTS}). Silakan periksa kembali.`
          );
        } else {
          setErrorMessage(error.message);
        }
        return;
      }

      sessionStorage.removeItem(LOCKOUT_KEY);
      setFailedAttempts(0);
      navigate(redirectTarget, { replace: true });
    } catch {
      setErrorMessage(
        'Terjadi gangguan koneksi ke server autentikasi. Silakan coba beberapa saat lagi.'
      );
    } finally {
      setSubmitting(false);
    }
  }

  if (checkingSession) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-slate-50 px-4">
        <Loader2 className="h-8 w-8 animate-spin text-emerald-700" />
        <p className="mt-3 text-sm text-slate-600">Memeriksa sesi masuk...</p>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-slate-50 px-4 py-12">
      <div className="w-full max-w-md">
        <div className="mb-6 text-center">
          <div className="mx-auto mb-3 flex justify-center">
            <VillageLogo className="h-16 w-16" />
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            Login Admin SIDESA
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Panel Pengelolaan Sistem Informasi Digital Desa Karangresik
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
          {!isSupabaseConfigured && (
            <div className="mb-5 flex items-start gap-2.5 rounded-xl border border-amber-200 bg-amber-50 p-3.5 text-xs text-amber-800">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
              <p>
                Variabel lingkungan Supabase belum aktif. Buat file{' '}
                <code className="rounded bg-amber-100 px-1 py-0.5 font-mono">
                  .env.local
                </code>{' '}
                dari{' '}
                <code className="rounded bg-amber-100 px-1 py-0.5 font-mono">
                  .env.example
                </code>{' '}
                untuk mengaktifkan login.
              </p>
            </div>
          )}

          {errorMessage && (
            <div
              role="alert"
              className="mb-5 flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 p-3.5 text-sm text-red-700"
            >
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <p>{errorMessage}</p>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label
                htmlFor="email"
                className="mb-1.5 block text-sm font-medium text-slate-700"
              >
                Email Perangkat Desa
              </label>
              <div className="relative">
                <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  id="email"
                  type="email"
                  autoComplete="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="admin@karangresik.desa.id"
                  className="w-full rounded-xl border border-slate-300 bg-white py-2.5 pl-10 pr-4 text-sm text-slate-900 placeholder:text-slate-400 focus:border-emerald-600 focus:outline-none focus:ring-2 focus:ring-emerald-600/20"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="password"
                className="mb-1.5 block text-sm font-medium text-slate-700"
              >
                Kata Sandi
              </label>
              <div className="relative">
                <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  id="password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full rounded-xl border border-slate-300 bg-white py-2.5 pl-10 pr-11 text-sm text-slate-900 placeholder:text-slate-400 focus:border-emerald-600 focus:outline-none focus:ring-2 focus:ring-emerald-600/20"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 rounded-md p-1 text-slate-400 hover:text-slate-600"
                  aria-label={showPassword ? 'Sembunyikan sandi' : 'Lihat sandi'}
                >
                  {showPassword ? (
                    <EyeOff className="h-4 w-4" />
                  ) : (
                    <Eye className="h-4 w-4" />
                  )}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting || cooldownLeft > 0}
              className="mt-2 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-700 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-emerald-800 focus:outline-none focus:ring-2 focus:ring-emerald-600 focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {submitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Memproses...
                </>
              ) : cooldownLeft > 0 ? (
                `Tunggu ${cooldownLeft} detik...`
              ) : (
                'Masuk ke Dashboard'
              )}
            </button>
          </form>

          <p className="mt-5 text-center text-xs text-slate-500">
            Akses terbatas khusus operator & perangkat Desa Karangresik.
          </p>
        </div>

        <div className="mt-6 text-center">
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 transition-colors hover:text-emerald-700"
          >
            <ArrowLeft className="h-4 w-4" />
            Kembali ke Beranda Publik
          </Link>
        </div>
      </div>
    </div>
  );
}
