import { MapPin, Package, Gauge } from 'lucide-react';

// Status colors using design system tokens
const statusColorMap = {
  DRAFT: 'bg-[var(--color-surface-100)] text-[var(--text-muted)] border-[var(--color-surface-200)]',
  DISPATCHED: 'bg-[var(--status-info)/15] text-[var(--status-info)] border-[var(--status-info)/30]',
  COMPLETED: 'bg-[var(--status-success)/15] text-[var(--status-success)] border-[var(--status-success)/30]',
  CANCELLED: 'bg-[var(--status-danger)/15] text-[var(--status-danger)] border-[var(--status-danger)/30]',
};

const tripStatusLabels = {
  DRAFT: 'Draft',
  DISPATCHED: 'Dispatched',
  COMPLETED: 'Completed',
  CANCELLED: 'Cancelled',
};

const TripTable = ({ trips, onViewDetails, canManage }) => {
  if (trips.length === 0) {
    return (
      <div className="bg-white rounded-3xl border border-[var(--card-border)] shadow-sm p-12 text-center">
        <div className="w-14 h-14 rounded-2xl bg-[var(--accent-soft)] flex items-center justify-center mx-auto mb-4">
          <MapPin className="w-7 h-7 text-[var(--accent)]" />
        </div>
        <h3 className="text-lg font-semibold text-[var(--text-main)] mb-1">No Trips Found</h3>
        <p className="text-sm text-[var(--text-muted)]">
          {trips.length === 0
            ? 'Create your first trip to get started.'
            : 'Try adjusting your search or filters.'}
        </p>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-3xl border border-[var(--card-border)] shadow-sm overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr className="border-b border-[var(--card-border)] bg-[var(--background)]/50">
              <th className="px-6 py-4 text-left text-xs font-bold text-[var(--text-muted)] uppercase tracking-wider">Trip No</th>
              <th className="px-6 py-4 text-left text-xs font-bold text-[var(--text-muted)] uppercase tracking-wider">Route</th>
              <th className="px-6 py-4 text-left text-xs font-bold text-[var(--text-muted)] uppercase tracking-wider">Vehicle</th>
              <th className="px-6 py-4 text-left text-xs font-bold text-[var(--text-muted)] uppercase tracking-wider">Driver</th>
              <th className="px-6 py-4 text-left text-xs font-bold text-[var(--text-muted)] uppercase tracking-wider">Cargo</th>
              <th className="px-6 py-4 text-left text-xs font-bold text-[var(--text-muted)] uppercase tracking-wider">Distance</th>
              <th className="px-6 py-4 text-left text-xs font-bold text-[var(--text-muted)] uppercase tracking-wider">Status</th>
              <th className="px-6 py-4 text-center text-xs font-bold text-[var(--text-muted)] uppercase tracking-wider">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[var(--card-border)]">
            {trips.map((trip) => {
              const vehicleName = trip.vehicle?.name || trip.vehicle?.regNo || '—';
              const driverName = trip.driver?.name || '—';
              const canDispatch = trip.status === 'DRAFT' && canManage;
              const canCancel = (trip.status === 'DRAFT' || trip.status === 'DISPATCHED') && canManage;

              return (
                <tr
                  key={trip._id}
                  className="hover:bg-[var(--background)]/40 transition-colors duration-150 group"
                >
                  <td className="px-6 py-4">
                    <code className="text-sm font-mono text-[var(--text-main)] bg-[var(--background)] px-2.5 py-1 rounded-lg font-semibold">
                      {trip.tripNo}
                    </code>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-2 max-w-[200px]">
                      <MapPin className="w-4 h-4 text-[var(--accent)] shrink-0" />
                      <span className="text-sm text-[var(--text-main)] truncate" title={`${trip.source} → ${trip.destination}`}>
                        {trip.source} → {trip.destination}
                      </span>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-2">
                      <div className="w-7 h-7 rounded-lg bg-[var(--accent-soft)] flex items-center justify-center text-xs font-bold text-[var(--accent)]">
                        {vehicleName.slice(0, 2).toUpperCase()}
                      </div>
                      <span className="text-sm font-medium text-[var(--text-main)]">{vehicleName}</span>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <span className="text-sm text-[var(--text-muted)]">{driverName}</span>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-1.5">
                      <Package className="w-4 h-4 text-[var(--text-muted)]" />
                      <span className="text-sm text-[var(--text-muted)]">{trip.cargoWeight} kg</span>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-1.5">
                      <Gauge className="w-4 h-4 text-[var(--text-muted)]" />
                      <span className="text-sm text-[var(--text-muted)]">{trip.plannedDistance} km</span>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold border ${
                      statusColorMap[trip.status] || 'bg-slate-100 text-slate-600 border-slate-200'
                    }`}>
                      {tripStatusLabels[trip.status] || trip.status}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center justify-center gap-1.5">
                      <button
                        onClick={() => onViewDetails(trip)}
                        className="px-3 py-1.5 rounded-xl text-xs font-semibold text-[var(--primary)] bg-[var(--primary)]/10 hover:bg-[var(--primary)]/20 transition-all duration-200"
                        title="View Details"
                      >
                        Details
                      </button>
                      {canDispatch && (
                        <button
                          onClick={() => onViewDetails(trip)}
                          className="px-3 py-1.5 rounded-xl text-xs font-semibold text-blue-600 bg-blue-50 hover:bg-blue-100 transition-all duration-200"
                          title="Dispatch"
                        >
                          Dispatch
                        </button>
                      )}
                      {canCancel && (
                        <button
                          onClick={() => onViewDetails(trip)}
                          className="px-3 py-1.5 rounded-xl text-xs font-semibold text-red-500 bg-red-50 hover:bg-red-100 transition-all duration-200"
                          title="Cancel"
                        >
                          Cancel
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <div className="px-6 py-3 border-t border-[var(--card-border)] bg-[var(--background)]/30 text-sm text-[var(--text-muted)]">
        Showing {trips.length} trip{trips.length !== 1 ? 's' : ''}
      </div>
    </div>
  );
};

export default TripTable;