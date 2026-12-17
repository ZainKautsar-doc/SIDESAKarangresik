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
  ShieldCheck,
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
      <div className="flex min-h-screen flex-col items-center justify-center bg-paper px-4">
        <Loader2 className="h-7 w-7 animate-spin text-forest-700" />
        <p className="mt-3 text-sm text-ink-muted">Memeriksa sesi masuk...</p>
      </div>
    );
  }

  return (
    <div className="grid min-h-screen bg-paper lg:grid-cols-12">
      {/* Editorial Left Panel */}
      <div className="hidden flex-col justify-between bg-forest-900 p-12 text-forest-100 lg:col-span-5 lg:flex">
        <Link to="/" className="flex items-center gap-3">
          <VillageLogo className="h-11 w-11" />
          <div className="leading-tight">
            <span className="block font-serif text-lg font-bold text-white">
              SIDESA Karangresik
            </span>
            <span className="block text-[11px] uppercase tracking-[0.14em] text-forest-200/70">
              Portal Pemerintah Desa
            </span>
          </div>
        </Link>

        <div className="max-w-md">
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-ochre-100">
            Sistem Manajemen Konten Desa
          </p>
          <h1 className="mt-3 font-serif text-4xl font-semibold leading-tight text-white">
            Kelola informasi, layanan warga, dan data desa dalam satu tempat.
          </h1>
          <p className="mt-4 text-sm leading-relaxed text-forest-100/75">
            Akses ini diperuntukkan khusus bagi perangkat dan operator resmi
            Pemerintah Desa Karangresik untuk memperbarui publikasi berita,
            direktori UMKM, peta fasilitas umum, dan transparansi APBDes.
          </p>
        </div>

        <div className="flex items-center gap-2 text-xs text-forest-200/65">
          <ShieldCheck className="h-4 w-4 text-ochre-100" />
          <span>Dilindungi autentikasi terenkripsi & auto-logout idle 30 menit</span>
        </div>
      </div>

      {/* Form Right Panel */}
      <div className="flex flex-col items-center justify-center px-4 py-12 sm:px-8 lg:col-span-7">
        <div className="w-full max-w-md">
          <div className="mb-8 lg:hidden">
            <div className="flex items-center gap-3">
              <VillageLogo className="h-12 w-12" />
              <div>
                <p className="font-serif text-xl font-bold text-forest-900">
                  SIDESA Karangresik
                </p>
                <p className="text-xs text-ink-muted">Portal Perangkat Desa</p>
              </div>
            </div>
          </div>

          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-forest-700">
            Akses Terbatas
          </p>
          <h2 className="mt-1.5 font-serif text-3xl font-semibold text-ink">
            Masuk ke Dashboard Admin
          </h2>
          <p className="mt-1.5 text-sm text-ink-muted">
            Gunakan email dan kata sandi operator desa yang telah terdaftar.
          </p>

          <div className="mt-7 rounded-2xl border border-paper-line bg-white p-6 sm:p-8">
            {!isSupabaseConfigured && (
              <div className="mb-5 flex items-start gap-2.5 rounded-xl border border-ochre-100 bg-ochre-50 p-3.5 text-xs text-ochre-700">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-ochre-600" />
                <p>
                  Variabel lingkungan Supabase belum aktif. Buat file{' '}
                  <code className="rounded bg-ochre-100 px-1 py-0.5 font-mono">
                    .env.local
                  </code>{' '}
                  dari{' '}
                  <code className="rounded bg-ochre-100 px-1 py-0.5 font-mono">
                    .env.example
                  </code>
                  .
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
                  className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-ink-muted"
                >
                  Email Operator
                </label>
                <div className="relative">
                  <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-subtle" />
                  <input
                    id="email"
                    type="email"
                    autoComplete="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="admin@karangresik.desa.id"
                    className="w-full rounded-xl border border-paper-line bg-paper/40 py-2.5 pl-10 pr-4 text-sm text-ink placeholder:text-ink-subtle focus:border-forest-700 focus:bg-white focus:outline-none focus:ring-2 focus:ring-forest-700/15"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="password"
                  className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-ink-muted"
                >
                  Kata Sandi
                </label>
                <div className="relative">
                  <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-subtle" />
                  <input
                    id="password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="current-password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full rounded-xl border border-paper-line bg-paper/40 py-2.5 pl-10 pr-11 text-sm text-ink placeholder:text-ink-subtle focus:border-forest-700 focus:bg-white focus:outline-none focus:ring-2 focus:ring-forest-700/15"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 rounded-md p-1 text-ink-subtle hover:text-ink"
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
                className="mt-2 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-forest-700 px-4 py-3 text-sm font-semibold text-white transition-colors hover:bg-forest-800 focus:outline-none focus:ring-2 focus:ring-forest-700 focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60"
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
          </div>

          <div className="mt-6">
            <Link
              to="/"
              className="inline-flex items-center gap-1.5 text-sm font-medium text-ink-muted transition-colors hover:text-forest-700"
            >
              <ArrowLeft className="h-4 w-4" />
              Kembali ke Beranda Publik
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
