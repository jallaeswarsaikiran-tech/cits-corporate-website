import { useEffect, useState } from 'react';
import { Save, CheckCircle2, AlertCircle } from 'lucide-react';
import { adminService } from '../../services/adminService.js';
import { getApiErrorMessage } from '../../services/api.js';
import Loading from '../../components/common/Loading.jsx';
import ErrorState from '../../components/common/ErrorState.jsx';
import Card, { CardBody } from '../../components/common/Card.jsx';
import Button from '../../components/common/Button.jsx';

export default function ContentManagementPage() {
  const [sections, setSections] = useState([]);
  const [activeKey, setActiveKey] = useState('home');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  const [statusMsg, setStatusMsg] = useState('');
  const [saveError, setSaveError] = useState('');

  const [form, setForm] = useState({
    title: '',
    subtitle: '',
    body: '',
    metadataText: '{}',
  });

  const loadContent = async () => {
    setLoading(true);
    setError('');
    try {
      const list = await adminService.getContent();
      setSections(list);
      const initial = list.find((s) => s.sectionKey === activeKey) || list[0];
      if (initial) {
        setActiveKey(initial.sectionKey);
        setForm({
          title: initial.title || '',
          subtitle: initial.subtitle || '',
          body: initial.body || '',
          metadataText: JSON.stringify(initial.metadata || {}, null, 2),
        });
      }
    } catch (err) {
      setError(getApiErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadContent();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleSelectSection = (key) => {
    setActiveKey(key);
    setStatusMsg('');
    setSaveError('');
    const found = sections.find((s) => s.sectionKey === key);
    if (found) {
      setForm({
        title: found.title || '',
        subtitle: found.subtitle || '',
        body: found.body || '',
        metadataText: JSON.stringify(found.metadata || {}, null, 2),
      });
    }
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setStatusMsg('');
    setSaveError('');

    let parsedMeta;
    try {
      parsedMeta = JSON.parse(form.metadataText || '{}');
    } catch {
      setSaveError('Structured Metadata must be valid JSON.');
      return;
    }

    setSaving(true);
    try {
      const updated = await adminService.updateContent(activeKey, {
        title: form.title,
        subtitle: form.subtitle,
        body: form.body,
        metadata: parsedMeta,
      });
      setSections((prev) =>
        prev.map((s) => (s.sectionKey === activeKey ? updated : s))
      );
      setStatusMsg(`Updated '${activeKey}' content in MySQL. Public pages reflect these changes immediately.`);
    } catch (err) {
      setSaveError(getApiErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <Loading message="Loading corporate content sections..." />;
  if (error) return <ErrorState message={error} onRetry={loadContent} />;

  return (
    <div>
      <div className="admin-page-header">
        <div>
          <h1 style={{ fontSize: '1.55rem' }}>Company Content Management</h1>
          <p className="text-muted" style={{ fontSize: '0.92rem' }}>
            Edit Homepage, About Us, and Contact corporate information dynamically.
          </p>
        </div>
      </div>

      <div className="filter-pills" style={{ marginBottom: '1.5rem' }}>
        {sections.map((sec) => (
          <button
            key={sec.sectionKey}
            type="button"
            className={`filter-pill ${activeKey === sec.sectionKey ? 'active' : ''}`}
            onClick={() => handleSelectSection(sec.sectionKey)}
          >
            {sec.sectionKey.toUpperCase()}
          </button>
        ))}
      </div>

      <Card hover={false}>
        <CardBody>
          {statusMsg && (
            <div className="alert alert-success" style={{ marginBottom: '1.25rem' }}>
              <CheckCircle2 size={18} />
              <span>{statusMsg}</span>
            </div>
          )}
          {saveError && (
            <div className="alert alert-danger" style={{ marginBottom: '1.25rem' }}>
              <AlertCircle size={18} />
              <span>{saveError}</span>
            </div>
          )}

          <form onSubmit={handleSave} style={{ display: 'grid', gap: '1rem' }}>
            <div className="form-field">
              <label className="form-label" htmlFor="cmsTitle">Headline / Title</label>
              <input
                id="cmsTitle"
                type="text"
                className="form-input"
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                required
              />
            </div>

            <div className="form-field">
              <label className="form-label" htmlFor="cmsSubtitle">Subtitle</label>
              <textarea
                id="cmsSubtitle"
                className="form-textarea"
                style={{ minHeight: '80px' }}
                value={form.subtitle}
                onChange={(e) => setForm({ ...form, subtitle: e.target.value })}
              />
            </div>

            <div className="form-field">
              <label className="form-label" htmlFor="cmsBody">Primary Body Text</label>
              <textarea
                id="cmsBody"
                className="form-textarea"
                style={{ minHeight: '100px' }}
                value={form.body}
                onChange={(e) => setForm({ ...form, body: e.target.value })}
              />
            </div>

            <div className="form-field">
              <label className="form-label" htmlFor="cmsMeta">
                Section Structured Data (Mission, Vision, Metrics, Contact Details JSON)
              </label>
              <textarea
                id="cmsMeta"
                className="form-textarea"
                style={{ minHeight: '220px', fontFamily: 'monospace', fontSize: '0.85rem' }}
                value={form.metadataText}
                onChange={(e) => setForm({ ...form, metadataText: e.target.value })}
              />
            </div>

            <div>
              <Button type="submit" variant="primary" disabled={saving}>
                <Save size={16} /> {saving ? 'Saving Changes...' : 'Save Content Section'}
              </Button>
            </div>
          </form>
        </CardBody>
      </Card>
    </div>
  );
}
