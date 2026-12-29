import { LockKeyhole, ShieldAlert } from 'lucide-react';
import { BrandMark } from './BrandMark';
import { ThemeToggle } from './ThemeToggle';

interface DeviceLockedScreenProps {
  token: string;
}

export function DeviceLockedScreen({ token }: DeviceLockedScreenProps) {
  return (
    <div className="min-h-[100dvh] flex flex-col items-center justify-center px-5 py-10 relative">
      <div className="fixed top-4 right-4 z-20">
        <ThemeToggle compact />
      </div>

      <div className="w-full max-w-md rounded-2xl bg-white dark:bg-[#151f33] border border-red-300 dark:border-red-500/30 p-7 sm:p-8 text-center animate-fade-up shadow-sm dark:shadow-none">
        <div className="flex items-center justify-center gap-2.5 mb-6">
          <BrandMark className="w-6 h-6" />
          <span className="text-sm font-semibold text-slate-800 dark:text-slate-200 tracking-tight">
            Кибер-Чек-Ап
          </span>
        </div>

        <div className="w-14 h-14 mx-auto rounded-2xl bg-red-500/10 dark:bg-red-500/15 border border-red-300 dark:border-red-500/30 flex items-center justify-center mb-5">
          <LockKeyhole className="w-7 h-7 text-red-600 dark:text-red-400" strokeWidth={1.75} />
        </div>

        <h1 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-slate-100 leading-snug mb-3 text-balance">
          Доступ с этого устройства заблокирован
        </h1>

        <p className="text-sm sm:text-[15px] text-slate-600 dark:text-slate-300 leading-relaxed mb-6">
          Этот бейдж уже активирован на другом устройстве. Для переноса сессии на новое
          устройство обратитесь на стойку регистрации.
        </p>

        <div className="border-t border-slate-200 dark:border-slate-700/70 pt-4 flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 gap-3">
          <span className="flex items-center gap-1.5">
            <ShieldAlert className="w-3.5 h-3.5 text-red-600 dark:text-red-400 shrink-0" />
            <span>Токен бейджа</span>
          </span>
          <span className="font-mono text-slate-900 dark:text-slate-200 truncate">{token}</span>
        </div>

        <div className="mt-6">
          <a
            href="#admin"
            className="inline-flex items-center justify-center text-xs text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200 transition-colors underline underline-offset-4 min-h-[44px]"
          >
            Сбросить привязку в панели ведущего
          </a>
        </div>
      </div>
    </div>
  );
}
