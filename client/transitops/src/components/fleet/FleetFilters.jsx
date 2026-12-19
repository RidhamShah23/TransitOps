import { Search, Filter, ChevronDown } from 'lucide-react';

const FleetFilters = ({ filters, onFilterChange }) => {
  const update = (patch) => onFilterChange((f) => ({ ...f, ...patch }));

  return (
    <div className="flex flex-wrap items-center gap-4">
      <div className="relative flex-1 max-w-xs">
        <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[var(--text-tertiary)]" />
        <input
          type="text"
          placeholder="Search name, registration..."
          value={filters.search}
          onChange={(e) => update({ search: e.target.value })}
          className="input-base pl-11 pr-4 py-2.5"
        />
      </div>
      <div className="relative">
        <Filter className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[var(--text-tertiary)]" />
        <select
          value={filters.type}
          onChange={(e) => update({ type: e.target.value })}
          className="select-base pl-10 pr-9 py-2.5 text-sm text-[var(--text-primary)]"
        >
          <option value="">All Types</option>
          <option value="Van">Van</option>
          <option value="Truck">Truck</option>
          <option value="Mini">Mini</option>
          <option value="Bus">Bus</option>
        </select>
        <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[var(--text-tertiary)] pointer-events-none" />
      </div>
      <div className="relative">
        <Filter className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[var(--text-tertiary)]" />
        <select
          value={filters.status}
          onChange={(e) => update({ status: e.target.value })}
          className="select-base pl-10 pr-9 py-2.5 text-sm text-[var(--text-primary)]"
        >
          <option value="">All Status</option>
          <option value="AVAILABLE">Available</option>
          <option value="ON_TRIP">On Trip</option>
          <option value="IN_SHOP">In Shop</option>
          <option value="RETIRED">Retired</option>
        </select>
        <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[var(--text-tertiary)] pointer-events-none" />
      </div>
    </div>
  );
};

export default FleetFilters;