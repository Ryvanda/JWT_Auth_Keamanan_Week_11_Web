import { FormEvent, useEffect, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Eye,
  EyeOff,
  Loader2,
  Lock,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { ApiError, authApi, setStoredToken } from '../lib/api';
import type { StaffDepartment, StaffUser } from '../types';

interface AuthScreenProps {
  onAuthenticated: (user: StaffUser) => void;
  sessionNotice?: string | null;
}

const DEPARTMENTS: StaffDepartment[] = [
  'Sourcing',
  'Export Sales',
  'QC',
  'Warehouse',
];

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
  const [error, setError] = useState<string | null>(null);
  const [errorCode, setErrorCode] = useState<number | null>(null);
  const [cooldown, setCooldown] = useState(0);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  useEffect(() => {
    if (cooldown <= 0) return;
    const timer = window.setInterval(() => {
      setCooldown((prev) => (prev <= 1 ? 0 : prev - 1));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [cooldown]);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setErrorCode(null);
    setSuccessMsg(null);
    setSubmitting(true);

    try {
      if (mode === 'register') {
        await authApi.register({ name, email, password, department });
        setSuccessMsg(
          'Akun staf berhasil didaftarkan (kata sandi ter-hash bcrypt). Silakan masuk dengan akun baru Anda.',
        );
        setMode('login');
        setPassword('');
      } else {
        const result = await authApi.login({ email, password });
        setStoredToken(result.accessToken);
        onAuthenticated(result.user);
      }
    } catch (err) {
      if (err instanceof ApiError) {
        setError(err.message);
        setErrorCode(err.status);
        if (err.status === 429) {
          setCooldown(60);
        }
      } else {
        setError(
          'Tidak dapat terhubung ke server backend. Pastikan NestJS aktif di port 3000.',
        );
      }
    } finally {
      setSubmitting(false);
    }
  }

  function switchMode(nextMode: 'login' | 'register') {
    setMode(nextMode);
    setError(null);
    setErrorCode(null);
    setSuccessMsg(null);
    setShowPassword(false);
  }

  function fillDemoAccount() {
    setEmail('rina@rycospices.com');
    setPassword('ryco2026');
    setError(null);
    setErrorCode(null);
  }

  return (
    <div className="min-h-screen grid grid-cols-1 lg:grid-cols-[1.08fr_1fr]">
      {/* Left Heritage Editorial Panel */}
      <section
        className="relative overflow-hidden text-white px-8 py-12 lg:px-16 lg:py-14 flex flex-col justify-between"
        style={{
          background:
            'radial-gradient(circle at 82% 18%, rgba(201,169,89,0.14) 0%, transparent 45%), linear-gradient(155deg, #2D5016 0%, #182D0B 100%)',
        }}
      >
        {/* Subtle decorative double botanical rings */}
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
          <span className="font-bold tracking-[0.1em] text-lg text-white">
            RYCO SPICES
          </span>
          <span className="ml-1 text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-[#C9A959]/15 text-[#E5C97B] border border-[#C9A959]/40">
            Internal Ops
          </span>
        </div>

        <div className="max-w-md my-12 relative z-10">
          <div className="w-14 h-0.5 bg-[#C9A959] mb-6" />
          <h1 className="font-heading text-4xl lg:text-[44px] font-bold leading-[1.14] text-white tracking-[-0.01em]">
            From Indonesian Soil to Global Table.
          </h1>
          <p className="mt-5 text-[15px] leading-[1.7] text-[#DCE5D5]/95">
            Portal operasional internal untuk memantau pasokan rempah langsung
            dari petani Maluku, Sulawesi, Papua, dan Sumatra serta menindaklanjuti
            permintaan sampel ekspor 500g dari{' '}
            <a
              href="https://web-spice.vercel.app/"
              target="_blank"
              rel="noreferrer"
              className="text-[#E5C97B] underline decoration-[#C9A959]/60 underline-offset-4 hover:text-white transition-colors"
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
              className="inline-flex items-center gap-1.5 text-xs text-[#E5C97B] bg-white/5 border border-[#C9A959]/30 px-3 py-1.5 rounded-full"
            >
              <ShieldCheck className="w-3.5 h-3.5 text-[#C9A959]" />
              {label}
            </span>
          ))}
        </div>
      </section>

      {/* Right Auth Form Panel */}
      <section className="bg-[#F5F1E8] flex items-center justify-center px-6 py-12">
        <div className="w-full max-w-[448px] bg-white rounded-2xl border border-[#2D5016]/14 card-elevated p-8 sm:p-10 animate-panel">
          <div className="flex items-start justify-between gap-3 mb-2">
            <div>
              <h2 className="font-heading text-[28px] font-bold text-[#2D5016] leading-tight">
                {mode === 'login' ? 'Masuk Portal Internal' : 'Daftar Akun Staf'}
              </h2>
              <p className="text-sm text-[#5E6659] mt-1.5 leading-relaxed">
                {mode === 'login'
                  ? 'Gunakan akun staf Ryco Spices untuk mengakses pasokan dan request sample.'
                  : 'Buat akun staf internal. Kata sandi otomatis di-hash dengan bcrypt.'}
              </p>
            </div>
            <div className="w-10 h-10 rounded-full bg-[#F8F6F0] border border-[#C9A959]/35 flex items-center justify-center shrink-0">
              <Lock className="w-4 h-4 text-[#8B4513]" />
            </div>
          </div>

          <div className="mt-6">
            {sessionNotice && !error && !successMsg && (
              <div className="mb-4 p-3.5 rounded-xl bg-[#FBF3E0] border border-[#C9A959]/45 text-[#7F560D] text-xs flex items-start gap-2.5 animate-toast">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{sessionNotice}</span>
              </div>
            )}

            {successMsg && (
              <div className="mb-4 p-3.5 rounded-xl bg-[#EBF3E6] border border-[#2D5016]/25 text-[#2D5016] text-xs flex items-start gap-2.5 animate-toast">
                <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{successMsg}</span>
              </div>
            )}

            {error && (
              <div className="mb-4 p-3.5 rounded-xl bg-[#FCECE9] border border-[#A63A24]/30 text-[#A63A24] text-xs flex items-start gap-2.5 animate-toast">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <div className="leading-relaxed">
                  {errorCode && (
                    <strong className="mr-1">HTTP {errorCode}:</strong>
                  )}
                  <span>{error}</span>
                  {errorCode === 429 && cooldown > 0 && (
                    <div className="mt-1 font-semibold tabular-nums">
                      Coba lagi dalam {cooldown} detik.
                    </div>
                  )}
                </div>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              {mode === 'register' && (
                <>
                  <div>
                    <label
                      htmlFor="staff-name"
                      className="block text-xs font-semibold text-[#5E6659] mb-1.5"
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
                      className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-[#2D5016]/22 bg-[#FCFBF8] focus:bg-white focus:outline-none focus:border-[#2D5016] focus:ring-3 focus:ring-[#2D5016]/12 transition-all"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="staff-dept"
                      className="block text-xs font-semibold text-[#5E6659] mb-1.5"
                    >
                      Departemen
                    </label>
                    <select
                      id="staff-dept"
                      value={department}
                      onChange={(e) =>
                        setDepartment(e.target.value as StaffDepartment)
                      }
                      className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-[#2D5016]/22 bg-[#FCFBF8] focus:bg-white focus:outline-none focus:border-[#2D5016] focus:ring-3 focus:ring-[#2D5016]/12 transition-all"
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
                  className="block text-xs font-semibold text-[#5E6659] mb-1.5"
                >
                  Email internal
                </label>
                <input
                  id="staff-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="rina@rycospices.com"
                  className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-[#2D5016]/22 bg-[#FCFBF8] focus:bg-white focus:outline-none focus:border-[#2D5016] focus:ring-3 focus:ring-[#2D5016]/12 transition-all"
                />
              </div>

              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label
                    htmlFor="staff-password"
                    className="block text-xs font-semibold text-[#5E6659]"
                  >
                    Kata sandi
                  </label>
                  {mode === 'register' && password.length > 0 && (
                    <span
                      className={`text-[11px] font-semibold tabular-nums ${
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
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Minimal 6 karakter"
                    className="w-full pl-3.5 pr-11 py-2.5 text-sm rounded-xl border border-[#2D5016]/22 bg-[#FCFBF8] focus:bg-white focus:outline-none focus:border-[#2D5016] focus:ring-3 focus:ring-[#2D5016]/12 transition-all"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={
                      showPassword
                        ? 'Sembunyikan kata sandi'
                        : 'Tampilkan kata sandi'
                    }
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1.5 rounded-lg text-[#5E6659] hover:text-[#2D5016] hover:bg-[#2D5016]/6 transition-colors cursor-pointer"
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
                className="w-full mt-2 py-3 px-5 rounded-full bg-[#2D5016] hover:bg-[#1F380F] active:scale-[0.985] disabled:opacity-60 text-white text-xs font-semibold tracking-[0.07em] uppercase shadow-sm hover:shadow transition-all inline-flex items-center justify-center gap-2 cursor-pointer"
              >
                {submitting && <Loader2 className="w-4 h-4 animate-spin" />}
                {submitting
                  ? 'Memverifikasi...'
                  : mode === 'login'
                    ? 'Masuk ke Dashboard'
                    : 'Daftar Akun Staf'}
              </button>
            </form>

            <div className="mt-6 pt-5 border-t border-[#2D5016]/10 text-center text-[13px] text-[#5E6659]">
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
              <div className="mt-4 px-3.5 py-2.5 rounded-xl bg-[#F8F6F0] border border-[#2D5016]/10 flex items-center justify-between gap-2 text-xs text-[#5E6659]">
                <div className="truncate">
                  <span className="font-semibold text-[#2D5016]">Demo:</span>{' '}
                  <code>rina@rycospices.com</code> / <code>ryco2026</code>
                </div>
                <button
                  type="button"
                  onClick={fillDemoAccount}
                  className="inline-flex items-center gap-1 shrink-0 px-2.5 py-1 rounded-full bg-white border border-[#2D5016]/20 text-[11px] font-semibold text-[#2D5016] hover:border-[#2D5016] transition-colors cursor-pointer"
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
