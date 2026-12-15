import { FormEvent, useEffect, useState } from 'react';
import {
  Eye,
  EyeOff,
  Loader2,
  Lock,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { ApiError, authApi, setStoredToken } from '../lib/api';
import type { StaffDepartment, StaffUser } from '../types';
import { AlertBanner } from './AlertBanner';

interface AuthScreenProps {
  onAuthenticated: (user: StaffUser) => void;
  sessionNotice?: string | null;
}

interface AuthErrorState {
  title: string;
  message: string;
  codeBadge?: string;
  highlightFields?: boolean;
}

const DEPARTMENTS: StaffDepartment[] = [
  'Sourcing',
  'Export Sales',
  'QC',
  'Warehouse',
];

function formatAuthError(err: unknown, mode: 'login' | 'register'): AuthErrorState {
  if (err instanceof ApiError) {
    if (err.status === 429) {
      return {
        title: 'Batas Percobaan Login Tercapai',
        message:
          'Permintaan login dari perangkat ini melebihi batas 5 percobaan per menit. Tunggu hingga masa jeda berakhir sebelum mencoba lagi.',
        codeBadge: 'HTTP 429',
        highlightFields: false,
      };
    }
    if (err.status === 401) {
      return {
        title: 'Email atau Kata Sandi Tidak Cocok',
        message:
          'Periksa kembali email internal dan kata sandi Anda, lalu coba masuk kembali.',
        codeBadge: 'HTTP 401',
        highlightFields: true,
      };
    }
    if (err.status === 409) {
      return {
        title: 'Email Sudah Terdaftar',
        message:
          'Alamat email ini sudah memiliki akun internal. Silakan masuk atau gunakan alamat email lain.',
        codeBadge: 'HTTP 409',
        highlightFields: true,
      };
    }
    return {
      title: mode === 'login' ? 'Gagal Masuk ke Portal' : 'Registrasi Ditolak',
      message: err.message,
      codeBadge: `HTTP ${err.status}`,
      highlightFields: err.status === 400,
    };
  }

  return {
    title: 'Server Tidak Dapat Dihubungi',
    message:
      'Koneksi ke backend API terputus. Pastikan layanan NestJS berjalan di http://localhost:3000.',
    codeBadge: 'OFFLINE',
    highlightFields: false,
  };
}

export function AuthScreen({
  onAuthenticated,
  sessionNotice,
}: AuthScreenProps) {
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [department, setDepartment] = useState<StaffDepartment>('Sourcing');
  const [submitting, setSubmitting] = useState(false);
  const [errorState, setErrorState] = useState<AuthErrorState | null>(null);
  const [cooldown, setCooldown] = useState(0);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [dismissedNotice, setDismissedNotice] = useState(false);

  useEffect(() => {
    setDismissedNotice(false);
  }, [sessionNotice]);

  useEffect(() => {
    if (cooldown <= 0) return;
    const timer = window.setInterval(() => {
      setCooldown((prev) => (prev <= 1 ? 0 : prev - 1));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [cooldown]);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setErrorState(null);
    setSuccessMsg(null);
    setSubmitting(true);

    try {
      if (mode === 'register') {
        await authApi.register({ name, email, password, department });
        setSuccessMsg(
          'Akun staf berhasil dibuat dan kata sandi telah di-hash menggunakan bcrypt. Silakan masuk dengan kredensial baru Anda.',
        );
        setMode('login');
        setPassword('');
      } else {
        const result = await authApi.login({ email, password });
        setStoredToken(result.accessToken);
        onAuthenticated(result.user);
      }
    } catch (err) {
      const formatted = formatAuthError(err, mode);
      setErrorState(formatted);
      if (err instanceof ApiError && err.status === 429) {
        setCooldown(60);
      }
    } finally {
      setSubmitting(false);
    }
  }

  function switchMode(nextMode: 'login' | 'register') {
    setMode(nextMode);
    setErrorState(null);
    setSuccessMsg(null);
    setShowPassword(false);
  }

  function fillDemoAccount() {
    setEmail('rina@rycospices.com');
    setPassword('ryco2026');
    setErrorState(null);
  }

  const fieldErrorRing = errorState?.highlightFields
    ? 'border-[#B43C24]/65 bg-[#FDF7F6] focus:border-[#B43C24] focus:ring-[#B43C24]/15'
    : 'border-[#2D5016]/22 bg-[#FCFBF8] focus:bg-white focus:border-[#2D5016] focus:ring-[#2D5016]/12';

  return (
    <div className="min-h-screen grid grid-cols-1 lg:grid-cols-[1.06fr_1fr]">
      {/* Left Heritage Editorial Panel */}
      <section
        className="relative overflow-hidden text-white px-8 py-12 lg:px-16 lg:py-14 flex flex-col justify-between"
        style={{
          background:
            'radial-gradient(circle at 82% 18%, rgba(201,169,89,0.14) 0%, transparent 45%), linear-gradient(155deg, #2D5016 0%, #182D0B 100%)',
        }}
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-24 -bottom-24 w-[420px] h-[420px] rounded-full border border-[#C9A959]/22"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-12 -bottom-12 w-[310px] h-[310px] rounded-full border border-[#C9A959]/12"
        />

        <div className="flex items-center gap-3 relative z-10">
          <img
            src="/favicon.svg"
            alt="Ryco Spices"
            className="w-9 h-9 block drop-shadow-sm"
          />
          <span className="font-bold tracking-[0.11em] text-[17px] text-white">
            RYCO SPICES
          </span>
          <span className="ml-1 text-[11px] font-semibold tracking-[0.03em] px-2.5 py-0.5 rounded-full bg-[#C9A959]/15 text-[#E5C97B] border border-[#C9A959]/40">
            Internal Ops
          </span>
        </div>

        <div className="max-w-[30rem] my-12 relative z-10">
          <div className="w-14 h-0.5 bg-[#C9A959] mb-6" />
          <h1 className="type-display text-white">
            From Indonesian Soil to Global Table.
          </h1>
          <p className="mt-5 text-[15.5px] leading-[1.72] text-[#E2EADC]/92 max-w-[48ch]">
            Portal operasional internal untuk memantau pasokan rempah langsung
            dari petani Maluku, Sulawesi, Papua, dan Sumatra serta menindaklanjuti
            permintaan sampel ekspor 500g dari{' '}
            <a
              href="https://web-spice.vercel.app/"
              target="_blank"
              rel="noreferrer"
              className="text-[#E5C97B] font-medium underline decoration-[#C9A959]/65 underline-offset-4 hover:text-white transition-colors"
            >
              web-spice.vercel.app
            </a>
            .
          </p>
        </div>

        <div className="relative z-10 pt-6 border-t border-white/15 flex flex-wrap gap-2">
          {[
            'JWT Bearer Auth',
            'Bcrypt Hashing',
            'Helmet Headers',
            'Login Rate Limit (5/mnt)',
          ].map((label) => (
            <span
              key={label}
              className="inline-flex items-center gap-1.5 text-[12px] font-medium text-[#E5C97B] bg-white/5 border border-[#C9A959]/30 px-3 py-1.5 rounded-full"
            >
              <ShieldCheck className="w-3.5 h-3.5 text-[#C9A959]" />
              {label}
            </span>
          ))}
        </div>
      </section>

      {/* Right Auth Form Panel */}
      <section className="bg-[#F5F1E8] flex items-center justify-center px-6 py-12">
        <div className="w-full max-w-[464px] bg-white rounded-2xl border border-[#2D5016]/14 card-elevated p-8 sm:p-10 animate-panel">
          <div className="flex items-start justify-between gap-3">
            <div>
              <h2 className="font-heading text-[28px] font-bold text-[#2D5016] leading-[1.2] tracking-[-0.012em]">
                {mode === 'login' ? 'Masuk Portal Internal' : 'Daftar Akun Staf'}
              </h2>
              <p className="text-[14.5px] leading-[1.6] text-[#525B4E] mt-2 max-w-[38ch]">
                {mode === 'login'
                  ? 'Gunakan akun staf Ryco Spices untuk mengakses pasokan dan request sample.'
                  : 'Buat akun staf internal baru. Kata sandi otomatis di-hash dengan bcrypt.'}
              </p>
            </div>
            <div className="w-10 h-10 rounded-xl bg-[#F8F6F0] border border-[#C9A959]/35 flex items-center justify-center shrink-0">
              <Lock className="w-4 h-4 text-[#8B4513]" />
            </div>
          </div>

          <div className="mt-6 space-y-4">
            {sessionNotice && !dismissedNotice && !errorState && !successMsg && (
              <AlertBanner
                tone={sessionNotice.includes('401') ? 'warning' : 'info'}
                title={
                  sessionNotice.includes('401')
                    ? 'Sesi Autentikasi Berakhir'
                    : 'Keluar dari Portal'
                }
                message={sessionNotice}
                codeBadge={sessionNotice.includes('401') ? 'HTTP 401' : undefined}
                onDismiss={() => setDismissedNotice(true)}
              />
            )}

            {successMsg && (
              <AlertBanner
                tone="success"
                title="Registrasi Staf Berhasil"
                message={successMsg}
                onDismiss={() => setSuccessMsg(null)}
              />
            )}

            {errorState && (
              <AlertBanner
                tone="error"
                title={errorState.title}
                message={errorState.message}
                codeBadge={errorState.codeBadge}
                cooldownSeconds={
                  errorState.codeBadge === 'HTTP 429' ? cooldown : undefined
                }
                onDismiss={() => setErrorState(null)}
              />
            )}

            <form onSubmit={handleSubmit} className="space-y-4 pt-1">
              {mode === 'register' && (
                <>
                  <div>
                    <label
                      htmlFor="staff-name"
                      className="block text-[13px] font-semibold tracking-[0.005em] text-[#2B3029] mb-1.5"
                    >
                      Nama lengkap
                    </label>
                    <input
                      id="staff-name"
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Contoh: Dimas Pratama"
                      className="w-full px-3.5 py-2.5 text-[15px] leading-normal rounded-xl border border-[#2D5016]/22 bg-[#FCFBF8] focus:bg-white focus:outline-none focus:border-[#2D5016] focus:ring-3 focus:ring-[#2D5016]/12 transition-all"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="staff-dept"
                      className="block text-[13px] font-semibold tracking-[0.005em] text-[#2B3029] mb-1.5"
                    >
                      Departemen
                    </label>
                    <select
                      id="staff-dept"
                      value={department}
                      onChange={(e) =>
                        setDepartment(e.target.value as StaffDepartment)
                      }
                      className="w-full px-3.5 py-2.5 text-[15px] leading-normal rounded-xl border border-[#2D5016]/22 bg-[#FCFBF8] focus:bg-white focus:outline-none focus:border-[#2D5016] focus:ring-3 focus:ring-[#2D5016]/12 transition-all"
                    >
                      {DEPARTMENTS.map((dept) => (
                        <option key={dept} value={dept}>
                          {dept}
                        </option>
                      ))}
                    </select>
                  </div>
                </>
              )}

              <div>
                <label
                  htmlFor="staff-email"
                  className="block text-[13px] font-semibold tracking-[0.005em] text-[#2B3029] mb-1.5"
                >
                  Email internal
                </label>
                <input
                  id="staff-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    if (errorState?.highlightFields) setErrorState(null);
                  }}
                  placeholder="rina@rycospices.com"
                  className={`w-full px-3.5 py-2.5 text-[15px] leading-normal rounded-xl border focus:outline-none focus:ring-3 transition-all ${fieldErrorRing}`}
                />
              </div>

              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label
                    htmlFor="staff-password"
                    className="block text-[13px] font-semibold tracking-[0.005em] text-[#2B3029]"
                  >
                    Kata sandi
                  </label>
                  {mode === 'register' && password.length > 0 && (
                    <span
                      className={`text-[12px] font-semibold tabular-nums ${
                        password.length >= 6
                          ? 'text-[#2D5016]'
                          : 'text-[#A63A24]'
                      }`}
                    >
                      {password.length >= 6
                        ? 'Memenuhi syarat'
                        : `${password.length}/6 karakter`}
                    </span>
                  )}
                </div>
                <div className="relative">
                  <input
                    id="staff-password"
                    type={showPassword ? 'text' : 'password'}
                    required
                    minLength={6}
                    value={password}
                    onChange={(e) => {
                      setPassword(e.target.value);
                      if (errorState?.highlightFields) setErrorState(null);
                    }}
                    placeholder="Minimal 6 karakter"
                    className={`w-full pl-3.5 pr-11 py-2.5 text-[15px] leading-normal rounded-xl border focus:outline-none focus:ring-3 transition-all ${fieldErrorRing}`}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={
                      showPassword
                        ? 'Sembunyikan kata sandi'
                        : 'Tampilkan kata sandi'
                    }
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1.5 rounded-lg text-[#525B4E] hover:text-[#2D5016] hover:bg-[#2D5016]/6 transition-colors cursor-pointer"
                  >
                    {showPassword ? (
                      <EyeOff className="w-4 h-4" />
                    ) : (
                      <Eye className="w-4 h-4" />
                    )}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full mt-2 py-3.5 px-5 rounded-full bg-[#2D5016] hover:bg-[#1F380F] active:scale-[0.985] disabled:opacity-60 text-white text-[13px] font-semibold tracking-[0.08em] uppercase shadow-sm hover:shadow transition-all inline-flex items-center justify-center gap-2 cursor-pointer"
              >
                {submitting && <Loader2 className="w-4 h-4 animate-spin" />}
                {submitting
                  ? 'Memverifikasi...'
                  : mode === 'login'
                    ? 'Masuk ke Dashboard'
                    : 'Daftar Akun Staf'}
              </button>
            </form>

            <div className="pt-5 border-t border-[#2D5016]/10 text-center text-[13.5px] text-[#525B4E]">
              {mode === 'login' ? (
                <>
                  Belum punya akun internal?{' '}
                  <button
                    type="button"
                    onClick={() => switchMode('register')}
                    className="font-semibold text-[#8B4513] hover:underline underline-offset-4 cursor-pointer"
                  >
                    Daftar di sini
                  </button>
                </>
              ) : (
                <>
                  Sudah punya akun staf?{' '}
                  <button
                    type="button"
                    onClick={() => switchMode('login')}
                    className="font-semibold text-[#8B4513] hover:underline underline-offset-4 cursor-pointer"
                  >
                    Kembali ke halaman masuk
                  </button>
                </>
              )}
            </div>

            {mode === 'login' && (
              <div className="px-3.5 py-2.5 rounded-xl bg-[#F8F6F0] border border-[#2D5016]/10 flex items-center justify-between gap-2 text-[12.5px] text-[#4B5447]">
                <div className="truncate">
                  <span className="font-semibold text-[#2D5016]">Demo:</span>{' '}
                  <span className="font-code text-[12px]">
                    rina@rycospices.com
                  </span>{' '}
                  / <span className="font-code text-[12px]">ryco2026</span>
                </div>
                <button
                  type="button"
                  onClick={fillDemoAccount}
                  className="inline-flex items-center gap-1 shrink-0 px-2.5 py-1 rounded-full bg-white border border-[#2D5016]/20 text-[11.5px] font-semibold text-[#2D5016] hover:border-[#2D5016] transition-colors cursor-pointer"
                >
                  <Sparkles className="w-3 h-3 text-[#C9A959]" />
                  Isi otomatis
                </button>
              </div>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
