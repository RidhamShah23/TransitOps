const Skeleton = ({ className = '' }) => (
  <div
    className={`animate-pulse bg-[var(--color-surface-200)] rounded-md ${className}`}
    style={{ height: 14, width: '80%' }}
  />
);

export default Skeleton;
