import { FormEvent, ReactNode, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { Loader2, X } from 'lucide-react';

interface AdminModalProps {
  open: boolean;
  title: string;
  subtitle?: string;
  onClose: () => void;
  onSubmit: (e: FormEvent<HTMLFormElement>) => void;
  submitLabel: string;
  saving?: boolean;
  disabled?: boolean;
  size?: 'md' | 'lg' | 'xl';
  children: ReactNode;
}

const SIZE_CLASSES = {
  md: 'max-w-lg',
  lg: 'max-w-xl',
  xl: 'max-w-2xl',
};

/**
 * Komponen modal form terstandar untuk seluruh halaman CRUD Admin SIDESA.
 * Memiliki header & footer aksi yang tetap (sticky), area isi yang dapat di-scroll rapi
 * tanpa memotong sudut melengkung, serta dukungan tombol Escape & klik luar.
 */
export function AdminModal({
  open,
  title,
  subtitle,
  onClose,
  onSubmit,
  submitLabel,
  saving = false,
  disabled = false,
  size = 'xl',
  children,
}: AdminModalProps) {
  useEffect(() => {
    if (!open) return;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape' && !saving) {
        onClose();
      }
    }
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [open, saving, onClose]);

  if (!open) return null;

  return createPortal(
    <div
      className="fixed inset-0 z-50 !m-0 flex items-end justify-center bg-forest-900/55 p-0 backdrop-blur-[2px] sm:items-center sm:p-5"
      onClick={() => {
        if (!saving) onClose();
      }}
      role="dialog"
      aria-modal="true"
      aria-labelledby="admin-modal-title"
    >
      <form
        onSubmit={onSubmit}
        onClick={(e) => e.stopPropagation()}
        className={`animate-modal-in flex max-h-[92dvh] w-full flex-col overflow-hidden rounded-t-2xl border border-paper-line bg-white shadow-2xl sm:max-h-[88vh] sm:rounded-2xl ${SIZE_CLASSES[size]}`}
      >
        {/* Sticky Header */}
        <div className="flex shrink-0 items-start justify-between gap-3 border-b border-paper-line bg-paper/75 px-4 py-3.5 sm:px-6 sm:py-4">
          <div className="min-w-0">
            <h2
              id="admin-modal-title"
              className="font-serif text-lg font-semibold leading-snug text-ink sm:text-xl"
            >
              {title}
            </h2>
            {subtitle && (
              <p className="mt-0.5 text-xs text-ink-muted">{subtitle}</p>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={saving}
            className="shrink-0 rounded-lg p-1.5 text-ink-subtle transition-colors hover:bg-paper-warm hover:text-ink disabled:opacity-50"
            aria-label="Tutup form"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Scrollable Body */}
        <div className="flex-1 space-y-4 overflow-y-auto px-4 py-4 sm:px-6 sm:py-5">
          {children}
        </div>

        {/* Sticky Footer */}
        <div className="flex shrink-0 flex-col-reverse gap-2 border-t border-paper-line bg-paper/60 px-4 py-3 sm:flex-row sm:items-center sm:justify-end sm:gap-2.5 sm:px-6 sm:py-3.5">
          <button
            type="button"
            onClick={onClose}
            disabled={saving}
            className="w-full rounded-xl border border-paper-line bg-white px-4 py-2.5 text-sm font-semibold text-ink transition-colors hover:bg-paper-warm disabled:opacity-50 sm:w-auto sm:py-2"
          >
            Batal
          </button>
          <button
            type="submit"
            disabled={saving || disabled}
            className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-forest-700 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-forest-800 disabled:opacity-60 sm:w-auto sm:py-2"
          >
            {saving && <Loader2 className="h-4 w-4 animate-spin" />}
            {submitLabel}
          </button>
        </div>
      </form>
    </div>,
    document.body
  );
}
