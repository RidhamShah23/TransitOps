import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { X, Mail, Phone, CheckCircle2, XCircle } from 'lucide-react';
import { tripAPI } from '../../../services/api';
import StatusBadge from '../../../components/ui/StatusBadge';
import ProgressBar from '../../../components/ui/ProgressBar';
import Avatar from '../../../components/ui/Avatar';

const daysLeft = (expiry) => Math.ceil((new Date(expiry).getTime() - Date.now()) / 86400000);

const formatDate = (value) => new Date(value).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });

const DriverProfileDrawer = ({ driver, onClose }) => {
  const [trips, setTrips] = useState([]);

  useEffect(() => {
    let cancelled = false;
    const load = async () => {
      try {
        const res = await tripAPI.getAll();
        if (!cancelled) setTrips(Array.isArray(res.data) ? res.data : []);
      } catch {
        // trips are optional decoration for this drawer
      }
    };
    load();
    return () => { cancelled = true; };
  }, [driver?._id]);

  if (!driver) return null;

  const d = daysLeft(driver.expiry);
  const licenseValid = d >= 0;
  const notSuspended = driver.status !== 'SUSPENDED';
  const safetyOk = driver.safetyStatus === 'Good' || driver.safetyStatus === 'Average';
  const recentTrips = trips
    .filter((t) => t.driver && t.driver.toString() === driver._id.toString())
    .slice(0, 5);
  const totalFleetTrips = trips.filter((t) => t.status === 'COMPLETED').length;
  const share = totalFleetTrips > 0 ? Math.round(((driver.tripCompleted || 0) / totalFleetTrips) * 100) : 0;

  const checklist = [
    { label: 'License is valid', ok: licenseValid },
    { label: 'Driver is not suspended', ok: notSuspended },
    { label: 'Safety status is acceptable', ok: safetyOk },
  ];

  return createPortal(
    <div className="fixed inset-0 z-50 flex justify-end animate-fade-in" onClick={onClose}>
      <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" />
      <div
        role="dialog"
        aria-modal="true"
        aria-label={`Driver profile — ${driver.name}`}
        className="relative bg-white w-full shadow-2xl flex flex-col"
        style={{ width: 'min(420px, 100vw)' }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-6 py-5 border-b border-[var(--card-border)]">
          <h2 className="text-lg font-bold text-[var(--text-primary)]">Driver Profile</h2>
          <button onClick={onClose} aria-label="Close" className="p-2 rounded-xl text-[var(--text-tertiary)] hover:bg-[var(--background)] transition-colors">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {/* Hero */}
          <div className="flex items-center gap-4">
            <Avatar name={driver.name} size="lg" />
            <div>
              <p className="text-lg font-bold text-[var(--text-primary)]">{driver.name}</p>
              <div className="flex items-center gap-2 mt-1">
                <StatusBadge status={driver.status} />
                <StatusBadge status={driver.safetyStatus} />
              </div>
            </div>
          </div>

          {/* Licence card */}
          <div className="rounded-2xl border border-[var(--card-border)] p-5 bg-[var(--background)]/40">
            <h3 className="text-sm font-bold uppercase tracking-wider text-[var(--text-secondary)] mb-3">Driving Licence</h3>
            <dl className="space-y-2 text-sm">
              <div className="flex justify-between"><dt className="text-[var(--text-tertiary)]">Number</dt><dd className="font-mono">{driver.licenseNo}</dd></div>
              <div className="flex justify-between"><dt className="text-[var(--text-tertiary)]">Category</dt><dd>{driver.category}</dd></div>
              <div className="flex justify-between"><dt className="text-[var(--text-tertiary)]">Expiry</dt><dd>{formatDate(driver.expiry)}</dd></div>
              <div className="flex justify-between"><dt className="text-[var(--text-tertiary)]">Days left</dt><dd className={licenseValid ? 'text-[var(--status-success)] font-semibold' : 'text-[var(--status-danger)] font-semibold'}>{licenseValid ? d : 'Expired'}</dd></div>
            </dl>
            <div className="mt-4">
              <ProgressBar value={licenseValid ? Math.max(0, Math.min(100, (d / 365) * 100)) : 0} tone={licenseValid ? (d < 30 ? 'warning' : 'success') : 'danger'} showValue />
            </div>
          </div>

          {/* Contact card */}
          <div className="rounded-2xl border border-[var(--card-border)] p-5">
            <h3 className="text-sm font-bold uppercase tracking-wider text-[var(--text-secondary)] mb-3">Contact</h3>
            <div className="space-y-2 text-sm">
              <div className="flex items-center gap-2"><Mail className="w-4 h-4 text-[var(--text-tertiary)]" /><span>{driver.email || '—'}</span></div>
              <div className="flex items-center gap-2"><Phone className="w-4 h-4 text-[var(--text-tertiary)]" /><span>{driver.contact}</span></div>
            </div>
          </div>

          {/* Performance */}
          <div className="rounded-2xl border border-[var(--card-border)] p-5">
            <h3 className="text-sm font-bold uppercase tracking-wider text-[var(--text-secondary)] mb-3">Performance</h3>
            <div className="grid grid-cols-2 gap-3 text-sm">
              <div className="p-3 rounded-xl bg-[var(--background)]/60"><p className="text-xs text-[var(--text-tertiary)]">Trips completed</p><p className="font-semibold">{driver.tripCompleted || 0}</p></div>
              <div className="p-3 rounded-xl bg-[var(--background)]/60"><p className="text-xs text-[var(--text-tertiary)]">Share of fleet trips</p><p className="font-semibold">{share}%</p></div>
            </div>
          </div>

          {/* Recent trips */}
          <div className="rounded-2xl border border-[var(--card-border)] p-5">
            <h3 className="text-sm font-bold uppercase tracking-wider text-[var(--text-secondary)] mb-3">Recent trips</h3>
            {recentTrips.length === 0 ? (
              <p className="text-sm text-[var(--text-tertiary)]">No trips recorded for this driver.</p>
            ) : (
              <ul className="space-y-2">
                {recentTrips.map((t) => (
                  <li key={t._id} className="flex items-center justify-between text-sm">
                    <span className="text-[var(--text-primary)]">{t.tripNo}</span>
                    <StatusBadge status={t.status} />
                  </li>
                ))}
              </ul>
            )}
          </div>

          {/* Compliance checklist */}
          <div className="rounded-2xl border border-[var(--card-border)] p-5">
            <h3 className="text-sm font-bold uppercase tracking-wider text-[var(--text-secondary)] mb-3">Compliance checklist</h3>
            <ul className="space-y-2">
              {checklist.map((c) => (
                <li key={c.label} className="flex items-center gap-2 text-sm">
                  {c.ok ? <CheckCircle2 className="w-4 h-4 text-[var(--status-success)]" /> : <XCircle className="w-4 h-4 text-[var(--status-danger)]" />}
                  <span className={c.ok ? 'text-[var(--text-primary)]' : 'text-[var(--status-danger)]'}>{c.label}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </div>,
    document.body
  );
};

export default DriverProfileDrawer;
