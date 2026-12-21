import React, { forwardRef } from 'react';
import { ChevronDown } from 'lucide-react';

const Select = forwardRef(({ className = '', children, ...props }, ref) => (
  <div className="relative">
    <select ref={ref} className={`w-full appearance-none rounded-xl border-2 bg-white px-4 py-2.5 text-sm text-[var(--text-primary)] outline-none transition-all duration-200 border-[var(--card-border)] focus:border-[var(--accent)] focus:ring-4 focus:ring-[var(--accent-soft)] ${className}`} {...props}>
      {children}
    </select>
    <ChevronDown className="w-4 h-4 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none text-[var(--text-tertiary)]" />
  </div>
));

export default Select;
