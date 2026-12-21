import React from 'react';
import { ChevronDown } from 'lucide-react';

const FilterSelect = ({ label, value, onChange, options }) => (
  <div>
    <label className="block text-xs font-semibold uppercase tracking-wider text-[var(--text-tertiary)] mb-1.5">{label}</label>
    <div className="relative">
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full appearance-none rounded-xl border-2 bg-white px-4 py-2.5 text-sm text-[var(--text-primary)] outline-none transition-all duration-200 border-[var(--card-border)] focus:border-[var(--accent)] focus:ring-4 focus:ring-[var(--accent-soft)]"
      >
        {options.map((opt) => (
          <option key={opt.value} value={opt.value}>{opt.label}</option>
        ))}
      </select>
      <ChevronDown className="w-4 h-4 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none text-[var(--text-tertiary)]" />
    </div>
  </div>
);

export default FilterSelect;
