export default function Loading({ message = 'Loading content...' }) {
  return (
    <div
      role="status"
      aria-live="polite"
      style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '3.5rem 1rem',
        gap: '1rem',
      }}
    >
      <div className="spinner" />
      <p className="text-muted" style={{ fontSize: '0.95rem' }}>
        {message}
      </p>
    </div>
  );
}
