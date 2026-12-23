const TONES = {
  brand: '#16a34a',
  green: '#16a34a',
  blue: '#3b82f6',
  amber: '#f59e0b',
  red: '#ef4444',
  violet: '#8b5cf6',
  gray: '#71717a',
};

/**
 * Refined progress indicator. Handles 0%, 100% and missing values.
 * Pass `tone` (semantic colour) or an explicit `color`.
 *
 * The fill uses a very subtle horizontal gradient derived from the semantic
 * colour, a light inset highlight and a soft drop shadow. The track is an
 * inset neutral surface. Width changes animate over 700ms; the mount-in
 * animation and the transition are both disabled for reduced-motion users.
 */
const ProgressBar = ({ value, tone = 'brand', color, height = 'h-2', showLabel = false, label, className = '' }) => {
  const pct = value === null || value === undefined || Number.isNaN(Number(value))
    ? 0
    : Math.max(0, Math.min(100, Number(value)));
  const fill = color || TONES[tone] || TONES.brand;

  return (
    <div className={className}>
      <div
        className={`progress-track w-full ${height} rounded-full overflow-hidden`}
        role="progressbar"
        aria-valuenow={Math.round(pct)}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label={label}
      >
        <div
          className="progress-fill h-full rounded-full"
          style={{ width: `${pct}%`, backgroundColor: fill, '--progress-color': fill }}
        />
      </div>
      {showLabel && (
        <span className="mt-1 block text-xs font-semibold tabular-nums text-[var(--text-secondary)]">
          {Math.round(pct)}%
        </span>
      )}
    </div>
  );
};

export default ProgressBar;
