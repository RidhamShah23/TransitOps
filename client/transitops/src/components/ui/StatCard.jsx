import React from 'react';
import ProgressBar from './ProgressBar';

const TONES = {
  brand: { iconBg: 'bg-[var(--color-brand-50)]', iconColor: 'text-[var(--color-brand-600)]' },
  info: { iconBg: 'bg-[var(--status-info-soft)]', iconColor: 'text-[var(--status-info)]' },
  warning: { iconBg: 'bg-[var(--status-warning-soft)]', iconColor: 'text-[var(--status-warning)]' },
  danger: { iconBg: 'bg-[var(--status-danger-soft)]', iconColor: 'text-[var(--status-danger)]' },
  neutral: { iconBg: 'bg-[var(--status-neutral-soft)]', iconColor: 'text-[var(--status-neutral)]' },
};

const StatCard = ({ label, value, icon: Icon, tone = 'brand', hint, subtext, trend, progress, onClick, index = 0 }) => {
  const toneStyles = TONES[tone] || TONES.brand;
  const isButton = typeof onClick === 'function';
  return (
    <div
      className={`rounded-2xl border border-[var(--card-border)] bg-white p-5 shadow-sm transition-all duration-300 hover:shadow-md animate-fade-in ${isButton ? 'cursor-pointer text-left hover:border-[var(--color-brand-500)]/40' : ''}`}
      style={{ animationDelay: `${(index ?? 0) * 50}ms` }}
      onClick={isButton ? onClick : undefined}
      role={isButton ? 'button' : undefined}
      tabIndex={isButton ? 0 : undefined}
      onKeyDown={isButton ? (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onClick(); } } : undefined}
    >
      <div className="flex items-center justify-between mb-3">
        <p className="kpi-label">{label}</p>
        {Icon && (
          <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${toneStyles.iconBg}`}>
            <Icon className={`w-5 h-5 ${toneStyles.iconColor}`} strokeWidth={1.75} />
          </div>
        )}
      </div>
      <p className="text-2xl font-extrabold tracking-tight text-[var(--text-primary)] tabular-nums">{value}</p>
      {(hint || trend || progress !== undefined) && (
        <div className="mt-3 space-y-2">
          {trend && (
            <p className="text-xs text-[var(--text-secondary)]">
              <span className={trend.direction === 'up' ? 'text-[var(--status-success)]' : 'text-[var(--status-danger)]'}>
                {trend.direction === 'up' ? '▲' : '▼'} {trend.value}
              </span>
              {' '}{trend.label || 'vs last'}
            </p>
          )}
          {progress !== undefined && progress !== null && (
            <ProgressBar value={progress} tone={tone} />
          )}
          {hint && <p className="text-xs text-[var(--text-tertiary)]">{hint}</p>}
        </div>
      )}
    </div>
  );
};

export default StatCard;
