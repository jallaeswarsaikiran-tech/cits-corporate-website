import { Inbox } from 'lucide-react';

export default function EmptyState({
  icon = Inbox,
  title = 'No items found',
  message = 'No records match your current filter or search.',
  action,
}) {
  const IconComponent = icon;
  return (
    <div
      style={{
        backgroundColor: 'var(--color-surface)',
        border: '1px dashed var(--color-border-strong)',
        borderRadius: 'var(--radius-lg)',
        padding: '3rem 1.5rem',
        textAlign: 'center',
      }}
    >
      <div
        style={{
          width: '48px',
          height: '48px',
          borderRadius: '50%',
          backgroundColor: 'var(--color-surface-alt)',
          color: 'var(--color-text-muted)',
          display: 'inline-flex',
          alignItems: 'center',
          justifyContent: 'center',
          marginBottom: '0.9rem',
        }}
      >
        <IconComponent size={22} />
      </div>
      <h3 style={{ fontSize: '1.1rem', marginBottom: '0.4rem' }}>{title}</h3>
      <p className="text-muted" style={{ fontSize: '0.94rem', maxWidth: '420px', margin: '0 auto' }}>
        {message}
      </p>
      {action && <div style={{ marginTop: '1.25rem' }}>{action}</div>}
    </div>
  );
}
