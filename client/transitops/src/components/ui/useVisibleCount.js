import { useState } from 'react';

/**
 * Incremental expansion ("show next 10") over an already-fetched,
 * filtered + sorted array.
 *
 * Resets to the first page when the dataset *content* changes (filter,
 * search, sort or new fetch), detected by a length+ends signature rather
 * than array identity — parents often re-create the array every render,
 * and identity-based resets would fight the "show more" state.
 * Uses React's recommended adjust-state-during-render pattern.
 */
export const useVisibleCount = (data, pageSize = 10) => {
  const [visibleCount, setVisibleCount] = useState(pageSize);
  const signature = `${data.length}:${data[0]?._id ?? ''}:${data[data.length - 1]?._id ?? ''}`;
  const [prevSignature, setPrevSignature] = useState(signature);

  if (signature !== prevSignature) {
    setPrevSignature(signature);
    setVisibleCount(pageSize);
  }

  const visible = data.slice(0, visibleCount);
  const hasMore = visibleCount < data.length;
  const remaining = data.length - visibleCount;
  const showMore = () => setVisibleCount((c) => c + pageSize);

  return { visible, hasMore, remaining, showMore, visibleCount };
};

export default useVisibleCount;
