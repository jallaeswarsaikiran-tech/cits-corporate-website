import { useEffect, useState } from 'react';
import { Plus, Pencil, Trash2 } from 'lucide-react';
import { adminService } from '../../services/adminService.js';
import { getApiErrorMessage } from '../../services/api.js';
import Loading from '../../components/common/Loading.jsx';
import ErrorState from '../../components/common/ErrorState.jsx';
import Badge from '../../components/common/Badge.jsx';
import Button from '../../components/common/Button.jsx';
import Modal from '../../components/common/Modal.jsx';
import { formatStatusLabel, getStatusVariant, normalizeArray } from '../../utils/formatters.js';

const EMPTY_PROJECT = {
  title: '',
  category: '',
  clientName: '',
  description: '',
  technologiesText: '',
  pipelineStatus: 'PLANNING',
  isFeatured: false,
  isPublished: true,
};

const PIPELINE_STATUSES = ['PLANNING', 'IN_PROGRESS', 'COMPLETED', 'ON_HOLD'];

export default function ProjectsManagementPage() {
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_PROJECT);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState('');

  const load = async () => {
    setLoading(true);
    setError('');
    try {
      const data = await adminService.getProjects();
      setProjects(Array.isArray(data) ? data : []);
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
    setForm(EMPTY_PROJECT);
    setFormError('');
    setModalOpen(true);
  };

  const openEdit = (proj) => {
    setEditingId(proj.id);
    setForm({
      title: proj.title || '',
      category: proj.category || '',
      clientName: proj.clientName || '',
      description: proj.description || '',
      technologiesText: normalizeArray(proj.technologies).join(', '),
      pipelineStatus: proj.pipelineStatus || 'PLANNING',
      isFeatured: Boolean(proj.isFeatured),
      isPublished: Boolean(proj.isPublished),
    });
    setFormError('');
    setModalOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setFormError('');
    const payload = {
      title: form.title.trim(),
      category: form.category.trim(),
      clientName: form.clientName.trim(),
      description: form.description.trim(),
      technologies: form.technologiesText
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
      pipelineStatus: form.pipelineStatus,
      isFeatured: form.isFeatured,
      isPublished: form.isPublished,
    };

    setSaving(true);
    try {
      if (editingId) {
        await adminService.updateProject(editingId, payload);
      } else {
        await adminService.createProject(payload);
      }
      setModalOpen(false);
      await load();
    } catch (err) {
      setFormError(getApiErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  const handleStatusChange = async (proj, pipelineStatus) => {
    await adminService.updateProjectStatus(proj.id, pipelineStatus);
    await load();
  };

  const handleDelete = async (proj) => {
    if (!window.confirm(`Delete project "${proj.title}"?`)) return;
    await adminService.deleteProject(proj.id);
    await load();
  };

  if (loading) return <Loading message="Loading projects..." />;
  if (error) return <ErrorState message={error} onRetry={load} />;

  return (
    <div>
      <div className="admin-page-header">
        <div>
          <h1 style={{ fontSize: '1.55rem' }}>Projects Management</h1>
          <p className="text-muted" style={{ fontSize: '0.92rem' }}>
            Manage portfolio projects, featured flags, and delivery pipeline status.
          </p>
        </div>
        <Button variant="primary" size="sm" onClick={openCreate}>
          <Plus size={16} /> Add Project
        </Button>
      </div>

      <div className="table-wrap">
        <table className="admin-table">
          <thead>
            <tr>
              <th>Project</th>
              <th>Category</th>
              <th>Pipeline Status</th>
              <th>Visibility</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {projects.map((proj) => (
              <tr key={proj.id}>
                <td>
                  <strong>{proj.title}</strong>
                  <div className="text-muted" style={{ fontSize: '0.82rem' }}>
                    {proj.clientName || 'Internal / Enterprise'}
                  </div>
                </td>
                <td>{proj.category}</td>
                <td>
                  <select
                    className="form-select"
                    style={{ width: 'auto', padding: '0.35rem 0.6rem', fontSize: '0.84rem' }}
                    value={proj.pipelineStatus}
                    onChange={(e) => handleStatusChange(proj, e.target.value)}
                    aria-label={`Pipeline status for ${proj.title}`}
                  >
                    {PIPELINE_STATUSES.map((st) => (
                      <option key={st} value={st}>{formatStatusLabel(st)}</option>
                    ))}
                  </select>
                </td>
                <td>
                  <div style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap' }}>
                    <Badge variant={getStatusVariant(proj.isPublished ? 'COMPLETED' : 'PENDING')}>
                      {proj.isPublished ? 'Published' : 'Hidden'}
                    </Badge>
                    {proj.isFeatured && <Badge variant="primary">Featured</Badge>}
                  </div>
                </td>
                <td>
                  <div className="admin-actions">
                    <Button variant="secondary" size="sm" onClick={() => openEdit(proj)}>
                      <Pencil size={14} /> Edit
                    </Button>
                    <Button variant="ghost" size="sm" onClick={() => handleDelete(proj)}>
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
        title={editingId ? 'Edit Project' : 'Create Project'}
      >
        <form onSubmit={handleSave} style={{ display: 'grid', gap: '1rem' }}>
          {formError && <div className="alert alert-danger">{formError}</div>}

          <div className="form-field">
            <label className="form-label">Project Title *</label>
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
              <label className="form-label">Category *</label>
              <input
                type="text"
                className="form-input"
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
                placeholder="Cloud Migration, Cybersecurity..."
                required
              />
            </div>
            <div className="form-field">
              <label className="form-label">Client Name</label>
              <input
                type="text"
                className="form-input"
                value={form.clientName}
                onChange={(e) => setForm({ ...form, clientName: e.target.value })}
              />
            </div>
          </div>

          <div className="form-field">
            <label className="form-label">Pipeline Status</label>
            <select
              className="form-select"
              value={form.pipelineStatus}
              onChange={(e) => setForm({ ...form, pipelineStatus: e.target.value })}
            >
              {PIPELINE_STATUSES.map((st) => (
                <option key={st} value={st}>{formatStatusLabel(st)}</option>
              ))}
            </select>
          </div>

          <div className="form-field">
            <label className="form-label">Description *</label>
            <textarea
              className="form-textarea"
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              required
            />
          </div>

          <div className="form-field">
            <label className="form-label">Technologies (comma-separated)</label>
            <input
              type="text"
              className="form-input"
              value={form.technologiesText}
              onChange={(e) => setForm({ ...form, technologiesText: e.target.value })}
            />
          </div>

          <div style={{ display: 'flex', gap: '1.5rem', flexWrap: 'wrap' }}>
            <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.92rem' }}>
              <input
                type="checkbox"
                checked={form.isFeatured}
                onChange={(e) => setForm({ ...form, isFeatured: e.target.checked })}
              />
              Feature on Home page
            </label>
            <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.92rem' }}>
              <input
                type="checkbox"
                checked={form.isPublished}
                onChange={(e) => setForm({ ...form, isPublished: e.target.checked })}
              />
              Published
            </label>
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem' }}>
            <Button variant="secondary" onClick={() => setModalOpen(false)}>Cancel</Button>
            <Button type="submit" variant="primary" disabled={saving}>
              {saving ? 'Saving...' : 'Save Project'}
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
