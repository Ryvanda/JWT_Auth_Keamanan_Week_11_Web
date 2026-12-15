import { FormEvent, useState } from 'react';
import { AlertCircle, CheckCircle2, Lock, ShieldCheck } from 'lucide-react';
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
  const [department, setDepartment] = useState<StaffDepartment>('Sourcing');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [errorCode, setErrorCode] = useState<number | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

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
          'Akun staf berhasil didaftarkan (password ter-hash bcrypt). Silakan masuk menggunakan akun baru Anda.',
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
      } else {
        setError('Tidak dapat terhubung ke server backend. Pastikan NestJS aktif.');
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
  }

  return (
    <div className="min-h-screen grid grid-cols-1 lg:grid-cols-[1.05fr_1fr]">
      {/* Left Heritage Editorial Panel */}
      <section
        className="relative overflow-hidden text-white px-8 py-12 lg:px-14 lg:py-14 flex flex-col justify-between"
        style={{
          background: 'linear-gradient(155deg, #2D5016 0%, #1C340D 100%)',
        }}
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-28 -bottom-28 w-96 h-96 rounded-full border border-[#C9A959]/25"
        />

        <div className="flex items-center gap-3 relative z-10">
          <img
            src="/favicon.svg"
            alt="Ryco Spices"
            className="w-9 h-9 block"
          />
          <span className="font-bold tracking-[0.08em] text-lg text-white">
            RYCO SPICES
          </span>
          <span className="ml-1 text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-[#C9A959]/15 text-[#C9A959] border border-[#C9A959]/40">
            Internal Ops
          </span>
        </div>

        <div className="max-w-md my-12 relative z-10">
          <div className="w-14 h-0.5 bg-[#C9A959] mb-5" />
          <h1 className="font-heading text-4xl lg:text-[42px] font-bold leading-[1.15] text-white">
            From Indonesian Soil to Global Table.
          </h1>
          <p className="mt-5 text-[15px] leading-relaxed text-[#DCE5D5]">
            Portal operasional internal untuk memantau pasokan rempah langsung
            dari petani Maluku, Sulawesi, Papua, dan Sumatra serta menindaklanjuti
            permintaan sampel ekspor 500g dari{' '}
            <a
              href="https://web-spice.vercel.app/"
              target="_blank"
              rel="noreferrer"
              className="text-[#C9A959] underline underline-offset-4 hover:text-white"
            >
              web-spice.vercel.app
            </a>
            .
          </p>
        </div>

        <div className="relative z-10 pt-6 border-t border-white/15 flex flex-wrap gap-2.5">
          {[
            'JWT Bearer Auth',
            'Bcrypt Hashing',
            'Helmet Headers',
            'Login Rate Limit (5/mnt)',
          ].map((label) => (
            <span
              key={label}
              className="inline-flex items-center gap-1.5 text-xs text-[#C9A959] bg-[#C9A959]/10 border border-[#C9A959]/35 px-3 py-1 rounded-full"
            >
              <ShieldCheck className="w-3.5 h-3.5" />
              {label}
            </span>
          ))}
        </div>
      </section>

      {/* Right Auth Form Panel */}
      <section className="bg-[#F5F1E8] flex items-center justify-center px-6 py-12">
        <div className="w-full max-w-[440px] bg-white rounded-[12px] border border-[#2D5016]/15 shadow-[0_4px_20px_rgba(0,0,0,0.05)] p-8 sm:p-9">
          <div className="flex items-center justify-between gap-2 mb-1">
            <h2 className="font-heading text-[26px] font-bold text-[#2D5016]">
              {mode === 'login' ? 'Masuk Portal Internal' : 'Daftar Akun Staf'}
            </h2>
            <Lock className="w-5 h-5 text-[#C9A959] shrink-0" />
          </div>
          <p className="text-sm text-[#5E6659] mb-6">
            {mode === 'login'
              ? 'Masuk dengan akun staf Ryco Spices untuk mengakses data pasok dan request sample.'
              : 'Buat akun internal baru. Kata sandi otomatis di-hash menggunakan bcrypt.'}
          </p>

          {sessionNotice && !error && !successMsg && (
            <div className="mb-4 p-3 rounded-lg bg-[#FBF3E0] border border-[#C9A959]/40 text-[#8F6210] text-xs flex items-start gap-2">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{sessionNotice}</span>
            </div>
          )}

          {successMsg && (
            <div className="mb-4 p-3 rounded-lg bg-[#EBF3E6] border border-[#2D5016]/25 text-[#2D5016] text-xs flex items-start gap-2">
              <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{successMsg}</span>
            </div>
          )}

          {error && (
            <div className="mb-4 p-3 rounded-lg bg-[#FCECE9] border border-[#A63A24]/30 text-[#A63A24] text-xs flex items-start gap-2">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <div>
                {errorCode && (
                  <strong className="mr-1">HTTP {errorCode}:</strong>
                )}
                <span>{error}</span>
              </div>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            {mode === 'register' && (
              <>
                <div>
                  <label
                    htmlFor="staff-name"
                    className="block text-[13px] font-semibold text-[#333333] mb-1.5"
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
                    className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-[#2D5016]/25 focus:outline-none focus:border-[#2D5016] focus:ring-3 focus:ring-[#2D5016]/10"
                  />
                </div>

                <div>
                  <label
                    htmlFor="staff-dept"
                    className="block text-[13px] font-semibold text-[#333333] mb-1.5"
                  >
                    Departemen
                  </label>
                  <select
                    id="staff-dept"
                    value={department}
                    onChange={(e) =>
                      setDepartment(e.target.value as StaffDepartment)
                    }
                    className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-[#2D5016]/25 bg-white focus:outline-none focus:border-[#2D5016] focus:ring-3 focus:ring-[#2D5016]/10"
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
                className="block text-[13px] font-semibold text-[#333333] mb-1.5"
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
                className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-[#2D5016]/25 focus:outline-none focus:border-[#2D5016] focus:ring-3 focus:ring-[#2D5016]/10"
              />
            </div>

            <div>
              <label
                htmlFor="staff-password"
                className="block text-[13px] font-semibold text-[#333333] mb-1.5"
              >
                Kata sandi
              </label>
              <input
                id="staff-password"
                type="password"
                required
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Minimal 6 karakter"
                className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-[#2D5016]/25 focus:outline-none focus:border-[#2D5016] focus:ring-3 focus:ring-[#2D5016]/10"
              />
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full mt-2 py-3 px-5 rounded-full bg-[#2D5016] hover:bg-[#1F380F] disabled:opacity-60 text-white text-xs font-semibold tracking-[0.06em] uppercase transition-colors cursor-pointer"
            >
              {submitting
                ? 'Memproses...'
                : mode === 'login'
                  ? 'Masuk ke Dashboard'
                  : 'Daftar Akun Staf'}
            </button>
          </form>

          <div className="mt-5 pt-4 border-t border-[#2D5016]/10 text-center text-[13px] text-[#5E6659]">
            {mode === 'login' ? (
              <>
                Belum punya akun internal?{' '}
                <button
                  type="button"
                  onClick={() => switchMode('register')}
                  className="font-semibold text-[#8B4513] hover:underline cursor-pointer"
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
                  className="font-semibold text-[#8B4513] hover:underline cursor-pointer"
                >
                  Kembali ke halaman masuk
                </button>
              </>
            )}
          </div>

          {mode === 'login' && (
            <div className="mt-4 p-3 rounded-lg bg-[#F8F6F0] border border-[#2D5016]/10 text-xs text-[#5E6659]">
              <span className="font-semibold text-[#2D5016]">Akun demo:</span>{' '}
              <code>rina@rycospices.com</code> / <code>ryco2026</code>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
