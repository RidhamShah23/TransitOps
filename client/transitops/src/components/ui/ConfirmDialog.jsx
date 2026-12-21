import React, { useEffect } from 'react';
import { createPortal } from 'react-dom';
import { AlertTriangle } from 'lucide-react';

const ConfirmDialog = ({ open, onClose, onConfirm, title, message, confirmLabel = 'Confirm', danger = true }) => {
  useEffect(() => {
    if (!open) return;
    const onKey = (e) => { if (e.key === 'Escape') onClose(); };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  return createPortal(
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 animate-fade-in" onClick={onClose}>
      <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" />
      <div
        role="alertdialog"
        aria-modal="true"
        aria-label={title}
        className="relative bg-white rounded-2xl shadow-2xl w-full max-w-sm p-6"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="w-12 h-12 rounded-2xl flex items-center justify-center mb-4" style={{ backgroundColor: danger ? 'var(--status-danger-soft)' : 'var(--status-success-soft)' }}>
          <AlertTriangle className="w-6 h-6" style={{ color: danger ? 'var(--status-danger)' : 'var(--status-success)' }} />
        </div>
        <h2 className="text-lg font-bold text-[var(--text-primary)] mb-1">{title}</h2>
        <p className="text-sm text-[var(--text-secondary)]">{message}</p>
        <div className="flex justify-end gap-3 mt-6">
          <button onClick={onClose} className="px-5 py-2.5 rounded-xl border-2 border-[var(--card-border)] font-semibold text-[var(--text-secondary)] hover:bg-[var(--background)] transition-colors">
            Cancel
          </button>
          <button onClick={onConfirm} className="px-5 py-2.5 rounded-xl font-semibold text-white bg-gradient-to-r from-[var(--color-brand-600)] to-[var(--color-brand-700)] hover:shadow-lg transition-colors">
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
};

export default ConfirmDialog;
