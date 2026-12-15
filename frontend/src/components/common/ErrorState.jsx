import { AlertTriangle, RotateCw } from 'lucide-react';
import Button from './Button.jsx';

export default function ErrorState({
  title = 'Unable to load content',
  message = 'Something went wrong while retrieving the requested information.',
  onRetry,
}) {
  return (
    <div
      role="alert"
      style={{
        backgroundColor: 'var(--color-surface)',
        border: '1px solid #fecaca',
        borderRadius: 'var(--radius-lg)',
        padding: '2rem',
        textAlign: 'center',
        maxWidth: '540px',
        margin: '2rem auto',
      }}
    >
      <div
        style={{
          width: '48px',
          height: '48px',
          borderRadius: '50%',
          backgroundColor: 'var(--color-danger-bg)',
          color: 'var(--color-danger)',
          display: 'inline-flex',
          alignItems: 'center',
          justifyContent: 'center',
          marginBottom: '0.85rem',
        }}
      >
        <AlertTriangle size={22} />
      </div>
      <h3 style={{ marginBottom: '0.45rem', fontSize: '1.15rem' }}>{title}</h3>
      <p className="text-muted" style={{ marginBottom: onRetry ? '1.25rem' : 0, fontSize: '0.94rem' }}>
        {message}
      </p>
      {onRetry && (
        <Button variant="secondary" size="sm" onClick={onRetry}>
          <RotateCw size={15} /> Try Again
        </Button>
      )}
    </div>
  );
}
