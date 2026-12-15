import { useState } from 'react';
import { Navigate, useLocation, useNavigate } from 'react-router-dom';
import { Shield, LogIn, ArrowLeft, AlertCircle } from 'lucide-react';
import { useAuth } from '../../context/AuthContext.jsx';
import { getApiErrorMessage } from '../../services/api.js';
import Card, { CardBody } from '../../components/common/Card.jsx';
import Button from '../../components/common/Button.jsx';

export default function AdminLoginPage() {
  const { isAuthenticated, login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const redirectTo = location.state?.from?.pathname || '/admin/dashboard';

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  if (isAuthenticated) {
    return <Navigate to={redirectTo} replace />;
  }

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (!email.trim() || !password) {
      setError('Please enter both your email address and password.');
      return;
    }

    setSubmitting(true);
    try {
      await login({ email: email.trim(), password });
      navigate(redirectTo, { replace: true });
    } catch (err) {
      setError(getApiErrorMessage(err, 'Invalid administrator credentials.'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section
      style={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '1.5rem',
        background: 'linear-gradient(135deg, var(--color-navy-950) 0%, var(--color-navy-900) 100%)',
      }}
    >
      <div style={{ width: '100%', maxWidth: '440px' }}>
        <Card hover={false}>
          <CardBody style={{ padding: '2rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.8rem', marginBottom: '1.4rem' }}>
              <span className="icon-box">
                <Shield size={22} />
              </span>
              <div>
                <h1 style={{ fontSize: '1.35rem' }}>CITS Admin Portal</h1>
                <p className="text-muted" style={{ fontSize: '0.85rem' }}>
                  Authorized Personnel Sign-In
                </p>
              </div>
            </div>

            {error && (
              <div className="alert alert-danger" style={{ marginBottom: '1.25rem' }}>
                <AlertCircle size={18} style={{ flexShrink: 0, marginTop: '2px' }} />
                <span>{error}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} noValidate style={{ display: 'grid', gap: '1rem' }}>
              <div className="form-field">
                <label className="form-label" htmlFor="adminEmail">
                  Administrator Email
                </label>
                <input
                  id="adminEmail"
                  type="email"
                  className="form-input"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="admin@cits-infratech.com"
                  autoComplete="username"
                />
              </div>

              <div className="form-field">
                <label className="form-label" htmlFor="adminPassword">
                  Password
                </label>
                <input
                  id="adminPassword"
                  type="password"
                  className="form-input"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter password"
                  autoComplete="current-password"
                />
              </div>

              <Button
                type="submit"
                variant="primary"
                size="lg"
                disabled={submitting}
                style={{ width: '100%', marginTop: '0.35rem' }}
              >
                <LogIn size={17} /> {submitting ? 'Signing In...' : 'Sign In to Dashboard'}
              </Button>
            </form>

            <div style={{ marginTop: '1.5rem', textAlign: 'center' }}>
              <Button to="/" variant="ghost" size="sm">
                <ArrowLeft size={15} /> Back to Public Website
              </Button>
            </div>
          </CardBody>
        </Card>
      </div>
    </section>
  );
}
