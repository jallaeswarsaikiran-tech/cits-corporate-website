import { useState } from 'react';
import { MapPin, Briefcase, Clock, ArrowRight, CheckCircle2 } from 'lucide-react';
import useAsyncResource from '../../hooks/useAsyncResource.js';
import { publicService } from '../../services/publicService.js';
import PageBanner from '../../components/common/PageBanner.jsx';
import Card, { CardBody, CardFooter } from '../../components/common/Card.jsx';
import Badge from '../../components/common/Badge.jsx';
import Button from '../../components/common/Button.jsx';
import Loading from '../../components/common/Loading.jsx';
import ErrorState from '../../components/common/ErrorState.jsx';
import EmptyState from '../../components/common/EmptyState.jsx';
import { formatStatusLabel, normalizeArray } from '../../utils/formatters.js';

export default function CareersPage() {
  const { data: jobs, loading, error, reload } = useAsyncResource(
    () => publicService.getJobs(),
    []
  );
  const [departmentFilter, setDepartmentFilter] = useState('ALL');
  const [expandedId, setExpandedId] = useState(null);

  if (loading) return <Loading message="Loading career opportunities..." />;
  if (error) return <ErrorState message={error} onRetry={reload} />;

  const list = Array.isArray(jobs) ? jobs.filter((j) => j.isOpen !== false) : [];
  const departments = ['ALL', ...new Set(list.map((j) => j.department).filter(Boolean))];
  const filtered = list.filter(
    (j) => departmentFilter === 'ALL' || j.department === departmentFilter
  );

  return (
    <div>
      <PageBanner
        title="Careers at CITS"
        subtitle="Build high-reliability cloud platforms, enterprise applications, and security systems with our engineering teams."
        breadcrumbLabel="Careers"
      />

      <section className="section">
        <div className="container">
          <div className="filter-bar">
            <div className="filter-pills" role="group" aria-label="Filter by department">
              {departments.map((dept) => (
                <button
                  key={dept}
                  type="button"
                  className={`filter-pill ${departmentFilter === dept ? 'active' : ''}`}
                  onClick={() => setDepartmentFilter(dept)}
                >
                  {dept === 'ALL' ? 'All Departments' : dept}
                </button>
              ))}
            </div>
            <Button to="/apply" variant="primary" size="sm">
              General Application <ArrowRight size={15} />
            </Button>
          </div>

          {filtered.length === 0 ? (
            <EmptyState
              title="No open positions right now"
              message="There are currently no open roles in this department. You may still submit your profile through candidate registration."
              action={
                <Button to="/apply" variant="primary" size="sm">
                  Submit Candidate Profile
                </Button>
              }
            />
          ) : (
            <div className="grid" style={{ gap: '1.35rem' }}>
              {filtered.map((job) => {
                const isExpanded = expandedId === job.id;
                const requirements = normalizeArray(job.requirements);
                const responsibilities = normalizeArray(job.responsibilities);

                return (
                  <Card key={job.id} hover={false}>
                    <CardBody>
                      <div
                        style={{
                          display: 'flex',
                          flexWrap: 'wrap',
                          justifyContent: 'space-between',
                          alignItems: 'flex-start',
                          gap: '1rem',
                          marginBottom: '0.85rem',
                        }}
                      >
                        <div>
                          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', marginBottom: '0.55rem' }}>
                            <Badge variant="primary">{job.department}</Badge>
                            <Badge variant="success">Open</Badge>
                          </div>
                          <h2 style={{ fontSize: '1.3rem' }}>{job.title}</h2>
                        </div>
                        <Button to={`/apply?jobId=${job.id}`} variant="primary" size="sm">
                          Apply Now <ArrowRight size={15} />
                        </Button>
                      </div>

                      <div
                        style={{
                          display: 'flex',
                          flexWrap: 'wrap',
                          gap: '1.25rem',
                          fontSize: '0.88rem',
                          color: 'var(--color-text-muted)',
                          marginBottom: '0.9rem',
                        }}
                      >
                        <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}>
                          <MapPin size={15} /> {job.location}
                        </span>
                        <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}>
                          <Briefcase size={15} /> {formatStatusLabel(job.employmentType)}
                        </span>
                        {job.experienceLevel && (
                          <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}>
                            <Clock size={15} /> {job.experienceLevel}
                          </span>
                        )}
                      </div>

                      <p className="text-secondary" style={{ fontSize: '0.95rem' }}>
                        {job.description}
                      </p>

                      {isExpanded && (
                        <div
                          className="grid grid-2"
                          style={{
                            marginTop: '1.35rem',
                            paddingTop: '1.25rem',
                            borderTop: '1px solid var(--color-border)',
                          }}
                        >
                          <div>
                            <h3 style={{ fontSize: '1rem', marginBottom: '0.6rem' }}>Requirements</h3>
                            <ul style={{ margin: 0, paddingLeft: '1.15rem', color: 'var(--color-text-secondary)', display: 'grid', gap: '0.4rem' }}>
                              {requirements.map((reqItem, i) => (
                                <li key={i}>{reqItem}</li>
                              ))}
                            </ul>
                          </div>
                          <div>
                            <h3 style={{ fontSize: '1rem', marginBottom: '0.6rem' }}>Responsibilities</h3>
                            <ul style={{ margin: 0, paddingLeft: '1.15rem', color: 'var(--color-text-secondary)', display: 'grid', gap: '0.4rem' }}>
                              {responsibilities.map((resp, i) => (
                                <li key={i}>{resp}</li>
                              ))}
                            </ul>
                          </div>
                        </div>
                      )}
                    </CardBody>
                    <CardFooter style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.75rem' }}>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => setExpandedId(isExpanded ? null : job.id)}
                      >
                        {isExpanded ? 'Hide Role Details' : 'View Requirements & Responsibilities'}
                      </Button>
                      <Button to={`/apply?jobId=${job.id}`} variant="secondary" size="sm">
                        <CheckCircle2 size={15} /> Apply for this Role
                      </Button>
                    </CardFooter>
                  </Card>
                );
              })}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
