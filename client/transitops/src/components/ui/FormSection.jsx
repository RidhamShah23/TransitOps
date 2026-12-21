import React from 'react';
import { ChevronRight } from 'lucide-react';

const FormSection = ({ title, icon: Icon, children, action }) => (
  <div className="rounded-2xl border border-[var(--card-border)] bg-white p-5">
    <div className="flex items-center justify-between mb-4">
      <h3 className="text-sm font-bold uppercase tracking-wider text-[var(--text-secondary)] flex items-center gap-2">
        {Icon && <Icon className="w-4 h-4" />}
        {title}
      </h3>
      {action}
    </div>
    <div className="space-y-4">{children}</div>
  </div>
);

export default FormSection;
