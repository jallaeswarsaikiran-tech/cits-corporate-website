import { useEffect, useState } from 'react';
import { Download, Eye, Search } from 'lucide-react';
import { adminService } from '../../services/adminService.js';
import { getApiErrorMessage } from '../../services/api.js';
import Loading from '../../components/common/Loading.jsx';
import ErrorState from '../../components/common/ErrorState.jsx';
import EmptyState from '../../components/common/EmptyState.jsx';
import Badge from '../../components/common/Badge.jsx';
import Button from '../../components/common/Button.jsx';
import Modal from '../../components/common/Modal.jsx';
import {
  formatDate,
  formatStatusLabel,
  getStatusVariant,
  normalizeArray,
} from '../../utils/formatters.js';

const APP_STATUSES = ['PENDING', 'REVIEWING', 'SHORTLISTED', 'REJECTED', 'SELECTED'];

export default function CandidatesManagementPage() {
  const [applications, setApplications] = useState([]);
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [jobFilter, setJobFilter] = useState('ALL');
  const [search, setSearch] = useState('');
  const [selectedApp, setSelectedApp] = useState(null);
  const [reviewerNotes, setReviewerNotes] = useState('');
  const [nextStatus, setNextStatus] = useState('PENDING');
  const [saving, setSaving] = useState(false);

  const load = async () => {
    setLoading(true);
    setError('');
    try {
      const [appsData, jobsData] = await Promise.all([
        adminService.getApplications({
          status: statusFilter,
          jobOpeningId: jobFilter,
          search: search.trim() || undefined,
        }),
        adminService.getJobs(),
      ]);
      setApplications(Array.isArray(appsData) ? appsData : []);
      setJobs(Array.isArray(jobsData) ? jobsData : []);
    } catch (err) {
      setError(getApiErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [statusFilter, jobFilter]);

  const openDetail = (app) => {
    setSelectedApp(app);
    setNextStatus(app.status);
    setReviewerNotes(app.reviewerNotes || '');
  };

  const handleUpdateReview = async (e) => {
    e.preventDefault();
    if (!selectedApp) return;
    setSaving(true);
    try {
      const updated = await adminService.updateApplicationStatus(selectedApp.id, {
        status: nextStatus,
        reviewerNotes,
      });
      setSelectedApp(updated);
      await load();
    } catch (err) {
      alert(getApiErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  const handleSecureDownload = async (doc) => {
    try {
      const blob = await adminService.downloadDocumentBlob(doc.id);
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = doc.originalName || 'candidate-document';
      document.body.appendChild(link);
      link.click();
      link.remove();
      URL.revokeObjectURL(url);
    } catch (err) {
      alert(getApiErrorMessage(err, 'Unable to download document.'));
    }
  };

  if (loading) return <Loading message="Loading candidate applications..." />;
  if (error) return <ErrorState message={error} onRetry={load} />;

  return (
    <div>
      <div className="admin-page-header">
        <div>
          <h1 style={{ fontSize: '1.55rem' }}>Candidate Applications & CV Review</h1>
          <p className="text-muted" style={{ fontSize: '0.92rem' }}>
            Review submitted candidate profiles, securely download CVs, and manage hiring stages.
          </p>
        </div>
      </div>

      <div className="filter-bar">
        <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap', flex: 1 }}>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              load();
            }}
            style={{ display: 'flex', gap: '0.5rem', flex: '1 1 260px', maxWidth: '380px' }}
          >
            <div style={{ position: 'relative', flex: 1 }}>
              <Search
                size={16}
                style={{
                  position: 'absolute',
                  left: '10px',
                  top: '50%',
                  transform: 'translateY(-50%)',
                  color: 'var(--color-text-muted)',
                }}
              />
              <input
                type="search"
                className="form-input"
                style={{ paddingLeft: '2.1rem' }}
                placeholder="Search name, email, or ref..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
            <Button type="submit" variant="secondary" size="sm">Search</Button>
          </form>

          <select
            className="form-select"
            style={{ width: 'auto' }}
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            <option value="ALL">All Statuses</option>
            {APP_STATUSES.map((st) => (
              <option key={st} value={st}>{formatStatusLabel(st)}</option>
            ))}
          </select>

          <select
            className="form-select"
            style={{ width: 'auto' }}
            value={jobFilter}
            onChange={(e) => setJobFilter(e.target.value)}
          >
            <option value="ALL">All Job Openings</option>
            {jobs.map((job) => (
              <option key={job.id} value={job.id}>{job.title}</option>
            ))}
          </select>
        </div>
      </div>

      {applications.length === 0 ? (
        <EmptyState
          title="No candidate applications found"
          message="No applications match your search or filter criteria."
        />
      ) : (
        <div className="table-wrap">
          <table className="admin-table">
            <thead>
              <tr>
                <th>Reference</th>
                <th>Candidate</th>
                <th>Applied Role</th>
                <th>Experience</th>
                <th>Documents</th>
                <th>Status</th>
                <th>Submitted</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {applications.map((app) => (
                <tr key={app.id}>
                  <td><code>{app.referenceNumber}</code></td>
                  <td>
                    <strong>{app.fullName}</strong>
                    <div className="text-muted" style={{ fontSize: '0.82rem' }}>{app.email}</div>
                  </td>
                  <td>{app.jobOpening?.title || '—'}</td>
                  <td>
                    {formatStatusLabel(app.experienceStatus)}
                    {app.yearsOfExperience ? ` (${app.yearsOfExperience} yrs)` : ''}
                  </td>
                  <td>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
                      {(app.documents || []).map((doc) => (
                        <button
                          key={doc.id}
                          type="button"
                          onClick={() => handleSecureDownload(doc)}
                          style={{
                            background: 'none',
                            border: 'none',
                            padding: 0,
                            color: 'var(--color-primary)',
                            cursor: 'pointer',
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '0.3rem',
                            fontSize: '0.82rem',
                            fontWeight: 600,
                          }}
                        >
                          <Download size={13} /> {doc.documentType}: {doc.originalName}
                        </button>
                      ))}
                    </div>
                  </td>
                  <td>
                    <Badge variant={getStatusVariant(app.status)}>
                      {formatStatusLabel(app.status)}
                    </Badge>
                  </td>
                  <td>{formatDate(app.createdAt)}</td>
                  <td>
                    <Button variant="secondary" size="sm" onClick={() => openDetail(app)}>
                      <Eye size={14} /> Review
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <Modal
        isOpen={Boolean(selectedApp)}
        onClose={() => setSelectedApp(null)}
        title={selectedApp ? `Candidate: ${selectedApp.fullName} (${selectedApp.referenceNumber})` : 'Review'}
      >
        {selectedApp && (
          <div style={{ display: 'grid', gap: '1.15rem' }}>
            <div className="form-grid" style={{ fontSize: '0.92rem' }}>
              <div><strong>Email:</strong> {selectedApp.email}</div>
              <div><strong>Phone:</strong> {selectedApp.phone}</div>
              <div><strong>Role:</strong> {selectedApp.jobOpening?.title}</div>
              <div><strong>Education:</strong> {selectedApp.education}</div>
              <div style={{ gridColumn: '1 / -1' }}><strong>Address:</strong> {selectedApp.address}</div>
              <div style={{ gridColumn: '1 / -1' }}>
                <strong>Skills:</strong>
                <div className="tech-list" style={{ marginTop: '0.4rem' }}>
                  {normalizeArray(selectedApp.skills).map((s) => (
                    <span key={s} className="tech-chip">{s}</span>
                  ))}
                </div>
              </div>
              {selectedApp.coverLetter && (
                <div style={{ gridColumn: '1 / -1' }}>
                  <strong>Cover Note:</strong>
                  <p className="text-secondary" style={{ marginTop: '0.3rem' }}>{selectedApp.coverLetter}</p>
                </div>
              )}
            </div>

            <div>
              <strong style={{ display: 'block', marginBottom: '0.45rem', fontSize: '0.92rem' }}>
                Uploaded Documents (Protected Access)
              </strong>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.6rem' }}>
                {(selectedApp.documents || []).map((doc) => (
                  <Button
                    key={doc.id}
                    variant="secondary"
                    size="sm"
                    onClick={() => handleSecureDownload(doc)}
                  >
                    <Download size={14} /> Download {doc.documentType} ({doc.originalName})
                  </Button>
                ))}
              </div>
            </div>

            <form
              onSubmit={handleUpdateReview}
              style={{
                borderTop: '1px solid var(--color-border)',
                paddingTop: '1rem',
                display: 'grid',
                gap: '0.9rem',
              }}
            >
              <div className="form-field">
                <label className="form-label">Application Status</label>
                <select
                  className="form-select"
                  value={nextStatus}
                  onChange={(e) => setNextStatus(e.target.value)}
                >
                  {APP_STATUSES.map((st) => (
                    <option key={st} value={st}>{formatStatusLabel(st)}</option>
                  ))}
                </select>
              </div>
              <div className="form-field">
                <label className="form-label">HR Reviewer Notes</label>
                <textarea
                  className="form-textarea"
                  style={{ minHeight: '85px' }}
                  value={reviewerNotes}
                  onChange={(e) => setReviewerNotes(e.target.value)}
                  placeholder="Interview feedback or screening notes..."
                />
              </div>
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem' }}>
                <Button variant="secondary" onClick={() => setSelectedApp(null)}>Close</Button>
                <Button type="submit" variant="primary" disabled={saving}>
                  {saving ? 'Updating...' : 'Save Review Decision'}
                </Button>
              </div>
            </form>
          </div>
        )}
      </Modal>
    </div>
  );
}
