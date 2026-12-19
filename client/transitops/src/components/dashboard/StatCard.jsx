const StatCard = ({ label, value, icon: Icon }) => {
  return (
    <div className="kpi-card">
      <div className="flex items-center justify-between mb-3">
        <p className="kpi-label">{label}</p>
        {Icon && (
          <div className="kpi-icon-badge">
            <Icon className="w-5 h-5 text-[var(--color-brand-600)]" />
          </div>
        )}
      </div>
      <div className="flex flex-col">
        <p className="kpi-value">{value}</p>
      </div>
    </div>
  );
};

export default StatCard;