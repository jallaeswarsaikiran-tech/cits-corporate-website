import { useEffect, useState } from 'react';
import { Plus, Pencil, Trash2, Eye, EyeOff } from 'lucide-react';
import { adminService } from '../../services/adminService.js';
import { getApiErrorMessage } from '../../services/api.js';
import Loading from '../../components/common/Loading.jsx';
import ErrorState from '../../components/common/ErrorState.jsx';
import Badge from '../../components/common/Badge.jsx';
import Button from '../../components/common/Button.jsx';
import Modal from '../../components/common/Modal.jsx';
import { normalizeArray } from '../../utils/formatters.js';

const EMPTY_FORM = {
  title: '',
  shortDescription: '',
  fullDescription: '',
  iconName: 'cloud',
  technologiesText: '',
  displayOrder: 0,
  isPublished: true,
};

export default function ServicesManagementPage() {
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState('');

  const load = async () => {
    setLoading(true);
    setError('');
    try {
      const data = await adminService.getServices();
      setServices(Array.isArray(data) ? data : []);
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
    setForm(EMPTY_FORM);
    setFormError('');
    setModalOpen(true);
  };

  const openEdit = (svc) => {
    setEditingId(svc.id);
    setForm({
      title: svc.title || '',
      shortDescription: svc.shortDescription || '',
      fullDescription: svc.fullDescription || '',
      iconName: svc.iconName || 'cloud',
      technologiesText: normalizeArray(svc.technologies).join(', '),
      displayOrder: svc.displayOrder || 0,
      isPublished: Boolean(svc.isPublished),
    });
    setFormError('');
    setModalOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setFormError('');
    const payload = {
      title: form.title.trim(),
      shortDescription: form.shortDescription.trim(),
      fullDescription: form.fullDescription.trim(),
      iconName: form.iconName,
      technologies: form.technologiesText
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
      displayOrder: Number(form.displayOrder) || 0,
      isPublished: form.isPublished,
    };

    setSaving(true);
    try {
      if (editingId) {
        await adminService.updateService(editingId, payload);
      } else {
        await adminService.createService(payload);
      }
      setModalOpen(false);
      await load();
    } catch (err) {
      setFormError(getApiErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  const handleTogglePublish = async (svc) => {
    await adminService.toggleServicePublish(svc.id, !svc.isPublished);
    await load();
  };

  const handleDelete = async (svc) => {
    if (!window.confirm(`Delete service "${svc.title}"?`)) return;
    await adminService.deleteService(svc.id);
    await load();
  };

  if (loading) return <Loading message="Loading services..." />;
  if (error) return <ErrorState message={error} onRetry={load} />;

  return (
    <div>
      <div className="admin-page-header">
        <div>
          <h1 style={{ fontSize: '1.55rem' }}>Services Management</h1>
          <p className="text-muted" style={{ fontSize: '0.92rem' }}>
            Create, edit, publish, or remove IT services displayed on the corporate site.
          </p>
        </div>
        <Button variant="primary" size="sm" onClick={openCreate}>
          <Plus size={16} /> Add Service
        </Button>
      </div>

      <div className="table-wrap">
        <table className="admin-table">
          <thead>
            <tr>
              <th>Service</th>
              <th>Technologies</th>
              <th>Order</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {services.map((svc) => (
              <tr key={svc.id}>
                <td>
                  <strong>{svc.title}</strong>
                  <div className="text-muted" style={{ fontSize: '0.82rem', maxWidth: '380px' }}>
                    {svc.shortDescription}
                  </div>
                </td>
                <td>
                  <div className="tech-list">
                    {normalizeArray(svc.technologies).map((t) => (
                      <span key={t} className="tech-chip">{t}</span>
                    ))}
                  </div>
                </td>
                <td>{svc.displayOrder}</td>
                <td>
                  <Badge variant={svc.isPublished ? 'success' : 'warning'}>
                    {svc.isPublished ? 'Published' : 'Draft'}
                  </Badge>
                </td>
                <td>
                  <div className="admin-actions">
                    <Button variant="secondary" size="sm" onClick={() => openEdit(svc)}>
                      <Pencil size={14} /> Edit
                    </Button>
                    <Button variant="ghost" size="sm" onClick={() => handleTogglePublish(svc)}>
                      {svc.isPublished ? <EyeOff size={14} /> : <Eye size={14} />}
                      {svc.isPublished ? 'Unpublish' : 'Publish'}
                    </Button>
                    <Button variant="ghost" size="sm" onClick={() => handleDelete(svc)}>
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
        title={editingId ? 'Edit Service' : 'Create Service'}
      >
        <form onSubmit={handleSave} style={{ display: 'grid', gap: '1rem' }}>
          {formError && <div className="alert alert-danger">{formError}</div>}

          <div className="form-field">
            <label className="form-label">Title *</label>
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
              <label className="form-label">Icon</label>
              <select
                className="form-select"
                value={form.iconName}
                onChange={(e) => setForm({ ...form, iconName: e.target.value })}
              >
                {['cloud', 'server', 'shield', 'code', 'database', 'workflow', 'cpu', 'network', 'layers', 'globe'].map((icon) => (
                  <option key={icon} value={icon}>{icon}</option>
                ))}
              </select>
            </div>
            <div className="form-field">
              <label className="form-label">Display Order</label>
              <input
                type="number"
                className="form-input"
                value={form.displayOrder}
                onChange={(e) => setForm({ ...form, displayOrder: e.target.value })}
              />
            </div>
          </div>

          <div className="form-field">
            <label className="form-label">Short Description *</label>
            <textarea
              className="form-textarea"
              style={{ minHeight: '75px' }}
              value={form.shortDescription}
              onChange={(e) => setForm({ ...form, shortDescription: e.target.value })}
              required
            />
          </div>

          <div className="form-field">
            <label className="form-label">Full Description</label>
            <textarea
              className="form-textarea"
              value={form.fullDescription}
              onChange={(e) => setForm({ ...form, fullDescription: e.target.value })}
            />
          </div>

          <div className="form-field">
            <label className="form-label">Technologies (comma-separated)</label>
            <input
              type="text"
              className="form-input"
              value={form.technologiesText}
              onChange={(e) => setForm({ ...form, technologiesText: e.target.value })}
              placeholder="Kubernetes, Terraform, MySQL"
            />
          </div>

          <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.92rem' }}>
            <input
              type="checkbox"
              checked={form.isPublished}
              onChange={(e) => setForm({ ...form, isPublished: e.target.checked })}
            />
            Publish immediately on public website
          </label>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem' }}>
            <Button variant="secondary" onClick={() => setModalOpen(false)}>Cancel</Button>
            <Button type="submit" variant="primary" disabled={saving}>
              {saving ? 'Saving...' : 'Save Service'}
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
