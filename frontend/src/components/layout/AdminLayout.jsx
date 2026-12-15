import { useState } from 'react';
import { NavLink, Outlet } from 'react-router-dom';
import {
  LayoutDashboard,
  FileText,
  Layers,
  FolderKanban,
  Image,
  Newspaper,
  Handshake,
  Briefcase,
  Users,
  MessageSquare,
  Shield,
  LogOut,
  ExternalLink,
  Menu,
  X,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext.jsx';
import Badge from '../common/Badge.jsx';
import Button from '../common/Button.jsx';

const ADMIN_NAV = [
  { to: '/admin/dashboard', label: 'Overview', icon: LayoutDashboard, end: true, roles: null },
  {
    to: '/admin/dashboard/content',
    label: 'Company Content',
    icon: FileText,
    roles: ['SUPER_ADMIN', 'CONTENT_MANAGER'],
  },
  {
    to: '/admin/dashboard/services',
    label: 'Services',
    icon: Layers,
    roles: ['SUPER_ADMIN', 'CONTENT_MANAGER'],
  },
  {
    to: '/admin/dashboard/projects',
    label: 'Projects',
    icon: FolderKanban,
    roles: ['SUPER_ADMIN', 'CONTENT_MANAGER'],
  },
  {
    to: '/admin/dashboard/gallery',
    label: 'Gallery',
    icon: Image,
    roles: ['SUPER_ADMIN', 'CONTENT_MANAGER'],
  },
  {
    to: '/admin/dashboard/news',
    label: 'Press Releases',
    icon: Newspaper,
    roles: ['SUPER_ADMIN', 'CONTENT_MANAGER'],
  },
  {
    to: '/admin/dashboard/partners',
    label: 'Clients & Partners',
    icon: Handshake,
    roles: ['SUPER_ADMIN', 'CONTENT_MANAGER'],
  },
  {
    to: '/admin/dashboard/jobs',
    label: 'Job Openings',
    icon: Briefcase,
    roles: ['SUPER_ADMIN', 'HR_MANAGER'],
  },
  {
    to: '/admin/dashboard/candidates',
    label: 'Candidates & CVs',
    icon: Users,
    roles: ['SUPER_ADMIN', 'HR_MANAGER'],
  },
  {
    to: '/admin/dashboard/enquiries',
    label: 'Enquiries',
    icon: MessageSquare,
    roles: ['SUPER_ADMIN', 'ENQUIRY_MANAGER'],
  },
  {
    to: '/admin/dashboard/users',
    label: 'Admin Users & Roles',
    icon: Shield,
    roles: ['SUPER_ADMIN'],
  },
];

export default function AdminLayout() {
  const { admin, logout, hasAnyRole } = useAuth();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const visibleLinks = ADMIN_NAV.filter(
    (item) => !item.roles || hasAnyRole(item.roles)
  );

  return (
    <div className="admin-shell">
      <aside className={`admin-sidebar ${sidebarOpen ? 'open' : ''}`}>
        <div className="admin-sidebar-header">
          <div>
            <strong style={{ color: '#ffffff', fontSize: '1.05rem', display: 'block' }}>
              CITS Admin
            </strong>
            <span style={{ fontSize: '0.75rem', color: '#94a3b8' }}>
              Corporate Management Console
            </span>
          </div>
          <button
            type="button"
            className="admin-mobile-close"
            onClick={() => setSidebarOpen(false)}
            aria-label="Close sidebar"
          >
            <X size={20} />
          </button>
        </div>

        <nav className="admin-nav" aria-label="Admin sidebar navigation">
          {visibleLinks.map((item) => {
            const IconComp = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                onClick={() => setSidebarOpen(false)}
                className={({ isActive }) => `admin-nav-link ${isActive ? 'active' : ''}`}
              >
                <IconComp size={17} />
                <span>{item.label}</span>
              </NavLink>
            );
          })}
        </nav>

        <div className="admin-sidebar-footer">
          <div style={{ marginBottom: '0.8rem' }}>
            <div style={{ color: '#f8fafc', fontWeight: 600, fontSize: '0.88rem' }}>
              {admin?.fullName}
            </div>
            <div style={{ color: '#94a3b8', fontSize: '0.78rem', marginBottom: '0.45rem' }}>
              {admin?.email}
            </div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.35rem' }}>
              {admin?.roles?.map((r) => (
                <Badge key={r} variant="primary">
                  {r}
                </Badge>
              ))}
            </div>
          </div>

          <div style={{ display: 'grid', gap: '0.45rem' }}>
            <Button to="/" variant="outline-light" size="sm" style={{ width: '100%' }}>
              <ExternalLink size={14} /> Public Site
            </Button>
            <Button variant="secondary" size="sm" style={{ width: '100%' }} onClick={logout}>
              <LogOut size={14} /> Sign Out
            </Button>
          </div>
        </div>
      </aside>

      <div className="admin-main">
        <header className="admin-topbar">
          <button
            type="button"
            className="admin-mobile-toggle"
            onClick={() => setSidebarOpen(true)}
            aria-label="Open admin menu"
          >
            <Menu size={20} /> Menu
          </button>
          <span style={{ fontWeight: 600, fontSize: '0.92rem', color: 'var(--color-text-secondary)' }}>
            CITS – Cloud Infratech Solutions
          </span>
        </header>

        <main className="admin-content">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
