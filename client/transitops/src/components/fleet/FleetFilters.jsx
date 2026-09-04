import { Search, Filter, ChevronDown } from 'lucide-react';

const inputBase = "w-full pl-11 pr-4 py-2.5 rounded-xl border border-[var(--card-border)] bg-white outline-none transition-all duration-200 focus:border-[var(--accent)] focus:ring-4 focus:ring-[var(--accent-soft)]";

const FleetFilters = ({ filters, onFilterChange }) => {
  const update = (patch) => onFilterChange((f) => ({ ...f, ...patch }));

  return (
    <div className="flex flex-wrap items-center gap-4">
      <div className="relative flex-1 max-w-xs">
        <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[var(--text-muted)]" />
        <input
          type="text"
          placeholder="Search name, registration..."
          value={filters.search}
          onChange={(e) => update({ search: e.target.value })}
          className={inputBase}
        />
      </div>
      <div className="relative">
        <Filter className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[var(--text-muted)]" />
        <select
          value={filters.type}
          onChange={(e) => update({ type: e.target.value })}
          className="pl-10 pr-9 py-2.5 rounded-xl border border-[var(--card-border)] bg-white outline-none focus:border-[var(--accent)] transition-all duration-200 appearance-none cursor-pointer text-sm text-[var(--text-main)]"
        >
          <option value="">All Types</option>
          <option value="Van">Van</option>
          <option value="Truck">Truck</option>
          <option value="Mini">Mini</option>
          <option value="Bus">Bus</option>
        </select>
        <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[var(--text-muted)] pointer-events-none" />
      </div>
      <div className="relative">
        <Filter className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[var(--text-muted)]" />
        <select
          value={filters.status}
          onChange={(e) => update({ status: e.target.value })}
          className="pl-10 pr-9 py-2.5 rounded-xl border border-[var(--card-border)] bg-white outline-none focus:border-[var(--accent)] transition-all duration-200 appearance-none cursor-pointer text-sm text-[var(--text-main)]"
        >
          <option value="">All Status</option>
          <option value="AVAILABLE">Available</option>
          <option value="ON_TRIP">On Trip</option>
          <option value="IN_SHOP">In Shop</option>
          <option value="RETIRED">Retired</option>
        </select>
        <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[var(--text-muted)] pointer-events-none" />
      </div>
    </div>
  );
};

export default FleetFilters;