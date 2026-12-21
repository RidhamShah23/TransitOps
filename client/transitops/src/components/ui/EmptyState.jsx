import React from 'react';

const EmptyState = ({ icon, title, hint, action }) => {
  return (
    <div className="flex flex-col items-center justify-center py-16 px-6 text-center">
      {icon && (
        <div className="w-14 h-14 rounded-2xl bg-[var(--color-brand-50)] flex items-center justify-center mb-4 text-[var(--color-brand-600)]">
          {icon}
        </div>
      )}
      <h3 className="text-lg font-semibold text-[var(--text-primary)] mb-1">{title}</h3>
      {hint && <p className="text-sm text-[var(--text-secondary)] max-w-sm">{hint}</p>}
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
};

export default EmptyState;
