import { useEffect, useRef } from 'react';
import { X } from 'lucide-react';
import { useEscapeClose } from './useEscapeClose';

/**
 * Right-side detail drawer for table-row record views.
 * Closes on Escape and backdrop click; locks body scroll; initial focus.
 */
const DetailDrawer = ({ open, onClose, title, subtitle, badge, children, footer }) => {
  const panelRef = useRef(null);
  useEscapeClose(onClose, open);

  useEffect(() => {
    if (!open) return undefined;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    panelRef.current?.querySelector('button')?.focus();
    return () => {
      document.body.style.overflow = prev;
    };
  }, [open]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50" role="dialog" aria-modal="true" aria-label={title}>
      <div className="absolute inset-0 bg-black/45 backdrop-blur-sm animate-fade-in" onClick={onClose} aria-hidden="true" />
      <aside
        ref={panelRef}
        className="absolute right-0 top-0 h-full w-full sm:max-w-md bg-white shadow-2xl animate-drawer-in flex flex-col"
      >
        <div className="flex items-start justify-between gap-3 px-6 py-5 border-b border-[var(--card-border)] shrink-0">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-lg font-bold text-[var(--text-primary)] tracking-tight truncate">{title}</h2>
              {badge}
            </div>
            {subtitle && <p className="text-sm text-[var(--text-secondary)] mt-0.5 truncate">{subtitle}</p>}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close details"
            className="p-2 rounded-xl hover:bg-[var(--background)] transition-colors text-[var(--text-tertiary)] hover:text-[var(--text-primary)] focus-visible:outline-2 focus-visible:outline-[var(--accent)] shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-5 space-y-6">{children}</div>

        {footer && <div className="px-6 py-4 border-t border-[var(--card-border)] shrink-0 bg-white">{footer}</div>}
      </aside>
    </div>
  );
};

/** Grouped section inside a drawer. */
export const DrawerSection = ({ title, icon: Icon, children }) => (
  <section>
    <h3 className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-[var(--text-tertiary)] mb-3">
      {Icon && <Icon className="w-4 h-4 text-[var(--color-brand-600)]" />}
      {title}
    </h3>
    {children}
  </section>
);

/** Label/value row used inside drawer sections. */
export const DetailRow = ({ label, value, tone }) => (
  <div className="flex items-center justify-between gap-4 py-2.5 border-b border-[var(--card-border)]/60 last:border-0">
    <span className="text-sm text-[var(--text-secondary)]">{label}</span>
    <span
      className={`text-sm font-semibold text-right tabular-nums ${
        tone === 'danger' ? 'text-[var(--status-danger)]' : tone === 'success' ? 'text-[var(--status-success)]' : 'text-[var(--text-primary)]'
      }`}
    >
      {value ?? '—'}
    </span>
  </div>
);

export default DetailDrawer;
