import { Briefcase, FolderKanban, Layers, MessageSquare, Users } from 'lucide-react';
import useAsyncResource from '../../hooks/useAsyncResource.js';
import { adminService } from '../../services/adminService.js';
import { useAuth } from '../../context/AuthContext.jsx';
import Loading from '../../components/common/Loading.jsx';
import ErrorState from '../../components/common/ErrorState.jsx';
import Badge from '../../components/common/Badge.jsx';
import Card, { CardBody } from '../../components/common/Card.jsx';
import { formatDate, formatStatusLabel, getStatusVariant } from '../../utils/formatters.js';

export default function AdminDashboardPage() {
  const { admin } = useAuth();
  const { data, loading, error, reload } = useAsyncResource(
    () => adminService.getDashboard().then((d) => ({ data: d })),
    []
  );

  if (loading) return <Loading message="Loading dashboard metrics..." />;
  if (error) return <ErrorState message={error} onRetry={reload} />;

  const counts = data?.counts || {};
  const recentApplications = data?.recentApplications || [];
  const recentEnquiries = data?.recentEnquiries || [];

  const kpis = [
    { label: 'Total Applications', value: counts.totalApplications ?? 0, icon: Users },
    { label: 'Total Enquiries', value: counts.totalEnquiries ?? 0, icon: MessageSquare },
    { label: 'Active Job Openings', value: counts.activeJobOpenings ?? 0, icon: Briefcase },
    { label: 'Total Services', value: counts.totalServices ?? 0, icon: Layers },
    { label: 'Total Projects', value: counts.totalProjects ?? 0, icon: FolderKanban },
  ];

  return (
    <div>
      <div className="admin-page-header">
        <div>
          <h1 style={{ fontSize: '1.6rem' }}>Dashboard Overview</h1>
          <p className="text-muted" style={{ fontSize: '0.92rem' }}>
            Welcome back, {admin?.fullName}. Live operational metrics from MySQL.
          </p>
        </div>
      </div>

      <div className="kpi-grid">
        {kpis.map((item) => {
          const IconComp = item.icon;
          return (
            <div key={item.label} className="kpi-card">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span className="text-muted" style={{ fontSize: '0.82rem', fontWeight: 600 }}>
                  {item.label}
                </span>
                <IconComp size={18} style={{ color: 'var(--color-primary)' }} />
              </div>
              <div className="kpi-value">{item.value}</div>
            </div>
          );
        })}
      </div>

      <div className="grid grid-2">
        <Card hover={false}>
          <CardBody>
            <h2 style={{ fontSize: '1.15rem', marginBottom: '1rem' }}>Recent Applications</h2>
            {recentApplications.length === 0 ? (
              <p className="text-muted" style={{ fontSize: '0.9rem' }}>
                No candidate applications available for your role or submitted yet.
              </p>
            ) : (
              <div className="table-wrap">
                <table className="admin-table">
                  <thead>
                    <tr>
                      <th>Reference</th>
                      <th>Candidate</th>
                      <th>Role</th>
                      <th>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {recentApplications.map((app) => (
                      <tr key={app.id}>
                        <td><code>{app.referenceNumber}</code></td>
                        <td>{app.fullName}</td>
                        <td>{app.jobOpening?.title || '—'}</td>
                        <td>
                          <Badge variant={getStatusVariant(app.status)}>
                            {formatStatusLabel(app.status)}
                          </Badge>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </CardBody>
        </Card>

        <Card hover={false}>
          <CardBody>
            <h2 style={{ fontSize: '1.15rem', marginBottom: '1rem' }}>Recent Enquiries</h2>
            {recentEnquiries.length === 0 ? (
              <p className="text-muted" style={{ fontSize: '0.9rem' }}>
                No enquiries available for your role or submitted yet.
              </p>
            ) : (
              <div className="table-wrap">
                <table className="admin-table">
                  <thead>
                    <tr>
                      <th>Contact</th>
                      <th>Subject</th>
                      <th>Date</th>
                      <th>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {recentEnquiries.map((enq) => (
                      <tr key={enq.id}>
                        <td>
                          <strong>{enq.fullName}</strong>
                          <div className="text-muted" style={{ fontSize: '0.8rem' }}>
                            {enq.email}
                          </div>
                        </td>
                        <td>{enq.subject}</td>
                        <td>{formatDate(enq.createdAt)}</td>
                        <td>
                          <Badge variant={getStatusVariant(enq.status)}>
                            {formatStatusLabel(enq.status)}
                          </Badge>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </CardBody>
        </Card>
      </div>
    </div>
  );
}
