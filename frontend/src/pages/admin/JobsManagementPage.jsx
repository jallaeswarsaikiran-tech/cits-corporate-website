import { useEffect, useState } from 'react';
import { Plus, Pencil, Trash2, Lock, Unlock } from 'lucide-react';
import { adminService } from '../../services/adminService.js';
import { getApiErrorMessage } from '../../services/api.js';
import Loading from '../../components/common/Loading.jsx';
import ErrorState from '../../components/common/ErrorState.jsx';
import Badge from '../../components/common/Badge.jsx';
import Button from '../../components/common/Button.jsx';
import Modal from '../../components/common/Modal.jsx';
import { formatStatusLabel, normalizeArray } from '../../utils/formatters.js';

const EMPTY_JOB = {
  title: '',
  department: '',
  location: '',
  employmentType: 'FULL_TIME',
  experienceLevel: '',
  description: '',
  requirementsText: '',
  responsibilitiesText: '',
  isOpen: true,
};

export default function JobsManagementPage() {
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_JOB);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState('');

  const load = async () => {
    setLoading(true);
    setError('');
    try {
      const data = await adminService.getJobs();
      setJobs(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(getApiErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const openCreate = () => {
    setEditingId(null);
    setForm(EMPTY_JOB);
    setFormError('');
    setModalOpen(true);
  };

  const openEdit = (job) => {
    setEditingId(job.id);
    setForm({
      title: job.title || '',
      department: job.department || '',
      location: job.location || '',
      employmentType: job.employmentType || 'FULL_TIME',
      experienceLevel: job.experienceLevel || '',
      description: job.description || '',
      requirementsText: normalizeArray(job.requirements).join('\n'),
      responsibilitiesText: normalizeArray(job.responsibilities).join('\n'),
      isOpen: Boolean(job.isOpen),
    });
    setFormError('');
    setModalOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setFormError('');
    const payload = {
      title: form.title.trim(),
      department: form.department.trim(),
      location: form.location.trim(),
      employmentType: form.employmentType,
      experienceLevel: form.experienceLevel.trim(),
      description: form.description.trim(),
      requirements: form.requirementsText
        .split('\n')
        .map((s) => s.trim())
        .filter(Boolean),
      responsibilities: form.responsibilitiesText
        .split('\n')
        .map((s) => s.trim())
        .filter(Boolean),
      isOpen: form.isOpen,
    };

    setSaving(true);
    try {
      if (editingId) {
        await adminService.updateJob(editingId, payload);
      } else {
        await adminService.createJob(payload);
      }
      setModalOpen(false);
      await load();
    } catch (err) {
      setFormError(getApiErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  const handleToggleOpen = async (job) => {
    await adminService.toggleJobOpen(job.id, !job.isOpen);
    await load();
  };

  const handleDelete = async (job) => {
    if (!window.confirm(`Delete job "${job.title}"?`)) return;
    try {
      await adminService.deleteJob(job.id);
      await load();
    } catch (err) {
      alert(getApiErrorMessage(err));
    }
  };

  if (loading) return <Loading message="Loading job openings..." />;
  if (error) return <ErrorState message={error} onRetry={load} />;

  return (
    <div>
      <div className="admin-page-header">
        <div>
          <h1 style={{ fontSize: '1.55rem' }}>Careers & Job Openings</h1>
          <p className="text-muted" style={{ fontSize: '0.92rem' }}>
            Create, edit, open, or close career positions listed on the Careers and Apply pages.
          </p>
        </div>
        <Button variant="primary" size="sm" onClick={openCreate}>
          <Plus size={16} /> Post Job Opening
        </Button>
      </div>

      <div className="table-wrap">
        <table className="admin-table">
          <thead>
            <tr>
              <th>Role</th>
              <th>Department & Location</th>
              <th>Type</th>
              <th>Applicants</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {jobs.map((job) => (
              <tr key={job.id}>
                <td>
                  <strong>{job.title}</strong>
                  <div className="text-muted" style={{ fontSize: '0.82rem' }}>
                    {job.experienceLevel || 'Not specified'}
                  </div>
                </td>
                <td>
                  <div>{job.department}</div>
                  <div className="text-muted" style={{ fontSize: '0.82rem' }}>{job.location}</div>
                </td>
                <td>{formatStatusLabel(job.employmentType)}</td>
                <td>
                  <Badge variant="neutral">{job._count?.applications ?? 0}</Badge>
                </td>
                <td>
                  <Badge variant={job.isOpen ? 'success' : 'danger'}>
                    {job.isOpen ? 'Open' : 'Closed'}
                  </Badge>
                </td>
                <td>
                  <div className="admin-actions">
                    <Button variant="secondary" size="sm" onClick={() => openEdit(job)}>
                      <Pencil size={14} /> Edit
                    </Button>
                    <Button variant="ghost" size="sm" onClick={() => handleToggleOpen(job)}>
                      {job.isOpen ? <Lock size={14} /> : <Unlock size={14} />}
                      {job.isOpen ? 'Close' : 'Reopen'}
                    </Button>
                    <Button variant="ghost" size="sm" onClick={() => handleDelete(job)}>
                      <Trash2 size={14} />
                    </Button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingId ? 'Edit Job Opening' : 'Post New Job Opening'}
      >
        <form onSubmit={handleSave} style={{ display: 'grid', gap: '1rem' }}>
          {formError && <div className="alert alert-danger">{formError}</div>}

          <div className="form-field">
            <label className="form-label">Job Title *</label>
            <input
              type="text"
              className="form-input"
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              required
            />
          </div>

          <div className="form-grid">
            <div className="form-field">
              <label className="form-label">Department *</label>
              <input
                type="text"
                className="form-input"
                value={form.department}
                onChange={(e) => setForm({ ...form, department: e.target.value })}
                required
              />
            </div>
            <div className="form-field">
              <label className="form-label">Location *</label>
              <input
                type="text"
                className="form-input"
                value={form.location}
                onChange={(e) => setForm({ ...form, location: e.target.value })}
                required
              />
            </div>
          </div>

          <div className="form-grid">
            <div className="form-field">
              <label className="form-label">Employment Type</label>
              <select
                className="form-select"
                value={form.employmentType}
                onChange={(e) => setForm({ ...form, employmentType: e.target.value })}
              >
                <option value="FULL_TIME">Full Time</option>
                <option value="PART_TIME">Part Time</option>
                <option value="CONTRACT">Contract</option>
                <option value="INTERNSHIP">Internship</option>
              </select>
            </div>
            <div className="form-field">
              <label className="form-label">Experience Level</label>
              <input
                type="text"
                className="form-input"
                value={form.experienceLevel}
                onChange={(e) => setForm({ ...form, experienceLevel: e.target.value })}
                placeholder="e.g., 2–5 Years or Fresher"
              />
            </div>
          </div>

          <div className="form-field">
            <label className="form-label">Role Description *</label>
            <textarea
              className="form-textarea"
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              required
            />
          </div>

          <div className="form-field">
            <label className="form-label">Requirements (one per line)</label>
            <textarea
              className="form-textarea"
              value={form.requirementsText}
              onChange={(e) => setForm({ ...form, requirementsText: e.target.value })}
            />
          </div>

          <div className="form-field">
            <label className="form-label">Responsibilities (one per line)</label>
            <textarea
              className="form-textarea"
              value={form.responsibilitiesText}
              onChange={(e) => setForm({ ...form, responsibilitiesText: e.target.value })}
            />
          </div>

          <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.92rem' }}>
            <input
              type="checkbox"
              checked={form.isOpen}
              onChange={(e) => setForm({ ...form, isOpen: e.target.checked })}
            />
            Accepting applications (Open)
          </label>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem' }}>
            <Button variant="secondary" onClick={() => setModalOpen(false)}>Cancel</Button>
            <Button type="submit" variant="primary" disabled={saving}>
              {saving ? 'Saving...' : 'Save Job'}
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
