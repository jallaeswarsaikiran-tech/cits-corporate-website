import { useEffect, useState } from 'react';
import { Plus, Pencil, ShieldCheck, ShieldOff } from 'lucide-react';
import { adminService } from '../../services/adminService.js';
import { getApiErrorMessage } from '../../services/api.js';
import Loading from '../../components/common/Loading.jsx';
import ErrorState from '../../components/common/ErrorState.jsx';
import Badge from '../../components/common/Badge.jsx';
import Button from '../../components/common/Button.jsx';
import Modal from '../../components/common/Modal.jsx';
import Card, { CardBody } from '../../components/common/Card.jsx';
import { formatDate } from '../../utils/formatters.js';

const ALL_ROLES = ['SUPER_ADMIN', 'CONTENT_MANAGER', 'HR_MANAGER', 'ENQUIRY_MANAGER'];

export default function AdminUsersManagementPage() {
  const [users, setUsers] = useState([]);
  const [roles, setRoles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingUser, setEditingUser] = useState(null);
  const [form, setForm] = useState({
    fullName: '',
    email: '',
    department: '',
    password: '',
    roles: ['CONTENT_MANAGER'],
  });
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState('');

  const load = async () => {
    setLoading(true);
    setError('');
    try {
      const [usersData, rolesData] = await Promise.all([
        adminService.getAdminUsers(),
        adminService.getRoles(),
      ]);
      setUsers(Array.isArray(usersData) ? usersData : []);
      setRoles(Array.isArray(rolesData) ? rolesData : []);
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
    setEditingUser(null);
    setForm({
      fullName: '',
      email: '',
      department: '',
      password: '',
      roles: ['CONTENT_MANAGER'],
    });
    setFormError('');
    setModalOpen(true);
  };

  const openEdit = (user) => {
    setEditingUser(user);
    setForm({
      fullName: user.fullName || '',
      email: user.email || '',
      department: user.department || '',
      password: '',
      roles: user.roles || [],
    });
    setFormError('');
    setModalOpen(true);
  };

  const toggleRoleInForm = (roleName) => {
    setForm((prev) => {
      const exists = prev.roles.includes(roleName);
      const nextRoles = exists
        ? prev.roles.filter((r) => r !== roleName)
        : [...prev.roles, roleName];
      return { ...prev, roles: nextRoles };
    });
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setFormError('');
    if (form.roles.length === 0) {
      setFormError('Assign at least one role.');
      return;
    }

    setSaving(true);
    try {
      if (editingUser) {
        await adminService.updateAdminUser(editingUser.id, {
          fullName: form.fullName.trim(),
          department: form.department.trim(),
          roles: form.roles,
          ...(form.password ? { password: form.password } : {}),
        });
      } else {
        await adminService.createAdminUser({
          fullName: form.fullName.trim(),
          email: form.email.trim(),
          department: form.department.trim(),
          password: form.password,
          roles: form.roles,
        });
      }
      setModalOpen(false);
      await load();
    } catch (err) {
      setFormError(getApiErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  const handleToggleDisable = async (user) => {
    try {
      await adminService.updateAdminUser(user.id, { isDisabled: !user.isDisabled });
      await load();
    } catch (err) {
      alert(getApiErrorMessage(err));
    }
  };

  if (loading) return <Loading message="Loading admin accounts and roles..." />;
  if (error) return <ErrorState message={error} onRetry={load} />;

  return (
    <div>
      <div className="admin-page-header">
        <div>
          <h1 style={{ fontSize: '1.55rem' }}>Admin Users & Role Access</h1>
          <p className="text-muted" style={{ fontSize: '0.92rem' }}>
            Create administrator accounts, assign RBAC roles, and enable or disable access.
          </p>
        </div>
        <Button variant="primary" size="sm" onClick={openCreate}>
          <Plus size={16} /> Create Admin Account
        </Button>
      </div>

      <div className="table-wrap" style={{ marginBottom: '2rem' }}>
        <table className="admin-table">
          <thead>
            <tr>
              <th>Administrator</th>
              <th>Department</th>
              <th>Roles</th>
              <th>Last Login</th>
              <th>Account State</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {users.map((u) => (
              <tr key={u.id}>
                <td>
                  <strong>{u.fullName}</strong>
                  <div className="text-muted" style={{ fontSize: '0.82rem' }}>{u.email}</div>
                </td>
                <td>{u.department || '—'}</td>
                <td>
                  <div style={{ display: 'flex', gap: '0.35rem', flexWrap: 'wrap' }}>
                    {u.roles.map((r) => (
                      <Badge key={r} variant="primary">{r}</Badge>
                    ))}
                  </div>
                </td>
                <td>{formatDate(u.lastLoginAt)}</td>
                <td>
                  <Badge variant={u.isDisabled ? 'danger' : 'success'}>
                    {u.isDisabled ? 'Disabled' : 'Active'}
                  </Badge>
                </td>
                <td>
                  <div className="admin-actions">
                    <Button variant="secondary" size="sm" onClick={() => openEdit(u)}>
                      <Pencil size={14} /> Edit
                    </Button>
                    <Button variant="ghost" size="sm" onClick={() => handleToggleDisable(u)}>
                      {u.isDisabled ? <ShieldCheck size={14} /> : <ShieldOff size={14} />}
                      {u.isDisabled ? 'Enable' : 'Disable'}
                    </Button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <h2 style={{ fontSize: '1.25rem', marginBottom: '1rem' }}>Role Permission Matrix</h2>
      <div className="grid grid-2">
        {roles.map((role) => (
          <Card key={role.id} hover={false}>
            <CardBody>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.45rem' }}>
                <h3 style={{ fontSize: '1.05rem' }}>{role.name}</h3>
                <Badge variant="primary">{role.permissions.length} permissions</Badge>
              </div>
              <p className="text-muted" style={{ fontSize: '0.86rem', marginBottom: '0.85rem' }}>
                {role.description}
              </p>
              <div className="tech-list">
                {role.permissions.map((perm) => (
                  <span key={perm} className="tech-chip">{perm}</span>
                ))}
              </div>
            </CardBody>
          </Card>
        ))}
      </div>

      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingUser ? `Edit Admin: ${editingUser.email}` : 'Create Admin Account'}
      >
        <form onSubmit={handleSave} style={{ display: 'grid', gap: '1rem' }}>
          {formError && <div className="alert alert-danger">{formError}</div>}

          <div className="form-field">
            <label className="form-label">Full Name *</label>
            <input
              type="text"
              className="form-input"
              value={form.fullName}
              onChange={(e) => setForm({ ...form, fullName: e.target.value })}
              required
            />
          </div>

          {!editingUser && (
            <div className="form-field">
              <label className="form-label">Email *</label>
              <input
                type="email"
                className="form-input"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                required
              />
            </div>
          )}

          <div className="form-grid">
            <div className="form-field">
              <label className="form-label">Department</label>
              <input
                type="text"
                className="form-input"
                value={form.department}
                onChange={(e) => setForm({ ...form, department: e.target.value })}
              />
            </div>
            <div className="form-field">
              <label className="form-label">
                {editingUser ? 'New Password (optional)' : 'Password * (min 8 chars)'}
              </label>
              <input
                type="password"
                className="form-input"
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
                required={!editingUser}
              />
            </div>
          </div>

          <div className="form-field">
            <label className="form-label">Assigned Roles *</label>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: '0.5rem' }}>
              {ALL_ROLES.map((roleName) => (
                <label key={roleName} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.88rem' }}>
                  <input
                    type="checkbox"
                    checked={form.roles.includes(roleName)}
                    onChange={() => toggleRoleInForm(roleName)}
                  />
                  {roleName}
                </label>
              ))}
            </div>
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem' }}>
            <Button variant="secondary" onClick={() => setModalOpen(false)}>Cancel</Button>
            <Button type="submit" variant="primary" disabled={saving}>
              {saving ? 'Saving...' : 'Save Admin'}
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
