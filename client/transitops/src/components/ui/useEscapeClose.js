import { useEffect } from 'react';

/** Close on Escape. Shared by Modal and DetailDrawer. */
export const useEscapeClose = (onClose, active = true) => {
  useEffect(() => {
    if (!active) return undefined;
    const handler = (e) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', handler);
    return () => document.removeEventListener('keydown', handler);
  }, [onClose, active]);
};

export default useEscapeClose;
