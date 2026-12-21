import React from 'react';

const FormActions = ({ onCancel, onSubmit, submitLabel = 'Save', saving = false }) => (
  <div className="flex justify-end gap-3 pt-2">
    <button type="button" onClick={onCancel} className="px-5 py-2.5 rounded-xl border-2 border-[var(--card-border)] font-semibold text-[var(--text-secondary)] hover:bg-[var(--background)] transition-colors">
      Cancel
    </button>
    <button type="button" onClick={onSubmit} disabled={saving} className="px-5 py-2.5 rounded-xl font-semibold text-white bg-gradient-to-r from-[var(--color-brand-600)] to-[var(--color-brand-700)] hover:shadow-lg transition-colors disabled:opacity-50 inline-flex items-center gap-2">
      {saving && <span className="w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin" />}
      {submitLabel}
    </button>
  </div>
);

export default FormActions;
