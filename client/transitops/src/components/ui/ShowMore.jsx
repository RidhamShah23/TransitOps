import { ChevronDown } from 'lucide-react';

/** Footer control for useVisibleCount: "Show N more" until the dataset ends. */
export const ShowMoreButton = ({ hasMore, remaining, shown, total, onShowMore, noun = 'records' }) => {
  if (!total) return null;
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 px-6 py-3 border-t border-[var(--card-border)] bg-[var(--background)]/30">
      <p className="text-sm text-[var(--text-tertiary)] tabular-nums">
        Showing {shown} of {total} {noun}
      </p>
      {hasMore ? (
        <button
          type="button"
          onClick={onShowMore}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-semibold text-[var(--color-brand-700)] bg-[var(--color-brand-50)] border border-[var(--color-brand-100)] hover:bg-[var(--color-brand-100)] transition-colors focus-visible:outline-2 focus-visible:outline-[var(--accent)]"
        >
          <ChevronDown className="w-4 h-4" />
          Show {Math.min(10, remaining)} more
        </button>
      ) : (
        <p className="text-xs font-medium text-[var(--text-tertiary)]">All {noun} loaded</p>
      )}
    </div>
  );
};

export default ShowMoreButton;
