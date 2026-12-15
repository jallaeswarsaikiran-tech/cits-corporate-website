import { useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { Menu, X, Cloud, ArrowRight } from 'lucide-react';
import Button from '../common/Button.jsx';

const NAV_ITEMS = [
  { to: '/', label: 'Home', end: true },
  { to: '/about', label: 'About Us' },
  { to: '/services', label: 'Services' },
  { to: '/projects', label: 'Projects' },
  { to: '/gallery', label: 'Gallery' },
  { to: '/news', label: 'News' },
  { to: '/careers', label: 'Careers' },
  { to: '/clients-partners', label: 'Partners' },
  { to: '/contact', label: 'Contact' },
];

export default function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header className="site-header">
      <div className="container navbar-inner">
        <Link to="/" className="brand-logo" onClick={() => setMobileOpen(false)}>
          <span className="brand-mark" aria-hidden="true">
            <Cloud size={20} />
          </span>
          <span>
            CITS
            <span className="brand-sub">Cloud Infratech Solutions</span>
          </span>
        </Link>

        <nav className="nav-links" aria-label="Main navigation">
          {NAV_ITEMS.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
            >
              {item.label}
            </NavLink>
          ))}
        </nav>

        <div className="nav-actions">
          <Button to="/apply" variant="primary" size="sm" className="desktop-only">
            Apply Now <ArrowRight size={15} />
          </Button>
          <button
            type="button"
            className="mobile-menu-btn"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-expanded={mobileOpen}
            aria-label="Toggle navigation menu"
          >
            {mobileOpen ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>
      </div>

      <div className={`mobile-drawer ${mobileOpen ? 'open' : ''}`}>
        {NAV_ITEMS.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.end}
            onClick={() => setMobileOpen(false)}
            className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
          >
            {item.label}
          </NavLink>
        ))}
        <NavLink
          to="/apply"
          onClick={() => setMobileOpen(false)}
          className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
        >
          Candidate Application
        </NavLink>
        <div style={{ paddingTop: '0.5rem' }}>
          <Button
            to="/contact"
            variant="primary"
            size="sm"
            style={{ width: '100%' }}
            onClick={() => setMobileOpen(false)}
          >
            Request Consultation
          </Button>
        </div>
      </div>
    </header>
  );
}
