import { AlertCircle, CheckCircle2, X } from 'lucide-react';

export interface ToastItem {
  id: number;
  tone: 'success' | 'error';
  title: string;
  message: string;
}

interface ToastStackProps {
  items: ToastItem[];
  onDismiss: (id: number) => void;
}

export function ToastStack({ items, onDismiss }: ToastStackProps) {
  if (items.length === 0) return null;

  return (
    <div
      aria-live="polite"
      className="fixed top-20 right-4 sm:right-6 z-50 flex flex-col gap-2.5 w-[calc(100vw-2rem)] max-w-[380px] pointer-events-none"
    >
      {items.map((item) => {
        const isSuccess = item.tone === 'success';
        return (
          <div
            key={item.id}
            role={isSuccess ? 'status' : 'alert'}
            className={`pointer-events-auto relative overflow-hidden bg-white rounded-xl border toast-elevated animate-toast ${
              isSuccess
                ? 'border-[#2D5016]/20 border-l-[3.5px] border-l-[#2D5016]'
                : 'border-[#B43C24]/25 border-l-[3.5px] border-l-[#B43C24]'
            }`}
          >
            <div className="p-3.5 flex items-start gap-3">
              <div
                className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 mt-0.5 ${
                  isSuccess
                    ? 'bg-[#EBF3E6] text-[#2D5016]'
                    : 'bg-[#FCECE9] text-[#A63A24]'
                }`}
              >
                {isSuccess ? (
                  <CheckCircle2 className="w-4 h-4" />
                ) : (
                  <AlertCircle className="w-4 h-4" />
                )}
              </div>

              <div className="min-w-0 flex-1">
                <div
                  className={`text-[13.5px] font-bold leading-snug ${
                    isSuccess ? 'text-[#1F380F]' : 'text-[#872816]'
                  }`}
                >
                  {item.title}
                </div>
                <p className="text-[13px] leading-[1.45] text-[#4B5447] mt-0.5">
                  {item.message}
                </p>
              </div>

              <button
                type="button"
                onClick={() => onDismiss(item.id)}
                aria-label="Tutup notifikasi"
                className="p-1 rounded-md text-[#5F685B] hover:text-[#1F241E] hover:bg-[#F5F1E8] transition-colors cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="h-[2.5px] w-full bg-[#EFECE4]">
              <div
                className={`h-full w-full animate-progress ${
                  isSuccess ? 'bg-[#2D5016]' : 'bg-[#B43C24]'
                }`}
              />
            </div>
          </div>
        );
      })}
    </div>
  );
}
