import { useState } from 'react';
import { Building2, ExternalLink } from 'lucide-react';
import useAsyncResource from '../../hooks/useAsyncResource.js';
import { publicService } from '../../services/publicService.js';
import PageBanner from '../../components/common/PageBanner.jsx';
import Card, { CardBody, CardFooter } from '../../components/common/Card.jsx';
import Badge from '../../components/common/Badge.jsx';
import Button from '../../components/common/Button.jsx';
import Loading from '../../components/common/Loading.jsx';
import ErrorState from '../../components/common/ErrorState.jsx';
import EmptyState from '../../components/common/EmptyState.jsx';
import { formatStatusLabel, getStatusVariant } from '../../utils/formatters.js';

export default function ClientsPartnersPage() {
  const { data: items, loading, error, reload } = useAsyncResource(
    () => publicService.getClientsPartners(),
    []
  );
  const [typeFilter, setTypeFilter] = useState('ALL');

  if (loading) return <Loading message="Loading clients and partners..." />;
  if (error) return <ErrorState message={error} onRetry={reload} />;

  const list = Array.isArray(items) ? items : [];
  const filtered = list.filter((item) => typeFilter === 'ALL' || item.type === typeFilter);

  return (
    <div>
      <PageBanner
        title="Clients & Strategic Partners"
        subtitle="Organizations and technology alliances collaborating with CITS to deliver resilient digital infrastructure."
        breadcrumbLabel="Clients & Partners"
      />

      <section className="section">
        <div className="container">
          <div className="filter-bar">
            <div className="filter-pills" role="group" aria-label="Filter clients and partners">
              {[
                { key: 'ALL', label: 'All Organizations' },
                { key: 'CLIENT', label: 'Enterprise Clients' },
                { key: 'PARTNER', label: 'Technology Partners' },
              ].map((tab) => (
                <button
                  key={tab.key}
                  type="button"
                  className={`filter-pill ${typeFilter === tab.key ? 'active' : ''}`}
                  onClick={() => setTypeFilter(tab.key)}
                >
                  {tab.label}
                </button>
              ))}
            </div>
            <Button to="/contact?subject=Partnership%20Enquiry" variant="primary" size="sm">
              Partner With CITS
            </Button>
          </div>

          {filtered.length === 0 ? (
            <EmptyState
              title="No entries found"
              message="No clients or partners match the selected filter."
            />
          ) : (
            <div className="grid grid-3">
              {filtered.map((entry) => (
                <Card key={entry.id}>
                  <CardBody>
                    <div
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        marginBottom: '1rem',
                      }}
                    >
                      {entry.logoUrl ? (
                        <img
                          src={entry.logoUrl}
                          alt={`${entry.name} logo`}
                          style={{ height: '42px', width: 'auto', objectFit: 'contain' }}
                        />
                      ) : (
                        <span className="icon-box">
                          <Building2 size={20} />
                        </span>
                      )}
                      <Badge variant={getStatusVariant(entry.type)}>
                        {formatStatusLabel(entry.type)}
                      </Badge>
                    </div>
                    <h2 style={{ fontSize: '1.15rem', marginBottom: '0.3rem' }}>{entry.name}</h2>
                    <p
                      style={{
                        fontSize: '0.84rem',
                        fontWeight: 600,
                        color: 'var(--color-primary)',
                        marginBottom: '0.7rem',
                      }}
                    >
                      {entry.category}
                    </p>
                    <p className="text-secondary" style={{ fontSize: '0.92rem', flex: 1 }}>
                      {entry.description}
                    </p>
                  </CardBody>
                  {entry.websiteUrl && (
                    <CardFooter>
                      <a
                        href={entry.websiteUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '0.4rem',
                          fontSize: '0.88rem',
                          fontWeight: 600,
                          color: 'var(--color-primary)',
                        }}
                      >
                        Visit Website <ExternalLink size={14} />
                      </a>
                    </CardFooter>
                  )}
                </Card>
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
