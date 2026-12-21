import React from 'react';

const FilterBar = ({ activeFilters = [], onClear }) => {
  if (activeFilters.length === 0) return null;
  return (
    <div className="flex flex-wrap items-center gap-2">
      {activeFilters.map((f) => (
        <span
          key={f.label}
          className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium bg-[var(--color-brand-50)] text-[var(--color-brand-700)]"
        >
          {f.label}
          <button onClick={f.onRemove} aria-label={`Remove ${f.label}`} className="hover:text-[var(--color-brand-900)]">×</button>
        </span>
      ))}
      <button onClick={onClear} className="text-xs font-semibold text-[var(--text-secondary)] hover:text-[var(--text-primary)] underline">
        Clear all
      </button>
    </div>
  );
};

export default FilterBar;
