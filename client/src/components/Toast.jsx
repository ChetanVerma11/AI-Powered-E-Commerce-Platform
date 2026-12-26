import React from 'react';
import { CheckCircle2, AlertCircle, Info, X } from 'lucide-react';
import { useStore } from '../context/StoreContext';

export const ToastContainer = () => {
  const { toasts, dismissToast } = useStore();
  if (!toasts.length) return null;

  return (
    <div className="fixed bottom-5 right-5 z-[80] flex max-w-sm flex-col gap-2">
      {toasts.map((t) => {
        const Icon =
          t.type === 'error' ? AlertCircle : t.type === 'info' ? Info : CheckCircle2;
        const tone =
          t.type === 'error'
            ? 'border-[#FECDCA] bg-white text-danger'
            : t.type === 'info'
            ? 'border-line-strong bg-white text-ink'
            : 'border-accent-border bg-white text-accent';

        return (
          <div
            key={t.id}
            className={`flex items-start gap-2.5 rounded-xl border px-4 py-3 text-sm shadow-pop ${tone}`}
          >
            <Icon size={17} className="mt-0.5 shrink-0" />
            <span className="flex-1 text-ink">{t.message}</span>
            <button
              onClick={() => dismissToast(t.id)}
              className="text-ink-subtle transition-colors hover:text-ink"
              aria-label="Dismiss notification"
            >
              <X size={15} />
            </button>
          </div>
        );
      })}
    </div>
  );
};

export default ToastContainer;
