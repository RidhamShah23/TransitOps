import React from 'react';

const Tabs = ({ tabs, active, onChange }) => (
  <div className="inline-flex items-center gap-1 p-1 rounded-xl bg-[var(--color-surface-100)]">
    {tabs.map((tab) => (
      <button
        key={tab.key}
        onClick={() => onChange(tab.key)}
        className={`px-4 py-2 rounded-lg text-sm font-semibold transition-colors ${
          active === tab.key
            ? 'bg-white text-[var(--text-primary)] shadow-sm'
            : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
        }`}
      >
        {tab.label}
        {typeof tab.count === 'number' && (
          <span className={`ml-1.5 px-1.5 py-0.5 rounded-full text-xs ${active === tab.key ? 'bg-[var(--color-brand-50)] text-[var(--color-brand-600)]' : 'bg-[var(--color-surface-200)] text-[var(--text-tertiary)]'}`}>
            {tab.count}
          </span>
        )}
      </button>
    ))}
  </div>
);

export default Tabs;
