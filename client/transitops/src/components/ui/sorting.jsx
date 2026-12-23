import { ArrowUp, ArrowDown, ChevronsUpDown } from 'lucide-react';

/** Sortable <th>. Render inside a <tr> in <thead>. Pair with useTableSort. */
export const SortableTh = ({ sortKey, sort, onSort, children, align = 'left', className = '' }) => {
  const active = sort.key === sortKey;
  const Icon = active ? (sort.dir === 'asc' ? ArrowUp : ArrowDown) : ChevronsUpDown;
  const justify = align === 'right' ? 'justify-end' : align === 'center' ? 'justify-center' : 'justify-start';

  return (
    <th className={`table-header select-none ${align === 'right' ? 'text-right' : ''} ${className}`}>
      <button
        type="button"
        onClick={() => onSort(sortKey)}
        aria-label={`Sort by ${children}`}
        aria-sort={active ? (sort.dir === 'asc' ? 'ascending' : 'descending') : undefined}
        className={`group inline-flex w-full items-center gap-1.5 ${justify} rounded-md px-1 py-0.5 -mx-1 transition-colors hover:text-[var(--text-primary)] focus-visible:outline-2 focus-visible:outline-[var(--accent)] ${
          active ? 'text-[var(--color-brand-700)]' : ''
        }`}
      >
        <span>{children}</span>
        <Icon
          className={`w-3.5 h-3.5 shrink-0 transition-all ${
            active ? 'opacity-100' : 'opacity-0 group-hover:opacity-60'
          }`}
        />
      </button>
    </th>
  );
};

export default SortableTh;
