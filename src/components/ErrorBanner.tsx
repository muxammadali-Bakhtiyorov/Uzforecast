import { AlertCircle, RotateCw } from 'lucide-react';

interface ErrorBannerProps {
  title: string;
  message: string;
  retryLabel: string;
  onRetry: () => void;
}

export function ErrorBanner({ title, message, retryLabel, onRetry }: ErrorBannerProps) {
  return (
    <div
      role="alert"
      className="rounded-xl border border-rose-200 dark:border-rose-900/70 bg-rose-50 dark:bg-rose-950/40 px-4 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
    >
      <div className="flex items-start gap-3 min-w-0">
        <AlertCircle className="w-5 h-5 text-rose-600 dark:text-rose-400 shrink-0 mt-0.5" />
        <div className="min-w-0">
          <div className="text-sm font-semibold text-rose-900 dark:text-rose-200">{title}</div>
          <div className="text-xs text-rose-700 dark:text-rose-300 mt-0.5 break-words">{message}</div>
        </div>
      </div>
      <button
        type="button"
        onClick={onRetry}
        className="inline-flex items-center justify-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-rose-600 hover:bg-rose-700 text-white text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500"
      >
        <RotateCw className="w-3.5 h-3.5" />
        {retryLabel}
      </button>
    </div>
  );
}
