import { Link } from 'react-router-dom';
import { Cloud, Mail, Phone, MapPin, Shield } from 'lucide-react';

export default function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="site-footer">
      <div className="container">
        <div className="footer-grid">
          <div>
            <Link
              to="/"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.65rem',
                color: '#ffffff',
                fontFamily: 'var(--font-display)',
                fontWeight: 800,
                fontSize: '1.15rem',
                marginBottom: '1rem',
              }}
            >
              <span className="brand-mark" aria-hidden="true">
                <Cloud size={18} />
              </span>
              CITS – Cloud Infratech Solutions
            </Link>
            <p style={{ fontSize: '0.92rem', lineHeight: 1.65, color: '#94a3b8', maxWidth: '340px' }}>
              Enterprise cloud architecture, resilient infrastructure engineering, cybersecurity governance, and custom
              digital platforms built for scalable organizations.
            </p>
          </div>

          <div>
            <h4 className="footer-heading">Company</h4>
            <ul className="footer-links">
              <li><Link to="/">Home</Link></li>
              <li><Link to="/about">About Us</Link></li>
              <li><Link to="/services">IT Services</Link></li>
              <li><Link to="/projects">Projects & Portfolio</Link></li>
              <li><Link to="/clients-partners">Clients & Partners</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="footer-heading">Resources & Careers</h4>
            <ul className="footer-links">
              <li><Link to="/gallery">Media Gallery</Link></li>
              <li><Link to="/news">Press Releases & News</Link></li>
              <li><Link to="/careers">Career Openings</Link></li>
              <li><Link to="/apply">Candidate Registration</Link></li>
              <li><Link to="/contact">Contact Us</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="footer-heading">Headquarters</h4>
            <ul className="footer-links" style={{ color: '#94a3b8' }}>
              <li style={{ display: 'flex', gap: '0.55rem', alignItems: 'flex-start' }}>
                <MapPin size={16} style={{ marginTop: '3px', flexShrink: 0, color: '#38bdf8' }} />
                <span>Tower B, Enterprise Tech Park, Bengaluru 560103, India</span>
              </li>
              <li style={{ display: 'flex', gap: '0.55rem', alignItems: 'center' }}>
                <Mail size={16} style={{ flexShrink: 0, color: '#38bdf8' }} />
                <a href="mailto:contact@cits-infratech.com">contact@cits-infratech.com</a>
              </li>
              <li style={{ display: 'flex', gap: '0.55rem', alignItems: 'center' }}>
                <Phone size={16} style={{ flexShrink: 0, color: '#38bdf8' }} />
                <span>+91 80 4567 8900</span>
              </li>
              <li style={{ paddingTop: '0.4rem' }}>
                <Link
                  to="/admin/login"
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '0.4rem',
                    fontSize: '0.84rem',
                    color: '#38bdf8',
                  }}
                >
                  <Shield size={14} /> Admin Portal
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="footer-bottom">
          <span>© {year} CITS – Cloud Infratech Solutions. All rights reserved.</span>
          <span>ISO-aligned Cloud Engineering & Enterprise Systems</span>
        </div>
      </div>
    </footer>
  );
}
