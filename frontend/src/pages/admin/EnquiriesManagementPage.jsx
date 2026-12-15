import { useEffect, useState } from 'react';
import { Eye, Search, Trash2 } from 'lucide-react';
import { adminService } from '../../services/adminService.js';
import { getApiErrorMessage } from '../../services/api.js';
import Loading from '../../components/common/Loading.jsx';
import ErrorState from '../../components/common/ErrorState.jsx';
import EmptyState from '../../components/common/EmptyState.jsx';
import Badge from '../../components/common/Badge.jsx';
import Button from '../../components/common/Button.jsx';
import Modal from '../../components/common/Modal.jsx';
import { formatDate, formatStatusLabel, getStatusVariant } from '../../utils/formatters.js';

const ENQUIRY_STATUSES = ['NEW', 'IN_PROGRESS', 'RESOLVED', 'ARCHIVED'];

export default function EnquiriesManagementPage() {
  const [enquiries, setEnquiries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [search, setSearch] = useState('');
  const [selected, setSelected] = useState(null);
  const [nextStatus, setNextStatus] = useState('NEW');
  const [internalNotes, setInternalNotes] = useState('');
  const [saving, setSaving] = useState(false);

  const load = async () => {
    setLoading(true);
    setError('');
    try {
      const data = await adminService.getEnquiries({
        status: statusFilter,
        search: search.trim() || undefined,
      });
      setEnquiries(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(getApiErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [statusFilter]);

  const openDetail = (item) => {
    setSelected(item);
    setNextStatus(item.status);
    setInternalNotes(item.internalNotes || '');
  };

  const handleSaveUpdate = async (e) => {
    e.preventDefault();
    if (!selected) return;
    setSaving(true);
    try {
      const updated = await adminService.updateEnquiry(selected.id, {
        status: nextStatus,
        internalNotes,
        assignToSelf: true,
      });
      setSelected(updated);
      await load();
    } catch (err) {
      alert(getApiErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (item) => {
    if (!window.confirm(`Delete enquiry from "${item.fullName}"?`)) return;
    await adminService.deleteEnquiry(item.id);
    await load();
  };

  if (loading) return <Loading message="Loading client enquiries..." />;
  if (error) return <ErrorState message={error} onRetry={load} />;

  return (
    <div>
      <div className="admin-page-header">
        <div>
          <h1 style={{ fontSize: '1.55rem' }}>Client Enquiries Management</h1>
          <p className="text-muted" style={{ fontSize: '0.92rem' }}>
            Review incoming business enquiries, update follow-up status, and maintain internal notes.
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
                placeholder="Search contact, company, or subject..."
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
            {ENQUIRY_STATUSES.map((st) => (
              <option key={st} value={st}>{formatStatusLabel(st)}</option>
            ))}
          </select>
        </div>
      </div>

      {enquiries.length === 0 ? (
        <EmptyState
          title="No enquiries found"
          message="No client enquiries match the current filter or search query."
        />
      ) : (
        <div className="table-wrap">
          <table className="admin-table">
            <thead>
              <tr>
                <th>Contact</th>
                <th>Company</th>
                <th>Subject</th>
                <th>Status</th>
                <th>Received</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {enquiries.map((enq) => (
                <tr key={enq.id}>
                  <td>
                    <strong>{enq.fullName}</strong>
                    <div className="text-muted" style={{ fontSize: '0.82rem' }}>{enq.email}</div>
                  </td>
                  <td>{enq.company || '—'}</td>
                  <td>{enq.subject}</td>
                  <td>
                    <Badge variant={getStatusVariant(enq.status)}>
                      {formatStatusLabel(enq.status)}
                    </Badge>
                  </td>
                  <td>{formatDate(enq.createdAt)}</td>
                  <td>
                    <div className="admin-actions">
                      <Button variant="secondary" size="sm" onClick={() => openDetail(enq)}>
                        <Eye size={14} /> Manage
                      </Button>
                      <Button variant="ghost" size="sm" onClick={() => handleDelete(enq)}>
                        <Trash2 size={14} />
                      </Button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <Modal
        isOpen={Boolean(selected)}
        onClose={() => setSelected(null)}
        title={selected ? `Enquiry: ${selected.subject}` : 'Enquiry Details'}
      >
        {selected && (
          <div style={{ display: 'grid', gap: '1.15rem' }}>
            <div className="form-grid" style={{ fontSize: '0.92rem' }}>
              <div><strong>From:</strong> {selected.fullName}</div>
              <div><strong>Email:</strong> {selected.email}</div>
              <div><strong>Phone:</strong> {selected.phone || '—'}</div>
              <div><strong>Company:</strong> {selected.company || '—'}</div>
            </div>

            <div
              style={{
                backgroundColor: 'var(--color-surface-alt)',
                border: '1px solid var(--color-border)',
                borderRadius: 'var(--radius-md)',
                padding: '1rem',
              }}
            >
              <strong style={{ display: 'block', marginBottom: '0.4rem', fontSize: '0.86rem' }}>
                Client Message
              </strong>
              <p className="text-secondary" style={{ whiteSpace: 'pre-line', fontSize: '0.94rem' }}>
                {selected.message}
              </p>
            </div>

            <form
              onSubmit={handleSaveUpdate}
              style={{
                borderTop: '1px solid var(--color-border)',
                paddingTop: '1rem',
                display: 'grid',
                gap: '0.9rem',
              }}
            >
              <div className="form-field">
                <label className="form-label">Enquiry Status</label>
                <select
                  className="form-select"
                  value={nextStatus}
                  onChange={(e) => setNextStatus(e.target.value)}
                >
                  {ENQUIRY_STATUSES.map((st) => (
                    <option key={st} value={st}>{formatStatusLabel(st)}</option>
                  ))}
                </select>
              </div>
              <div className="form-field">
                <label className="form-label">Internal Follow-Up Notes</label>
                <textarea
                  className="form-textarea"
                  style={{ minHeight: '95px' }}
                  value={internalNotes}
                  onChange={(e) => setInternalNotes(e.target.value)}
                  placeholder="Record call outcomes, proposal links, or assigned architect notes..."
                />
              </div>
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem' }}>
                <Button variant="secondary" onClick={() => setSelected(null)}>Close</Button>
                <Button type="submit" variant="primary" disabled={saving}>
                  {saving ? 'Saving...' : 'Save Update'}
                </Button>
              </div>
            </form>
          </div>
        )}
      </Modal>
    </div>
  );
}
