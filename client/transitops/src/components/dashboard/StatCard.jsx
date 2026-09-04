import React from 'react';

const StatCard = ({ label, value, color, icon: Icon }) => {
  return (
    <div className="bg-white rounded-2xl p-5 border border-[var(--card-border)] shadow-sm hover:shadow-md transition-all duration-300 flex flex-col justify-between min-h-[110px]">
      <div className="flex items-center justify-between mb-3">
        <p className="text-xs font-bold text-[var(--text-muted)] uppercase tracking-widest">{label}</p>
        {Icon && (
          <div className="p-2 rounded-xl bg-[var(--background)]">
            <Icon className="w-5 h-5" style={{ color }} />
          </div>
        )}
      </div>
      <div className="flex flex-col">
        <p className="text-2xl font-extrabold text-[var(--text-main)] tracking-tight">{value}</p>
      </div>
    </div>
  );
};

export default StatCard;