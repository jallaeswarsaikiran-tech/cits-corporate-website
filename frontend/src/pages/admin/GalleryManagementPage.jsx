import { useEffect, useState } from 'react';
import { Plus, Pencil, Trash2 } from 'lucide-react';
import { adminService } from '../../services/adminService.js';
import { getApiErrorMessage } from '../../services/api.js';
import Loading from '../../components/common/Loading.jsx';
import ErrorState from '../../components/common/ErrorState.jsx';
import Badge from '../../components/common/Badge.jsx';
import Button from '../../components/common/Button.jsx';
import Modal from '../../components/common/Modal.jsx';
import MediaVisual from '../../components/common/MediaVisual.jsx';

const EMPTY_GALLERY = {
  title: '',
  category: '',
  caption: '',
  imageUrl: '',
  altText: '',
  displayOrder: 0,
  isPublished: true,
};

export default function GalleryManagementPage() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_GALLERY);
  const [file, setFile] = useState(null);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState('');

  const load = async () => {
    setLoading(true);
    setError('');
    try {
      const data = await adminService.getGallery();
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
    setForm(EMPTY_GALLERY);
    setFile(null);
    setFormError('');
    setModalOpen(true);
  };

  const openEdit = (item) => {
    setEditingId(item.id);
    setForm({
      title: item.title || '',
      category: item.category || '',
      caption: item.caption || '',
      imageUrl: item.imageUrl || '',
      altText: item.altText || '',
      displayOrder: item.displayOrder || 0,
      isPublished: Boolean(item.isPublished),
    });
    setFile(null);
    setFormError('');
    setModalOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setFormError('');
    const fd = new FormData();
    fd.append('title', form.title.trim());
    fd.append('category', form.category.trim());
    fd.append('caption', form.caption.trim());
    fd.append('altText', form.altText.trim() || form.title.trim());
    fd.append('displayOrder', String(Number(form.displayOrder) || 0));
    fd.append('isPublished', String(form.isPublished));
    if (file) {
      fd.append('image', file);
    } else if (form.imageUrl.trim()) {
      fd.append('imageUrl', form.imageUrl.trim());
    }

    setSaving(true);
    try {
      if (editingId) {
        await adminService.updateGalleryItem(editingId, fd);
      } else {
        await adminService.createGalleryItem(fd);
      }
      setModalOpen(false);
      await load();
    } catch (err) {
      setFormError(getApiErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (item) => {
    if (!window.confirm(`Delete gallery item "${item.title}"?`)) return;
    await adminService.deleteGalleryItem(item.id);
    await load();
  };

  if (loading) return <Loading message="Loading gallery items..." />;
  if (error) return <ErrorState message={error} onRetry={load} />;

  return (
    <div>
      <div className="admin-page-header">
        <div>
          <h1 style={{ fontSize: '1.55rem' }}>Gallery Management</h1>
          <p className="text-muted" style={{ fontSize: '0.92rem' }}>
            Upload images, organize categories, and manage public corporate media.
          </p>
        </div>
        <Button variant="primary" size="sm" onClick={openCreate}>
          <Plus size={16} /> Add Media
        </Button>
      </div>

      <div className="grid grid-3">
        {items.map((item, idx) => (
          <div key={item.id} className="card">
            <MediaVisual
              imageUrl={item.imageUrl}
              title={item.title}
              category={item.category}
              variantIndex={idx}
              height="160px"
            />
            <div className="card-body">
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                <Badge variant="primary">{item.category}</Badge>
                <Badge variant={item.isPublished ? 'success' : 'warning'}>
                  {item.isPublished ? 'Published' : 'Hidden'}
                </Badge>
              </div>
              <strong style={{ marginBottom: '0.3rem' }}>{item.title}</strong>
              <p className="text-muted" style={{ fontSize: '0.85rem', flex: 1 }}>{item.caption}</p>
            </div>
            <div className="card-footer" style={{ display: 'flex', justifyContent: 'space-between' }}>
              <Button variant="secondary" size="sm" onClick={() => openEdit(item)}>
                <Pencil size={14} /> Edit
              </Button>
              <Button variant="ghost" size="sm" onClick={() => handleDelete(item)}>
                <Trash2 size={14} /> Delete
              </Button>
            </div>
          </div>
        ))}
      </div>

      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingId ? 'Edit Gallery Media' : 'Add Gallery Media'}
      >
        <form onSubmit={handleSave} style={{ display: 'grid', gap: '1rem' }}>
          {formError && <div className="alert alert-danger">{formError}</div>}

          <div className="form-grid">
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
            <div className="form-field">
              <label className="form-label">Category *</label>
              <input
                type="text"
                className="form-input"
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
                placeholder="Infrastructure, Events, Team..."
                required
              />
            </div>
          </div>

          <div className="form-field">
            <label className="form-label">Upload Image File (PNG, JPG, WEBP)</label>
            <input
              type="file"
              accept=".png,.jpg,.jpeg,.webp"
              className="form-input"
              onChange={(e) => setFile(e.target.files?.[0] || null)}
            />
          </div>

          <div className="form-field">
            <label className="form-label">Or Image URL</label>
            <input
              type="text"
              className="form-input"
              value={form.imageUrl}
              onChange={(e) => setForm({ ...form, imageUrl: e.target.value })}
              placeholder="Optional external or relative image URL"
            />
          </div>

          <div className="form-field">
            <label className="form-label">Caption</label>
            <textarea
              className="form-textarea"
              style={{ minHeight: '75px' }}
              value={form.caption}
              onChange={(e) => setForm({ ...form, caption: e.target.value })}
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
              {saving ? 'Saving...' : 'Save Media'}
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
