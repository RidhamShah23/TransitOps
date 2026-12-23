import { useEffect, useRef } from 'react';
import { X } from 'lucide-react';
import { useEscapeClose } from './useEscapeClose';

/**
 * Shared centred modal shell: backdrop click + Escape to close,
 * initial focus on the dialog, dialog ARIA semantics.
 * Body scroll is locked while open.
 */
const Modal = ({ onClose, title, subtitle, icon: Icon, children, footer, maxWidth = 'max-w-xl', labelledBy }) => {
  const dialogRef = useRef(null);
  useEscapeClose(onClose);

  useEffect(() => {
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    dialogRef.current?.querySelector('button,input,select,textarea,[tabindex]')?.focus();
    return () => {
      document.body.style.overflow = prev;
    };
  }, []);

  const headingId = labelledBy || 'modal-title';

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4">
      <div className="absolute inset-0 bg-black/45 backdrop-blur-sm animate-fade-in" onClick={onClose} aria-hidden="true" />

      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={headingId}
        className={`relative w-full ${maxWidth} bg-white rounded-t-3xl sm:rounded-3xl shadow-2xl animate-slide-up max-h-[92vh] flex flex-col overflow-hidden`}
      >
        {(title || Icon) && (
          <div className="flex items-start justify-between gap-4 px-6 py-5 border-b border-[var(--card-border)] shrink-0">
            <div className="flex items-center gap-3 min-w-0">
              {Icon && (
                <div className="w-10 h-10 rounded-xl bg-[var(--color-brand-50)] flex items-center justify-center shrink-0">
                  <Icon className="w-5 h-5 text-[var(--color-brand-700)]" />
                </div>
              )}
              <div className="min-w-0">
                <h2 id={headingId} className="text-lg font-bold text-[var(--text-primary)] tracking-tight truncate">
                  {title}
                </h2>
                {subtitle && <p className="text-sm text-[var(--text-secondary)] mt-0.5">{subtitle}</p>}
              </div>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close dialog"
              className="p-2 rounded-xl hover:bg-[var(--background)] transition-colors text-[var(--text-tertiary)] hover:text-[var(--text-primary)] focus-visible:outline-2 focus-visible:outline-[var(--accent)] shrink-0"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        )}

        <div className="overflow-y-auto">{children}</div>

        {footer && <div className="px-6 py-4 border-t border-[var(--card-border)] shrink-0 bg-white">{footer}</div>}
      </div>
    </div>
  );
};

export default Modal;
