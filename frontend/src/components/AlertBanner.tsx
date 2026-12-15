import {
  AlertCircle,
  CheckCircle2,
  Clock,
  Info,
  ShieldAlert,
  X,
} from 'lucide-react';

export type AlertTone = 'error' | 'warning' | 'success' | 'info';

interface AlertBannerProps {
  tone: AlertTone;
  title: string;
  message: string;
  codeBadge?: string;
  cooldownSeconds?: number;
  cooldownTotal?: number;
  onDismiss?: () => void;
}

const TONE_STYLES: Record<
  AlertTone,
  {
    container: string;
    iconWrap: string;
    title: string;
    body: string;
    badge: string;
    barBg: string;
    barFill: string;
  }
> = {
  error: {
    container:
      'bg-[#FDF3F1] border border-[#D98E80]/55 border-l-[3.5px] border-l-[#B43C24]',
    iconWrap: 'bg-[#F9E1DC] text-[#A63A24]',
    title: 'text-[#872816]',
    body: 'text-[#6D2E22]',
    badge: 'bg-[#F9E1DC] text-[#872816] border border-[#D98E80]/60',
    barBg: 'bg-[#F2D2CB]',
    barFill: 'bg-[#B43C24]',
  },
  warning: {
    container:
      'bg-[#FDF8EB] border border-[#DEC07D]/65 border-l-[3.5px] border-l-[#B57C16]',
    iconWrap: 'bg-[#F7E8C3] text-[#8F6210]',
    title: 'text-[#734C09]',
    body: 'text-[#6B4F19]',
    badge: 'bg-[#F7E8C3] text-[#734C09] border border-[#DEC07D]/70',
    barBg: 'bg-[#EED9A7]',
    barFill: 'bg-[#B57C16]',
  },
  success: {
    container:
      'bg-[#F1F7ED] border border-[#8FB07C]/55 border-l-[3.5px] border-l-[#2D5016]',
    iconWrap: 'bg-[#DFECD6] text-[#2D5016]',
    title: 'text-[#1F380F]',
    body: 'text-[#314E1E]',
    badge: 'bg-[#DFECD6] text-[#1F380F] border border-[#8FB07C]/60',
    barBg: 'bg-[#CBE0BD]',
    barFill: 'bg-[#2D5016]',
  },
  info: {
    container:
      'bg-[#F2F5F2] border border-[#A9B9AE]/60 border-l-[3.5px] border-l-[#395144]',
    iconWrap: 'bg-[#E1E9E3] text-[#395144]',
    title: 'text-[#25372D]',
    body: 'text-[#3B4E44]',
    badge: 'bg-[#E1E9E3] text-[#25372D] border border-[#A9B9AE]/60',
    barBg: 'bg-[#CFDAD2]',
    barFill: 'bg-[#395144]',
  },
};

export function AlertBanner({
  tone,
  title,
  message,
  codeBadge,
  cooldownSeconds,
  cooldownTotal = 60,
  onDismiss,
}: AlertBannerProps) {
  const s = TONE_STYLES[tone];

  const Icon =
    tone === 'error'
      ? codeBadge === 'HTTP 429'
        ? ShieldAlert
        : AlertCircle
      : tone === 'warning'
        ? AlertCircle
        : tone === 'success'
          ? CheckCircle2
          : Info;

  const progressPct =
    cooldownSeconds && cooldownSeconds > 0
      ? Math.max(0, Math.min(100, (cooldownSeconds / cooldownTotal) * 100))
      : 0;

  return (
    <div
      role="alert"
      aria-live="assertive"
      className={`rounded-xl p-3.5 sm:p-4 animate-toast ${s.container}`}
    >
      <div className="flex items-start gap-3">
        <div
          className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 mt-0.5 ${s.iconWrap}`}
        >
          <Icon className="w-4 h-4" />
        </div>

        <div className="min-w-0 flex-1">
          <div className="flex items-center justify-between gap-2">
            <h3 className={`text-[13.5px] font-bold leading-snug ${s.title}`}>
              {title}
            </h3>
            <div className="flex items-center gap-1.5 shrink-0">
              {codeBadge && (
                <span
                  className={`font-code text-[11px] font-semibold px-2 py-0.5 rounded-md ${s.badge}`}
                >
                  {codeBadge}
                </span>
              )}
              {onDismiss && (
                <button
                  type="button"
                  onClick={onDismiss}
                  aria-label="Tutup notifikasi"
                  className="p-0.5 rounded-md opacity-65 hover:opacity-100 transition-opacity cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </div>

          <p className={`text-[13px] leading-[1.55] mt-1 ${s.body}`}>
            {message}
          </p>

          {cooldownSeconds !== undefined && cooldownSeconds > 0 && (
            <div className="mt-2.5">
              <div
                className={`flex items-center justify-between text-[12px] font-semibold tabular-nums ${s.title}`}
              >
                <span className="inline-flex items-center gap-1.5">
                  <Clock className="w-3.5 h-3.5" />
                  Batas pemulihan otomatis
                </span>
                <span>{cooldownSeconds} detik lagi</span>
              </div>
              <div
                className={`h-1.5 w-full rounded-full mt-1.5 overflow-hidden ${s.barBg}`}
              >
                <div
                  className={`h-full rounded-full transition-all duration-700 ease-linear ${s.barFill}`}
                  style={{ width: `${progressPct}%` }}
                />
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
