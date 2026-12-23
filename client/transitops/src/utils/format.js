// Shared formatting helpers — all values come from real record data.

export const formatCurrency = (amount) =>
  new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(amount || 0);

export const formatNumber = (value) =>
  new Intl.NumberFormat('en-IN').format(value || 0);

export const formatDate = (date, opts = {}) => {
  if (!date) return '—';
  const d = new Date(date);
  if (Number.isNaN(d.getTime())) return '—';
  return d.toLocaleDateString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    ...opts,
  });
};

export const formatDateTime = (date) => formatDate(date, { hour: '2-digit', minute: '2-digit' });

/** Whole days from today until `date` (negative when past). */
export const daysUntil = (date) => {
  if (!date) return null;
  const d = new Date(date);
  if (Number.isNaN(d.getTime())) return null;
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  d.setHours(0, 0, 0, 0);
  return Math.round((d - today) / 86400000);
};

/** License compliance derived from a real expiry date. */
export const licenseState = (expiry) => {
  const days = daysUntil(expiry);
  if (days === null) return { key: 'unknown', label: 'Unknown', days: null };
  if (days < 0) return { key: 'expired', label: 'Expired', days };
  if (days <= 30) return { key: 'expiring', label: 'Expiring soon', days };
  return { key: 'valid', label: 'Valid', days };
};

export const humanizeStatus = (status) =>
  (status || '—').replace(/_/g, ' ').toLowerCase().replace(/\b\w/g, (c) => c.toUpperCase());

export const initialsOf = (name) =>
  (name || '?')
    .split(' ')
    .filter(Boolean)
    .map((n) => n[0])
    .join('')
    .toUpperCase()
    .slice(0, 2) || '?';
