import { LogOut, ShieldCheck } from 'lucide-react';
import { useAuth } from '../../context/AuthContext.jsx';
import Button from '../../components/common/Button.jsx';
import Card, { CardBody } from '../../components/common/Card.jsx';
import Badge from '../../components/common/Badge.jsx';

export default function AdminDashboardPage() {
  const { admin, logout } = useAuth();

  return (
    <div style={{ minHeight: '100vh', backgroundColor: 'var(--color-bg)', padding: '2rem 1.5rem' }}>
      <div className="container">
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: '1rem',
            marginBottom: '2rem',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <span className="icon-box">
              <ShieldCheck size={22} />
            </span>
            <div>
              <h1 style={{ fontSize: '1.5rem' }}>CITS Admin Dashboard</h1>
              <p className="text-muted" style={{ fontSize: '0.9rem' }}>
                Signed in as {admin?.fullName} ({admin?.email})
              </p>
            </div>
          </div>

          <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center' }}>
            <Button to="/" variant="secondary" size="sm">
              View Public Site
            </Button>
            <Button variant="primary" size="sm" onClick={logout}>
              <LogOut size={15} /> Sign Out
            </Button>
          </div>
        </div>

        <Card hover={false}>
          <CardBody>
            <h2 style={{ fontSize: '1.15rem', marginBottom: '0.75rem' }}>Active Session & Role Permissions</h2>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', marginBottom: '1rem' }}>
              {admin?.roles?.map((role) => (
                <Badge key={role} variant="primary">
                  {role}
                </Badge>
              ))}
            </div>
            <p className="text-secondary" style={{ fontSize: '0.92rem' }}>
              Phase 4 authentication, refresh-token rotation, CSRF protection, and role-based authorization are active. Phase 5–7 will add the full interactive Admin Dashboard modules here.
            </p>
          </CardBody>
        </Card>
      </div>
    </div>
  );
}
