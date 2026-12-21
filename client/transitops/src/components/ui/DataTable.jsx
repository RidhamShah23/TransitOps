import React, { useState, useEffect, useMemo, useRef } from 'react';
import { ChevronUp, ChevronDown, ChevronsUpDown, Inbox } from 'lucide-react';
import Skeleton from './Skeleton';
import EmptyState from './EmptyState';

const COLUMN_ALIGN = {
  left: 'text-left',
  right: 'text-right',
  center: 'text-center',
};

const compareValues = (a, b) => {
  if (a === null || a === undefined) return b === null || b === undefined ? 0 : 1;
  if (b === null || b === undefined) return -1;
  if (typeof a === 'number' && typeof b === 'number') return a - b;
  if (a instanceof Date || b instanceof Date) {
    const ta = a instanceof Date ? a.getTime() : new Date(a).getTime();
    const tb = b instanceof Date ? b.getTime() : new Date(b).getTime();
    return ta - tb;
  }
  return String(a).localeCompare(String(b), undefined, { numeric: true, sensitivity: 'base' });
};

const sortValueOf = (column, row) => {
  if (typeof column.sortValue === 'function') return column.sortValue(row);
  if (column.key !== undefined && row[column.key] !== undefined) return row[column.key];
  return undefined;
};

const sortDirectionOf = (value) => {
  if (value === null || value === undefined) return -1;
  if (typeof value === 'number') return value;
  if (value instanceof Date) return value.getTime();
  return String(value).toLowerCase();
};

const DataTable = ({
  columns,
  data = [],
  rowKey,
  onRowClick,
  renderActions,
  initialSort = null,
  pageSize = 10,
  loading = false,
  emptyState = null,
  footerLabel,
}) => {
  const [sort, setSort] = useState(initialSort || null);
  const [visibleCount, setVisibleCount] = useState(pageSize);
  const prevDataLength = useRef(data.length);

  // Reset the visible count only when the underlying data shrinks.
  useEffect(() => {
    if (visibleCount > data.length) {
      setVisibleCount(data.length > 0 ? pageSize : 0);
    }
  }, [data.length, visibleCount, pageSize]);

  const sortedData = useMemo(() => {
    if (!sort) return data;
    const { key, direction } = sort;
    const col = columns.find((c) => c.key === key);
    if (!col) return data;
    const sorted = [...data];
    sorted.sort((rowA, rowB) => {
      const va = sortValueOf(col, rowA);
      const vb = sortValueOf(col, rowB);
      const cmp = compareValues(va, vb);
      if (cmp !== 0) return direction === 'desc' ? -cmp : cmp;
      // stable tie-break on row key
      return sortDirectionOf(rowA[rowKey]) - sortDirectionOf(rowB[rowKey]);
    });
    return sorted;
  }, [data, sort, columns, rowKey]);

  const visibleData = sortedData.slice(0, visibleCount);

  const cycleSort = (key) => {
    setSort((prev) => {
      if (!prev || prev.key !== key) return { key, direction: 'asc' };
      if (prev.direction === 'asc') return { key, direction: 'desc' };
      return null;
    });
  };

  const handleRowKeyDown = (e, row) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      if (onRowClick) onRowClick(row);
    }
  };

  const renderCell = (column, row) => {
    if (column.render) return column.render(row, column);
    if (column.key !== undefined && row[column.key] !== undefined) return row[column.key];
    return null;
  };

  const columnVisibilityClass = (hideBelow) => {
    if (!hideBelow) return '';
    return hideBelow === 'md' ? 'hidden md:table-cell' : 'hidden lg:table-cell';
  };

  const isSorted = (col) => sort && sort.key === col.key;
  const sortIconFor = (col) => {
    if (!isSorted(col)) return <ChevronsUpDown className="w-3.5 h-3.5 text-[var(--text-quaternary)]" />;
    return sort.direction === 'asc'
      ? <ChevronUp className="w-3.5 h-3.5 text-[var(--color-brand-600)]" />
      : <ChevronDown className="w-3.5 h-3.5 text-[var(--color-brand-600)]" />;
  };

  const renderEmpty = () => {
    if (emptyState) {
      if (typeof emptyState === 'function') return emptyState(data);
      return <EmptyState {...(typeof emptyState === 'object' ? emptyState : {})} />;
    }
    return (
      <EmptyState
        icon={<Inbox className="w-8 h-8" />}
        title="No data"
        hint="There are no records to display."
      />
    );
  };

  return (
    <div className="bg-white rounded-2xl border border-[var(--card-border)] shadow-sm overflow-hidden">
      {/* Horizontal edge shadow on small screens */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-y-0 left-0 w-8 z-10"
        style={{ background: 'linear-gradient(90deg, transparent, #fff)' }}
      />
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr className="border-b border-[var(--card-border)] bg-[var(--background)]/60 sticky top-0">
              {columns.map((col) => {
                const isActive = isSorted(col);
                return (
                  <th
                    key={col.key}
                    scope="col"
                    aria-sort={isActive ? (sort.direction === 'asc' ? 'ascending' : 'descending') : 'none'}
                    onClick={col.sortable === false ? undefined : () => cycleSort(col.key)}
                    className={`px-6 py-3 text-xs font-semibold uppercase tracking-wider ${COLUMN_ALIGN[col.align] || COLUMN_ALIGN.left} select-none cursor-pointer hover:text-[var(--text-primary)] ${columnVisibilityClass(col.hideBelow)}`}
                  >
                    <div className="flex items-center gap-1.5">
                      <span>{col.header}</span>
                      {col.sortable !== false && sortIconFor(col)}
                    </div>
                  </th>
                );
              })}
            </tr>
          </thead>
          <tbody>
            {loading ? (
              Array.from({ length: Math.min(5, data.length || 5) }).map((_, i) => (
                <tr key={`skeleton-${i}`}>
                  {columns.map((col) => (
                    <td key={col.key} className={`px-6 py-4 ${columnVisibilityClass(col.hideBelow)}`}>
                      <Skeleton />
                    </td>
                  ))}
                </tr>
              ))
            ) : visibleData.length === 0 ? (
              <tr>
                <td colSpan={columns.length}>
                  {renderEmpty()}
                </td>
              </tr>
            ) : (
              visibleData.map((row) => {
                const key = rowKey ? rowKey(row) : row._id;
                return (
                  <tr
                    key={key}
                    tabIndex={onRowClick ? 0 : undefined}
                    onClick={onRowClick ? () => onRowClick(row) : undefined}
                    onKeyDown={onRowClick ? (e) => handleRowKeyDown(e, row) : undefined}
                    className={`transition-colors duration-150 ${onRowClick ? 'cursor-pointer hover:bg-[var(--background)]/50' : 'hover:bg-[var(--background)]/30'}`}
                  >
                    {columns.map((col) => {
                      const cell = renderCell(col, row);
                      return (
                        <td
                          key={col.key}
                          className={`px-6 py-4 text-sm text-[var(--text-primary)] ${COLUMN_ALIGN[col.align] || COLUMN_ALIGN.left} tabular-nums ${columnVisibilityClass(col.hideBelow)}`}
                        >
                          {cell}
                        </td>
                      );
                    })}
                    {renderActions && renderActions(row, key)}
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
      {footerLabel && (
        <div className="px-6 py-3 border-t border-[var(--card-border)] bg-[var(--background)]/40 text-sm text-[var(--text-tertiary)] flex items-center justify-between">
          <span>{footerLabel}</span>
          {visibleData.length < sortedData.length && (
            <button
              type="button"
              onClick={() => setVisibleCount((c) => c + pageSize)}
              className="text-[var(--color-brand-600)] font-medium hover:underline"
            >
              Show {pageSize} more
            </button>
          )}
        </div>
      )}
    </div>
  );
};

export default DataTable;
