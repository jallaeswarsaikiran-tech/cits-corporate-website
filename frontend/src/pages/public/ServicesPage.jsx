import { useState } from 'react';
import { ArrowRight, Search } from 'lucide-react';
import useAsyncResource from '../../hooks/useAsyncResource.js';
import { publicService } from '../../services/publicService.js';
import PageBanner from '../../components/common/PageBanner.jsx';
import Card, { CardBody, CardFooter } from '../../components/common/Card.jsx';
import Button from '../../components/common/Button.jsx';
import Modal from '../../components/common/Modal.jsx';
import Loading from '../../components/common/Loading.jsx';
import ErrorState from '../../components/common/ErrorState.jsx';
import EmptyState from '../../components/common/EmptyState.jsx';
import IconResolver from '../../components/common/IconResolver.jsx';
import { normalizeArray } from '../../utils/formatters.js';

export default function ServicesPage() {
  const { data: services, loading, error, reload } = useAsyncResource(
    () => publicService.getServices(),
    []
  );
  const [search, setSearch] = useState('');
  const [selectedService, setSelectedService] = useState(null);

  if (loading) return <Loading message="Loading CITS services..." />;
  if (error) return <ErrorState message={error} onRetry={reload} />;

  const list = Array.isArray(services) ? services : [];
  const filtered = list.filter((item) => {
    const q = search.trim().toLowerCase();
    if (!q) return true;
    const techs = normalizeArray(item.technologies).join(' ').toLowerCase();
    return (
      item.title.toLowerCase().includes(q) ||
      (item.shortDescription || '').toLowerCase().includes(q) ||
      techs.includes(q)
    );
  });

  return (
    <div>
      <PageBanner
        title="IT & Cloud Services"
        subtitle="Comprehensive cloud architecture, managed infrastructure, cybersecurity, and custom enterprise engineering."
        breadcrumbLabel="Services"
      />

      <section className="section">
        <div className="container">
          <div className="filter-bar">
            <div style={{ position: 'relative', maxWidth: '360px', width: '100%' }}>
              <Search
                size={17}
                style={{
                  position: 'absolute',
                  left: '12px',
                  top: '50%',
                  transform: 'translateY(-50%)',
                  color: 'var(--color-text-muted)',
                }}
              />
              <input
                type="search"
                className="form-input"
                style={{ paddingLeft: '2.35rem' }}
                placeholder="Search services or technologies..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
            <Button to="/contact?subject=Service%20Consultation" variant="primary" size="sm">
              Request Service Proposal <ArrowRight size={15} />
            </Button>
          </div>

          {filtered.length === 0 ? (
            <EmptyState
              title="No matching services"
              message="Try clearing your search query to view all available CITS services."
              action={
                <Button variant="secondary" size="sm" onClick={() => setSearch('')}>
                  Clear Search
                </Button>
              }
            />
          ) : (
            <div className="grid grid-3">
              {filtered.map((service) => (
                <Card key={service.id}>
                  <CardBody>
                    <span className="icon-box" style={{ marginBottom: '1rem' }}>
                      <IconResolver name={service.iconName} size={22} />
                    </span>
                    <h2 style={{ fontSize: '1.18rem', marginBottom: '0.55rem' }}>{service.title}</h2>
                    <p className="text-muted" style={{ fontSize: '0.93rem', marginBottom: '1.1rem', flex: 1 }}>
                      {service.shortDescription}
                    </p>
                    <div className="tech-list">
                      {normalizeArray(service.technologies).map((tech) => (
                        <span key={tech} className="tech-chip">
                          {tech}
                        </span>
                      ))}
                    </div>
                  </CardBody>
                  <CardFooter style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.5rem' }}>
                    <Button variant="ghost" size="sm" onClick={() => setSelectedService(service)}>
                      View Details
                    </Button>
                    <Button
                      to={`/contact?subject=${encodeURIComponent(`Enquiry: ${service.title}`)}`}
                      variant="secondary"
                      size="sm"
                    >
                      Enquire <ArrowRight size={14} />
                    </Button>
                  </CardFooter>
                </Card>
              ))}
            </div>
          )}
        </div>
      </section>

      <Modal
        isOpen={Boolean(selectedService)}
        onClose={() => setSelectedService(null)}
        title={selectedService?.title || 'Service Details'}
      >
        {selectedService && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.9rem' }}>
              <span className="icon-box">
                <IconResolver name={selectedService.iconName} size={22} />
              </span>
              <p className="text-secondary" style={{ fontWeight: 500 }}>
                {selectedService.shortDescription}
              </p>
            </div>
            <div>
              <h4 style={{ marginBottom: '0.45rem', fontSize: '1rem' }}>Scope & Delivery Details</h4>
              <p className="text-secondary" style={{ lineHeight: 1.7 }}>
                {selectedService.fullDescription || selectedService.shortDescription}
              </p>
            </div>
            <div>
              <h4 style={{ marginBottom: '0.5rem', fontSize: '1rem' }}>Technologies Used</h4>
              <div className="tech-list">
                {normalizeArray(selectedService.technologies).map((tech) => (
                  <span key={tech} className="tech-chip">
                    {tech}
                  </span>
                ))}
              </div>
            </div>
            <div style={{ paddingTop: '0.5rem', display: 'flex', justifyContent: 'flex-end', gap: '0.75rem' }}>
              <Button variant="secondary" onClick={() => setSelectedService(null)}>
                Close
              </Button>
              <Button
                to={`/contact?subject=${encodeURIComponent(`Enquiry: ${selectedService.title}`)}`}
                variant="primary"
              >
                Request Consultation <ArrowRight size={16} />
              </Button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
