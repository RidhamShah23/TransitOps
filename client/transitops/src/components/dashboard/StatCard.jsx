import ProgressBar from '../ui/ProgressBar';

const TONES = {
  brand: { badge: 'bg-[var(--color-brand-50)] text-[var(--color-brand-700)]', bar: 'brand', accent: 'text-[var(--color-brand-700)]' },
  green: { badge: 'bg-emerald-50 text-emerald-700', bar: 'green', accent: 'text-emerald-700' },
  blue: { badge: 'bg-blue-50 text-blue-700', bar: 'blue', accent: 'text-blue-700' },
  amber: { badge: 'bg-amber-50 text-amber-700', bar: 'amber', accent: 'text-amber-700' },
  red: { badge: 'bg-red-50 text-red-700', bar: 'red', accent: 'text-red-700' },
  violet: { badge: 'bg-violet-50 text-violet-700', bar: 'violet', accent: 'text-violet-700' },
  gray: { badge: 'bg-[var(--color-surface-100)] text-[var(--text-secondary)]', bar: 'gray', accent: 'text-[var(--text-secondary)]' },
};

/**
 * Metric card. `sub` carries the supporting explanation (denominator,
 * context) and `progress` (0-100) renders a meaningful indicator bar.
 * `tone` tints the icon badge; legacy `color` prop is accepted and ignored.
 */
const StatCard = ({ label, value, icon: Icon, sub, tone = 'brand', progress, progressLabel }) => {
  const t = TONES[tone] || TONES.brand;
  return (
    <div className="kpi-card group">
      <div className="flex items-start justify-between gap-3 mb-3">
        <p className="kpi-label pt-1.5">{label}</p>
        {Icon && (
          <div className={`p-2 rounded-xl shrink-0 ${t.badge}`}>
            <Icon className="w-5 h-5" strokeWidth={1.9} />
          </div>
        )}
      </div>
      <p className="kpi-value tabular-nums">{value}</p>
      {sub && <p className="text-xs text-[var(--text-tertiary)] mt-1 leading-snug">{sub}</p>}
      {progress !== undefined && progress !== null && (
        <div className="mt-3">
          <ProgressBar value={progress} tone={t.bar} label={progressLabel || label} />
        </div>
      )}
    </div>
  );
};

export default StatCard;
