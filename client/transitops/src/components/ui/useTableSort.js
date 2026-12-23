import { useState, useCallback } from 'react';

/**
 * Compare two raw cell values safely.
 * Numbers numerically, dates chronologically, strings alphabetically.
 * Null/undefined/'' always sort last regardless of direction.
 */
export const compareValues = (a, b) => {
  const aEmpty = a === null || a === undefined || a === '';
  const bEmpty = b === null || b === undefined || b === '';
  if (aEmpty && bEmpty) return 0;
  if (aEmpty) return 1;
  if (bEmpty) return -1;

  if (typeof a === 'number' && typeof b === 'number') return a - b;

  const aDate = a instanceof Date ? a : typeof a === 'string' && /^\d{4}-\d{2}-\d{2}/.test(a) ? new Date(a) : null;
  const bDate = b instanceof Date ? b : typeof b === 'string' && /^\d{4}-\d{2}-\d{2}/.test(b) ? new Date(b) : null;
  if (aDate && bDate && !Number.isNaN(aDate.getTime()) && !Number.isNaN(bDate.getTime())) {
    return aDate - bDate;
  }

  return String(a).localeCompare(String(b), undefined, { numeric: true, sensitivity: 'base' });
};

/**
 * TradingView-style column sorting hook.
 * Click a header: asc -> desc -> back to default order.
 * `accessors` maps a sort key to a function extracting the comparable value.
 */
export const useTableSort = (rows, accessors = {}) => {
  const [sort, setSort] = useState({ key: null, dir: null }); // dir: 'asc' | 'desc'

  const toggleSort = useCallback((key) => {
    setSort((prev) => {
      if (prev.key !== key) return { key, dir: 'asc' };
      if (prev.dir === 'asc') return { key, dir: 'desc' };
      return { key: null, dir: null }; // third click restores default order
    });
  }, []);

  // Dataset sizes here are small (tens to hundreds of rows), so sorting
  // directly during render is preferable to memoization keyed on the
  // inline accessor maps callers pass in.
  let sorted = rows;
  if (sort.key && sort.dir) {
    const get = accessors[sort.key];
    if (get) {
      const factor = sort.dir === 'asc' ? 1 : -1;
      sorted = [...rows].sort((ra, rb) => {
        const va = get(ra);
        const vb = get(rb);
        const aEmpty = va === null || va === undefined || va === '';
        const bEmpty = vb === null || vb === undefined || vb === '';
        if (aEmpty && bEmpty) return 0;
        if (aEmpty) return 1; // empties stay last in both directions
        if (bEmpty) return -1;
        return compareValues(va, vb) * factor;
      });
    }
  }

  return { sorted, sort, toggleSort };
};

export default useTableSort;
