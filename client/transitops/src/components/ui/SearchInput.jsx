import React from 'react';
import { Search } from 'lucide-react';

const SearchInput = ({ value, onChange, placeholder = 'Search…' }) => (
  <div className="relative">
    <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[var(--text-tertiary)]" />
    <input
      type="text"
      value={value}
      onChange={(e) => onChange(e.target.value)}
      placeholder={placeholder}
      className="w-full rounded-xl border-2 bg-white pl-10 pr-4 py-2.5 text-sm text-[var(--text-primary)] outline-none transition-all duration-200 border-[var(--card-border)] focus:border-[var(--accent)] focus:ring-4 focus:ring-[var(--accent-soft)]"
    />
  </div>
);

export default SearchInput;
