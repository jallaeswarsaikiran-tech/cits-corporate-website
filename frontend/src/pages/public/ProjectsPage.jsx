import { useState } from 'react';
import { ArrowRight } from 'lucide-react';
import useAsyncResource from '../../hooks/useAsyncResource.js';
import { publicService } from '../../services/publicService.js';
import PageBanner from '../../components/common/PageBanner.jsx';
import Card, { CardBody, CardFooter } from '../../components/common/Card.jsx';
import Badge from '../../components/common/Badge.jsx';
import Button from '../../components/common/Button.jsx';
import Modal from '../../components/common/Modal.jsx';
import MediaVisual from '../../components/common/MediaVisual.jsx';
import Loading from '../../components/common/Loading.jsx';
import ErrorState from '../../components/common/ErrorState.jsx';
import EmptyState from '../../components/common/EmptyState.jsx';
import { formatStatusLabel, getStatusVariant, normalizeArray } from '../../utils/formatters.js';

const STATUS_FILTERS = ['ALL', 'COMPLETED', 'IN_PROGRESS', 'PLANNING'];

export default function ProjectsPage() {
  const { data: projects, loading, error, reload } = useAsyncResource(
    () => publicService.getProjects(),
    []
  );
  const [categoryFilter, setCategoryFilter] = useState('ALL');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [selectedProject, setSelectedProject] = useState(null);

  if (loading) return <Loading message="Loading projects portfolio..." />;
  if (error) return <ErrorState message={error} onRetry={reload} />;

  const list = Array.isArray(projects) ? projects : [];
  const categories = ['ALL', ...new Set(list.map((p) => p.category).filter(Boolean))];

  const filtered = list.filter((p) => {
    const matchCategory = categoryFilter === 'ALL' || p.category === categoryFilter;
    const matchStatus = statusFilter === 'ALL' || p.pipelineStatus === statusFilter;
    return matchCategory && matchStatus;
  });

  return (
    <div>
      <PageBanner
        title="Projects & Portfolio"
        subtitle="Explore enterprise cloud transformations, security architectures, and full-stack software platforms delivered by CITS."
        breadcrumbLabel="Projects"
      />

      <section className="section">
        <div className="container">
          <div className="filter-bar">
            <div className="filter-pills" role="group" aria-label="Filter by category">
              {categories.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  className={`filter-pill ${categoryFilter === cat ? 'active' : ''}`}
                  onClick={() => setCategoryFilter(cat)}
                >
                  {cat === 'ALL' ? 'All Categories' : cat}
                </button>
              ))}
            </div>

            <select
              className="form-select"
              style={{ width: 'auto', minWidth: '190px' }}
              aria-label="Filter by pipeline status"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
            >
              {STATUS_FILTERS.map((st) => (
                <option key={st} value={st}>
                  {st === 'ALL' ? 'All Pipeline Statuses' : formatStatusLabel(st)}
                </option>
              ))}
            </select>
          </div>

          {filtered.length === 0 ? (
            <EmptyState
              title="No matching projects"
              message="No portfolio projects match your selected category or status filter."
              action={
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => {
                    setCategoryFilter('ALL');
                    setStatusFilter('ALL');
                  }}
                >
                  Reset Filters
                </Button>
              }
            />
          ) : (
            <div className="grid grid-3">
              {filtered.map((project, idx) => (
                <Card key={project.id}>
                  <MediaVisual
                    imageUrl={project.imageUrl}
                    title={project.title}
                    category={project.category}
                    variantIndex={idx}
                    height="190px"
                  />
                  <CardBody>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.65rem' }}>
                      <Badge variant={getStatusVariant(project.pipelineStatus)}>
                        {formatStatusLabel(project.pipelineStatus)}
                      </Badge>
                      <span className="text-muted" style={{ fontSize: '0.8rem' }}>
                        {project.clientName}
                      </span>
                    </div>
                    <h2 style={{ fontSize: '1.15rem', marginBottom: '0.5rem' }}>{project.title}</h2>
                    <p className="text-muted" style={{ fontSize: '0.92rem', marginBottom: '1rem', flex: 1 }}>
                      {project.description}
                    </p>
                    <div className="tech-list">
                      {normalizeArray(project.technologies).map((tech) => (
                        <span key={tech} className="tech-chip">
                          {tech}
                        </span>
                      ))}
                    </div>
                  </CardBody>
                  <CardFooter>
                    <Button variant="ghost" size="sm" onClick={() => setSelectedProject(project)}>
                      Project Details <ArrowRight size={15} />
                    </Button>
                  </CardFooter>
                </Card>
              ))}
            </div>
          )}
        </div>
      </section>

      <Modal
        isOpen={Boolean(selectedProject)}
        onClose={() => setSelectedProject(null)}
        title={selectedProject?.title || 'Project Details'}
      >
        {selectedProject && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.15rem' }}>
            <MediaVisual
              imageUrl={selectedProject.imageUrl}
              title={selectedProject.title}
              category={selectedProject.category}
              height="220px"
            />
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.75rem', alignItems: 'center' }}>
              <Badge variant={getStatusVariant(selectedProject.pipelineStatus)}>
                {formatStatusLabel(selectedProject.pipelineStatus)}
              </Badge>
              <Badge variant="primary">{selectedProject.category}</Badge>
              {selectedProject.clientName && (
                <span className="text-muted" style={{ fontSize: '0.9rem' }}>
                  Client: <strong>{selectedProject.clientName}</strong>
                </span>
              )}
            </div>
            <p className="text-secondary" style={{ lineHeight: 1.7 }}>
              {selectedProject.description}
            </p>
            <div>
              <h4 style={{ fontSize: '0.95rem', marginBottom: '0.5rem' }}>Technologies Implemented</h4>
              <div className="tech-list">
                {normalizeArray(selectedProject.technologies).map((tech) => (
                  <span key={tech} className="tech-chip">
                    {tech}
                  </span>
                ))}
              </div>
            </div>
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem', paddingTop: '0.5rem' }}>
              <Button variant="secondary" onClick={() => setSelectedProject(null)}>
                Close
              </Button>
              <Button
                to={`/contact?subject=${encodeURIComponent(`Similar Project: ${selectedProject.title}`)}`}
                variant="primary"
              >
                Discuss Similar Solution
              </Button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
