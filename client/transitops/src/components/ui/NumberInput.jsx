import React from 'react';

const NumberInput = React.forwardRef(({ className = '', ...props }, ref) => (
  <input ref={ref} type="number" className={`w-full rounded-xl border-2 bg-white px-4 py-2.5 text-sm text-[var(--text-primary)] outline-none transition-all duration-200 border-[var(--card-border)] focus:border-[var(--accent)] focus:ring-4 focus:ring-[var(--accent-soft)] ${className}`} {...props} />
));

export default NumberInput;
