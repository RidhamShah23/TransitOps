import React, { useEffect, useRef, useState } from 'react';

const TONE_GRADIENTS = {
  brand: ['#16a34a', '#15803d'],
  info: ['#3b82f6', '#1d4ed8'],
  warning: ['#f59e0b', '#d97706'],
  danger: ['#ef4444', '#dc2626'],
  neutral: ['#71717a', '#52525b'],
};

const getThresholdClass = (value) => {
  if (value >= 70) return 'bg-gradient-to-r from-[#22c55e] to-[#16a34a]';
  if (value >= 40) return 'bg-gradient-to-r from-[#f59e0b] to-[#d97706]';
  return 'bg-gradient-to-r from-[#ef4444] to-[#dc2626]';
};

const ProgressBar = ({ value = 0, tone, height = 'md', showValue = false, label = null, threshold = true }) => {
  const [animated, setAnimated] = useState(false);
  const rafRef = useRef(null);

  useEffect(() => {
    const raf = requestAnimationFrame(() => setAnimated(true));
    return () => cancelAnimationFrame(raf);
  }, []);

  const clamped = Math.max(0, Math.min(100, Number(value) || 0));
  const style = {
    width: animated ? `${clamped}%` : '0%',
    transition: 'width 700ms ease-out',
  };

  const gradientClass = tone && TONE_GRADIENTS[tone]
    ? `bg-gradient-to-r from-[${TONE_GRADIENTS[tone][0]}] to-[${TONE_GRADIENTS[tone][1]}]`
    : threshold
      ? getThresholdClass(clamped)
      : 'bg-gradient-to-r from-[var(--color-surface-300)] to-[var(--color-surface-200)]';

  const heights = { sm: 'h-1.5', md: 'h-2', lg: 'h-3' };
  const track = heights[height] || heights.md;

  return (
    <div className="w-full">
      {(label || showValue) && (
        <div className="flex items-center justify-between mb-1">
          {label && <span className="text-xs text-[var(--text-secondary)]">{label}</span>}
          {showValue && (
            <span className="text-xs font-semibold text-[var(--text-primary)] tabular-nums">{clamped}%</span>
          )}
        </div>
      )}
      <div className={`w-full ${track} rounded-full overflow-hidden`} style={{ background: 'var(--color-surface-200)' }}>
        <div
          className={`h-full rounded-full transition-[width] duration-700 ease-out ${gradientClass}`}
          style={style}
          role="progressbar"
          aria-valuenow={clamped}
          aria-valuemin={0}
          aria-valuemax={100}
        />
      </div>
    </div>
  );
};

export default ProgressBar;
