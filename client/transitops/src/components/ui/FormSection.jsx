

const renderIcon = (icon) => {
  if (!icon) return null;
  if (typeof icon === 'function') return <icon className="w-4 h-4" />;
  return icon;
};

const FormSection = ({ title, icon, children, action }) => (
  <div className="rounded-2xl border border-[var(--card-border)] bg-white p-5">
    <div className="flex items-center justify-between mb-4">
      <h3 className="text-sm font-bold uppercase tracking-wider text-[var(--text-secondary)] flex items-center gap-2">
        {renderIcon(icon)}
        {title}
      </h3>
      {action}
    </div>
    <div className="space-y-4">{children}</div>
  </div>
);

export default FormSection;
