import { ArrowLeft } from 'lucide-react';
import Button from '../../components/common/Button.jsx';

export default function NotFoundPage() {
  return (
    <section className="section">
      <div className="container" style={{ textAlign: 'center', maxWidth: '560px' }}>
        <span className="eyebrow">404 Error</span>
        <h1 style={{ fontSize: '2.2rem', marginBottom: '0.75rem' }}>Page Not Found</h1>
        <p className="text-muted" style={{ marginBottom: '1.75rem' }}>
          The page you requested does not exist or may have been moved.
        </p>
        <Button to="/" variant="primary">
          <ArrowLeft size={16} /> Return to Home
        </Button>
      </div>
    </section>
  );
}
