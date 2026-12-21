import React from 'react';
import { AlertCircle } from 'lucide-react';

const Field = ({ label, required, hint, error, children, htmlFor }) => {
  return (
    <div className="space-y-1.5">
      {label && (
        <label htmlFor={htmlFor} className="block text-sm font-semibold text-[var(--text-primary)]">
          {label} {required && <span className="text-[var(--status-danger)]">*</span>}
        </label>
      )}
      {children}
      {error ? (
        <p className="text-xs text-[var(--status-danger)] flex items-center gap-1">
          <AlertCircle className="w-3.5 h-3.5 shrink-0" /> {error}
        </p>
      ) : hint ? (
        <p className="text-xs text-[var(--text-tertiary)]">{hint}</p>
      ) : null}
    </div>
  );
};

export default Field;
