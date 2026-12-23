import { Fuel, Receipt, Droplets } from 'lucide-react';
import DetailDrawer, { DrawerSection, DetailRow } from '../../../components/ui/DetailDrawer';
import { formatCurrency, formatDate } from '../../../utils/format';

export const FuelLogDrawer = ({ log, onClose }) => {
  const rate = log && log.liters > 0 ? log.fuelCost / log.liters : null;
  return (
    <DetailDrawer
      open={!!log}
      onClose={onClose}
      title="Fuel Log"
      subtitle={log ? formatDate(log.date) : ''}
    >
      {log && (
        <>
          <DrawerSection title="Refuelling" icon={Fuel}>
            <DetailRow label="Vehicle" value={log.vehicle?.name || '—'} />
            <DetailRow label="Registration" value={log.vehicle?.regNo || '—'} />
            <DetailRow label="Date" value={formatDate(log.date)} />
          </DrawerSection>
          <DrawerSection title="Quantity & Cost" icon={Droplets}>
            <DetailRow label="Liters" value={`${(log.liters || 0).toFixed(1)} L`} />
            <DetailRow label="Fuel Cost" value={formatCurrency(log.fuelCost)} />
            <DetailRow label="Rate per Liter" value={rate !== null ? `₹${rate.toFixed(2)}` : '—'} />
          </DrawerSection>
        </>
      )}
    </DetailDrawer>
  );
};

export const ExpenseDrawer = ({ expense, onClose }) => {
  const maintenanceCost = expense ? Math.max(0, (expense.total || 0) - (expense.toll || 0) - (expense.other || 0)) : 0;
  return (
    <DetailDrawer
      open={!!expense}
      onClose={onClose}
      title="Expense Record"
      subtitle={expense ? `Recorded ${formatDate(expense.createdAt)}` : ''}
    >
      {expense && (
        <>
          <DrawerSection title="Vehicle & Trip" icon={Receipt}>
            <DetailRow label="Vehicle" value={expense.vehicle?.name || '—'} />
            <DetailRow label="Registration" value={expense.vehicle?.regNo || '—'} />
            <DetailRow
              label="Linked Trip"
              value={expense.trip ? `${expense.trip.tripNo || ''} · ${expense.trip.source || ''} → ${expense.trip.destination || ''}` : 'Not linked'}
            />
          </DrawerSection>
          <DrawerSection title="Breakdown" icon={Receipt}>
            <DetailRow label="Toll" value={formatCurrency(expense.toll)} />
            <DetailRow label="Other" value={formatCurrency(expense.other)} />
            <DetailRow label="Maintenance (linked cost)" value={formatCurrency(maintenanceCost)} />
            <div className="flex items-center justify-between gap-4 rounded-xl bg-[var(--color-brand-50)] border border-[var(--color-brand-100)] px-4 py-3 mt-3">
              <span className="text-sm font-semibold text-[var(--text-primary)]">Total</span>
              <span className="text-base font-extrabold tabular-nums text-[var(--color-brand-700)]">{formatCurrency(expense.total)}</span>
            </div>
          </DrawerSection>
        </>
      )}
    </DetailDrawer>
  );
};
