import { Shield, ArrowLeft } from 'lucide-react';
import Card, { CardBody } from '../../components/common/Card.jsx';
import Button from '../../components/common/Button.jsx';

export default function AdminLoginPage() {
  return (
    <section
      style={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '1.5rem',
        backgroundColor: 'var(--color-bg)',
      }}
    >
      <div style={{ width: '100%', maxWidth: '460px' }}>
        <Card hover={false}>
          <CardBody>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1rem' }}>
              <span className="icon-box">
                <Shield size={22} />
              </span>
              <div>
                <h1 style={{ fontSize: '1.3rem' }}>CITS Admin Portal</h1>
                <p className="text-muted" style={{ fontSize: '0.86rem' }}>
                  Protected Administrator Console
                </p>
              </div>
            </div>
            <p className="text-secondary" style={{ fontSize: '0.94rem', marginBottom: '1.5rem' }}>
              Administrator authentication, JWT session handling, and the role-based management dashboard will be activated in Phases 4 and 5 after the MySQL database and backend APIs are provisioned in Phase 3.
            </p>
            <Button to="/" variant="primary" size="md" style={{ width: '100%' }}>
              <ArrowLeft size={16} /> Back to Public Website
            </Button>
          </CardBody>
        </Card>
      </div>
    </section>
  );
}
