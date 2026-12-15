import { useEffect, useState } from 'react';
import { Plus, Pencil, Trash2, Eye, EyeOff } from 'lucide-react';
import { adminService } from '../../services/adminService.js';
import { getApiErrorMessage } from '../../services/api.js';
import Loading from '../../components/common/Loading.jsx';
import ErrorState from '../../components/common/ErrorState.jsx';
import Badge from '../../components/common/Badge.jsx';
import Button from '../../components/common/Button.jsx';
import Modal from '../../components/common/Modal.jsx';
import { formatDate } from '../../utils/formatters.js';

const EMPTY_ARTICLE = {
  title: '',
  summary: '',
  content: '',
  featuredImage: '',
  isPublished: true,
};

export default function PressReleasesManagementPage() {
  const [articles, setArticles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_ARTICLE);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState('');

  const load = async () => {
    setLoading(true);
    setError('');
    try {
      const data = await adminService.getPressReleases();
      setArticles(Array.isArray(data) ? data : []);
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
    setForm(EMPTY_ARTICLE);
    setFormError('');
    setModalOpen(true);
  };

  const openEdit = (article) => {
    setEditingId(article.id);
    setForm({
      title: article.title || '',
      summary: article.summary || '',
      content: article.content || '',
      featuredImage: article.featuredImage || '',
      isPublished: Boolean(article.isPublished),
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
        title: form.title.trim(),
        summary: form.summary.trim(),
        content: form.content.trim(),
        featuredImage: form.featuredImage.trim() || null,
        isPublished: form.isPublished,
      };
      if (editingId) {
        await adminService.updatePressRelease(editingId, payload);
      } else {
        await adminService.createPressRelease(payload);
      }
      setModalOpen(false);
      await load();
    } catch (err) {
      setFormError(getApiErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  const handleTogglePublish = async (article) => {
    await adminService.togglePressReleasePublish(article.id, !article.isPublished);
    await load();
  };

  const handleDelete = async (article) => {
    if (!window.confirm(`Delete press release "${article.title}"?`)) return;
    await adminService.deletePressRelease(article.id);
    await load();
  };

  if (loading) return <Loading message="Loading press releases..." />;
  if (error) return <ErrorState message={error} onRetry={load} />;

  return (
    <div>
      <div className="admin-page-header">
        <div>
          <h1 style={{ fontSize: '1.55rem' }}>Press Releases Management</h1>
          <p className="text-muted" style={{ fontSize: '0.92rem' }}>
            Create, edit, publish, and manage corporate news announcements.
          </p>
        </div>
        <Button variant="primary" size="sm" onClick={openCreate}>
          <Plus size={16} /> New Announcement
        </Button>
      </div>

      <div className="table-wrap">
        <table className="admin-table">
          <thead>
            <tr>
              <th>Headline</th>
              <th>Published Date</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {articles.map((article) => (
              <tr key={article.id}>
                <td>
                  <strong>{article.title}</strong>
                  <div className="text-muted" style={{ fontSize: '0.82rem', maxWidth: '460px' }}>
                    {article.summary}
                  </div>
                </td>
                <td>{formatDate(article.publishedAt || article.createdAt)}</td>
                <td>
                  <Badge variant={article.isPublished ? 'success' : 'warning'}>
                    {article.isPublished ? 'Published' : 'Draft'}
                  </Badge>
                </td>
                <td>
                  <div className="admin-actions">
                    <Button variant="secondary" size="sm" onClick={() => openEdit(article)}>
                      <Pencil size={14} /> Edit
                    </Button>
                    <Button variant="ghost" size="sm" onClick={() => handleTogglePublish(article)}>
                      {article.isPublished ? <EyeOff size={14} /> : <Eye size={14} />}
                      {article.isPublished ? 'Unpublish' : 'Publish'}
                    </Button>
                    <Button variant="ghost" size="sm" onClick={() => handleDelete(article)}>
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
        title={editingId ? 'Edit Press Release' : 'Create Press Release'}
      >
        <form onSubmit={handleSave} style={{ display: 'grid', gap: '1rem' }}>
          {formError && <div className="alert alert-danger">{formError}</div>}

          <div className="form-field">
            <label className="form-label">Headline *</label>
            <input
              type="text"
              className="form-input"
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              required
            />
          </div>

          <div className="form-field">
            <label className="form-label">Summary *</label>
            <textarea
              className="form-textarea"
              style={{ minHeight: '70px' }}
              value={form.summary}
              onChange={(e) => setForm({ ...form, summary: e.target.value })}
              required
            />
          </div>

          <div className="form-field">
            <label className="form-label">Full Article Content *</label>
            <textarea
              className="form-textarea"
              style={{ minHeight: '150px' }}
              value={form.content}
              onChange={(e) => setForm({ ...form, content: e.target.value })}
              required
            />
          </div>

          <div className="form-field">
            <label className="form-label">Featured Image URL (Optional)</label>
            <input
              type="text"
              className="form-input"
              value={form.featuredImage}
              onChange={(e) => setForm({ ...form, featuredImage: e.target.value })}
            />
          </div>

          <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.92rem' }}>
            <input
              type="checkbox"
              checked={form.isPublished}
              onChange={(e) => setForm({ ...form, isPublished: e.target.checked })}
            />
            Publish immediately
          </label>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem' }}>
            <Button variant="secondary" onClick={() => setModalOpen(false)}>Cancel</Button>
            <Button type="submit" variant="primary" disabled={saving}>
              {saving ? 'Saving...' : 'Save Press Release'}
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
