import {AlertCircle, CheckCircle2, Info, X} from 'lucide-react';

export type ToastKind = 'success' | 'error' | 'info';

export interface ToastMessage {
  id: string;
  kind: ToastKind;
  text: string;
}

interface ToastProps {
  toast: ToastMessage | null;
  onDismiss: () => void;
}

export function Toast({toast, onDismiss}: ToastProps) {
  if (!toast) return null;

  const styles: Record<ToastKind, string> = {
    success:
      'bg-white dark:bg-slate-900 border-emerald-200 dark:border-emerald-800/80 text-slate-900 dark:text-slate-100',
    error:
      'bg-white dark:bg-slate-900 border-rose-200 dark:border-rose-800/80 text-slate-900 dark:text-slate-100',
    info: 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-100',
  };

  const icon =
    toast.kind === 'success' ? (
      <CheckCircle2 className="h-4 w-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
    ) : toast.kind === 'error' ? (
      <AlertCircle className="h-4 w-4 text-rose-600 dark:text-rose-400 shrink-0" />
    ) : (
      <Info className="h-4 w-4 text-indigo-600 dark:text-blue-400 shrink-0" />
    );

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-5 right-5 z-50 max-w-sm animate-[fadeIn_160ms_ease-out]"
    >
      <div
        className={`flex items-start gap-3 rounded-xl border px-4 py-3 shadow-lg shadow-slate-900/10 dark:shadow-black/40 ${styles[toast.kind]}`}
      >
        <div className="mt-0.5">{icon}</div>
        <p className="text-sm font-medium leading-snug">{toast.text}</p>
        <button
          type="button"
          onClick={onDismiss}
          aria-label="Dismiss notification"
          className="ml-1 rounded-md p-0.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600 dark:hover:bg-slate-800 dark:hover:text-slate-200 transition-colors shrink-0"
        >
          <X className="h-3.5 w-3.5" />
        </button>
      </div>
    </div>
  );
}
