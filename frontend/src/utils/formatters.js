export function formatDate(dateString) {
  if (!dateString) return '—';
  const parsed = new Date(dateString);
  if (Number.isNaN(parsed.getTime())) return '—';
  return parsed.toLocaleDateString('en-IN', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}

export function normalizeArray(value) {
  if (Array.isArray(value)) return value;
  if (typeof value === 'string') {
    try {
      const parsed = JSON.parse(value);
      if (Array.isArray(parsed)) return parsed;
    } catch {
      return value
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean);
    }
  }
  return [];
}

export function getStatusVariant(status) {
  const key = String(status || '').toUpperCase();
  if (['COMPLETED', 'SELECTED', 'RESOLVED', 'OPEN', 'CLIENT'].includes(key)) return 'success';
  if (['IN_PROGRESS', 'REVIEWING', 'SHORTLISTED', 'PARTNER'].includes(key)) return 'primary';
  if (['PLANNING', 'PENDING', 'NEW'].includes(key)) return 'warning';
  if (['REJECTED', 'CLOSED'].includes(key)) return 'danger';
  return 'neutral';
}

export function formatStatusLabel(status) {
  return String(status || '')
    .replace(/_/g, ' ')
    .toLowerCase()
    .replace(/\b\w/g, (c) => c.toUpperCase());
}
