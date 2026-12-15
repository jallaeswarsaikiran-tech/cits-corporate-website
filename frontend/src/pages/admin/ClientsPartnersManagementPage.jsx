import { useEffect, useState } from 'react';
import { Plus, Pencil, Trash2 } from 'lucide-react';
import { adminService } from '../../services/adminService.js';
import { getApiErrorMessage } from '../../services/api.js';
import Loading from '../../components/common/Loading.jsx';
import ErrorState from '../../components/common/ErrorState.jsx';
import Badge from '../../components/common/Badge.jsx';
import Button from '../../components/common/Button.jsx';
import Modal from '../../components/common/Modal.jsx';
import { formatStatusLabel, getStatusVariant } from '../../utils/formatters.js';

const EMPTY_PARTNER = {
  name: '',
  type: 'CLIENT',
  category: '',
  description: '',
  websiteUrl: '',
  logoUrl: '',
  displayOrder: 0,
  isPublished: true,
};

export default function ClientsPartnersManagementPage() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_PARTNER);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState('');

  const load = async () => {
    setLoading(true);
    setError('');
    try {
      const data = await adminService.getClientsPartners();
      setItems(Array.isArray(data) ? data : []);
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
    setForm(EMPTY_PARTNER);
    setFormError('');
    setModalOpen(true);
  };

  const openEdit = (entry) => {
    setEditingId(entry.id);
    setForm({
      name: entry.name || '',
      type: entry.type || 'CLIENT',
      category: entry.category || '',
      description: entry.description || '',
      websiteUrl: entry.websiteUrl || '',
      logoUrl: entry.logoUrl || '',
      displayOrder: entry.displayOrder || 0,
      isPublished: Boolean(entry.isPublished),
    });
    setFormError('');
    setModalOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setFormError('');
    setSaving(true);
    try {
      const payload = {
        ...form,
        name: form.name.trim(),
        category: form.category.trim(),
        description: form.description.trim(),
        websiteUrl: form.websiteUrl.trim() || null,
        logoUrl: form.logoUrl.trim() || null,
        displayOrder: Number(form.displayOrder) || 0,
      };
      if (editingId) {
        await adminService.updateClientPartner(editingId, payload);
      } else {
        await adminService.createClientPartner(payload);
      }
      setModalOpen(false);
      await load();
    } catch (err) {
      setFormError(getApiErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (entry) => {
    if (!window.confirm(`Delete "${entry.name}"?`)) return;
    await adminService.deleteClientPartner(entry.id);
    await load();
  };

  if (loading) return <Loading message="Loading clients and partners..." />;
  if (error) return <ErrorState message={error} onRetry={load} />;

  return (
    <div>
      <div className="admin-page-header">
        <div>
          <h1 style={{ fontSize: '1.55rem' }}>Clients & Partners Management</h1>
          <p className="text-muted" style={{ fontSize: '0.92rem' }}>
            Manage enterprise clients, technology partners, categories, and links.
          </p>
        </div>
        <Button variant="primary" size="sm" onClick={openCreate}>
          <Plus size={16} /> Add Organization
        </Button>
      </div>

      <div className="table-wrap">
        <table className="admin-table">
          <thead>
            <tr>
              <th>Organization</th>
              <th>Type</th>
              <th>Category</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {items.map((entry) => (
              <tr key={entry.id}>
                <td>
                  <strong>{entry.name}</strong>
                  <div className="text-muted" style={{ fontSize: '0.82rem', maxWidth: '380px' }}>
                    {entry.description}
                  </div>
                </td>
                <td>
                  <Badge variant={getStatusVariant(entry.type)}>
                    {formatStatusLabel(entry.type)}
                  </Badge>
                </td>
                <td>{entry.category}</td>
                <td>
                  <Badge variant={entry.isPublished ? 'success' : 'warning'}>
                    {entry.isPublished ? 'Published' : 'Hidden'}
                  </Badge>
                </td>
                <td>
                  <div className="admin-actions">
                    <Button variant="secondary" size="sm" onClick={() => openEdit(entry)}>
                      <Pencil size={14} /> Edit
                    </Button>
                    <Button variant="ghost" size="sm" onClick={() => handleDelete(entry)}>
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
        title={editingId ? 'Edit Client / Partner' : 'Add Client / Partner'}
      >
        <form onSubmit={handleSave} style={{ display: 'grid', gap: '1rem' }}>
          {formError && <div className="alert alert-danger">{formError}</div>}

          <div className="form-grid">
            <div className="form-field">
              <label className="form-label">Organization Name *</label>
              <input
                type="text"
                className="form-input"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                required
              />
            </div>
            <div className="form-field">
              <label className="form-label">Type *</label>
              <select
                className="form-select"
                value={form.type}
                onChange={(e) => setForm({ ...form, type: e.target.value })}
              >
                <option value="CLIENT">Client</option>
                <option value="PARTNER">Partner</option>
              </select>
            </div>
          </div>

          <div className="form-grid">
            <div className="form-field">
              <label className="form-label">Category *</label>
              <input
                type="text"
                className="form-input"
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
                required
              />
            </div>
            <div className="form-field">
              <label className="form-label">Website URL</label>
              <input
                type="url"
                className="form-input"
                value={form.websiteUrl}
                onChange={(e) => setForm({ ...form, websiteUrl: e.target.value })}
                placeholder="https://example.com"
              />
            </div>
          </div>

          <div className="form-field">
            <label className="form-label">Collaboration Description *</label>
            <textarea
              className="form-textarea"
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              required
            />
          </div>

          <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.92rem' }}>
            <input
              type="checkbox"
              checked={form.isPublished}
              onChange={(e) => setForm({ ...form, isPublished: e.target.checked })}
            />
            Published
          </label>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem' }}>
            <Button variant="secondary" onClick={() => setModalOpen(false)}>Cancel</Button>
            <Button type="submit" variant="primary" disabled={saving}>
              {saving ? 'Saving...' : 'Save Organization'}
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
