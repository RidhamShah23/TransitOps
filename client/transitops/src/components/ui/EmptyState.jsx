const EmptyState = ({ icon: Icon, title, message, action }) => (
  <div className="bg-white rounded-3xl border border-[var(--card-border)] shadow-sm p-12 text-center">
    {Icon && (
      <div className="w-14 h-14 rounded-2xl bg-[var(--color-brand-50)] flex items-center justify-center mx-auto mb-4">
        <Icon className="w-7 h-7 text-[var(--color-brand-600)]" />
      </div>
    )}
    <h3 className="text-lg font-semibold text-[var(--text-primary)] mb-1">{title}</h3>
    {message && <p className="text-sm text-[var(--text-secondary)] max-w-md mx-auto">{message}</p>}
    {action && <div className="mt-5">{action}</div>}
  </div>
);

export default EmptyState;
