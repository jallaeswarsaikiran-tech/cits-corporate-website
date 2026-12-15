import { ArrowRight, CheckCircle2, Compass, Target, Calendar, Building2, Cpu } from 'lucide-react';
import useAsyncResource from '../../hooks/useAsyncResource.js';
import { publicService } from '../../services/publicService.js';
import Button from '../../components/common/Button.jsx';
import Card, { CardBody, CardFooter } from '../../components/common/Card.jsx';
import SectionHeading from '../../components/common/SectionHeading.jsx';
import Badge from '../../components/common/Badge.jsx';
import Loading from '../../components/common/Loading.jsx';
import ErrorState from '../../components/common/ErrorState.jsx';
import IconResolver from '../../components/common/IconResolver.jsx';
import MediaVisual from '../../components/common/MediaVisual.jsx';
import {
  formatDate,
  formatStatusLabel,
  getStatusVariant,
  normalizeArray,
} from '../../utils/formatters.js';

export default function HomePage() {
  const { data, loading, error, reload } = useAsyncResource(async () => {
    const [homeRes, aboutRes, servicesRes, projectsRes, newsRes, partnersRes] = await Promise.all([
      publicService.getContentSection('home'),
      publicService.getContentSection('about'),
      publicService.getServices(),
      publicService.getProjects({ featured: true }),
      publicService.getPressReleases(),
      publicService.getClientsPartners(),
    ]);

    return {
      isPreview: homeRes.isPreview,
      data: {
        home: homeRes.data,
        about: aboutRes.data,
        services: Array.isArray(servicesRes.data) ? servicesRes.data : [],
        projects: Array.isArray(projectsRes.data) ? projectsRes.data : [],
        pressReleases: Array.isArray(newsRes.data) ? newsRes.data : [],
        clientsPartners: Array.isArray(partnersRes.data) ? partnersRes.data : [],
      },
    };
  }, []);

  if (loading) return <Loading message="Loading CITS corporate portal..." />;
  if (error) return <ErrorState message={error} onRetry={reload} />;

  const home = data?.home || {};
  const homeMeta = home.metadata || {};
  const aboutMeta = data?.about?.metadata || {};
  const services = data?.services?.slice(0, 6) || [];
  const featuredProjects =
    data?.projects?.filter((p) => p.isFeatured !== false).slice(0, 3) || [];
  const latestNews = data?.pressReleases?.slice(0, 3) || [];
  const partners = data?.clientsPartners?.slice(0, 5) || [];
  const heroMetrics = homeMeta.heroMetrics || [];
  const techStack = homeMeta.techStack || [];

  return (
    <div>
      {/* Hero Section */}
      <section className="hero-section">
        <div className="container hero-grid">
          <div>
            <span className="eyebrow" style={{ backgroundColor: 'rgba(56, 189, 248, 0.18)', color: '#7dd3fc' }}>
              Enterprise Cloud & Infrastructure Partner
            </span>
            <h1 className="hero-title">
              {home.title || 'Resilient Cloud & Enterprise Infrastructure Built to Scale'}
            </h1>
            <p className="hero-subtitle">
              {home.subtitle ||
                'CITS – Cloud Infratech Solutions designs, secures, and operates mission-critical cloud platforms and enterprise software.'}
            </p>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.9rem' }}>
              <Button to="/services" variant="accent" size="lg">
                Explore Services <ArrowRight size={18} />
              </Button>
              <Button to="/contact" variant="outline-light" size="lg">
                Schedule Consultation
              </Button>
            </div>
          </div>

          <div className="hero-panel">
            <p
              style={{
                fontSize: '0.8rem',
                textTransform: 'uppercase',
                letterSpacing: '0.08em',
                color: '#7dd3fc',
                fontWeight: 700,
                marginBottom: '1rem',
              }}
            >
              Operational Benchmarks
            </p>
            <div className="hero-metric-grid">
              {heroMetrics.map((metric) => (
                <div key={metric.label} className="hero-metric">
                  <div className="hero-metric-value">{metric.value}</div>
                  <div className="hero-metric-label">{metric.label}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Company Intro + Mission & Vision */}
      <section className="section section-surface">
        <div className="container">
          <div className="grid grid-2" style={{ alignItems: 'center', gap: '2.5rem' }}>
            <div>
              <SectionHeading
                eyebrow="Who We Are"
                title={homeMeta.introTitle || 'Engineering Dependable Digital Foundations'}
                subtitle={
                  homeMeta.introBody ||
                  'CITS partners with growth-stage and enterprise organizations to modernize infrastructure, harden security, and build maintainable digital platforms.'
                }
              />
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.85rem' }}>
                <Button to="/about" variant="primary">
                  About CITS <ArrowRight size={16} />
                </Button>
                <Button to="/projects" variant="secondary">
                  View Case Portfolio
                </Button>
              </div>
            </div>

            <div className="grid" style={{ gap: '1.15rem' }}>
              <Card hover={false}>
                <CardBody>
                  <div style={{ display: 'flex', gap: '1rem', alignItems: 'flex-start' }}>
                    <span className="icon-box">
                      <Target size={22} />
                    </span>
                    <div>
                      <h3 style={{ fontSize: '1.12rem', marginBottom: '0.4rem' }}>Our Mission</h3>
                      <p className="text-secondary" style={{ fontSize: '0.94rem' }}>
                        {aboutMeta.mission}
                      </p>
                    </div>
                  </div>
                </CardBody>
              </Card>
              <Card hover={false}>
                <CardBody>
                  <div style={{ display: 'flex', gap: '1rem', alignItems: 'flex-start' }}>
                    <span className="icon-box">
                      <Compass size={22} />
                    </span>
                    <div>
                      <h3 style={{ fontSize: '1.12rem', marginBottom: '0.4rem' }}>Our Vision</h3>
                      <p className="text-secondary" style={{ fontSize: '0.94rem' }}>
                        {aboutMeta.vision}
                      </p>
                    </div>
                  </div>
                </CardBody>
              </Card>
            </div>
          </div>
        </div>
      </section>

      {/* Services Overview */}
      <section className="section">
        <div className="container">
          <SectionHeading
            eyebrow="Capabilities"
            title="Enterprise IT & Cloud Services"
            subtitle="Modular infrastructure, cybersecurity, and application engineering tailored for operational reliability."
          />

          <div className="grid grid-3">
            {services.map((service) => (
              <Card key={service.id}>
                <CardBody>
                  <span className="icon-box" style={{ marginBottom: '1rem' }}>
                    <IconResolver name={service.iconName} size={22} />
                  </span>
                  <h3 style={{ fontSize: '1.14rem', marginBottom: '0.55rem' }}>{service.title}</h3>
                  <p className="text-muted" style={{ fontSize: '0.93rem', marginBottom: '1.1rem', flex: 1 }}>
                    {service.shortDescription}
                  </p>
                  <div className="tech-list">
                    {normalizeArray(service.technologies).slice(0, 4).map((tech) => (
                      <span key={tech} className="tech-chip">
                        {tech}
                      </span>
                    ))}
                  </div>
                </CardBody>
              </Card>
            ))}
          </div>

          <div style={{ marginTop: '2.2rem', textAlign: 'center' }}>
            <Button to="/services" variant="secondary">
              View All Services <ArrowRight size={16} />
            </Button>
          </div>
        </div>
      </section>

      {/* Featured Projects */}
      <section className="section section-surface">
        <div className="container">
          <SectionHeading
            eyebrow="Portfolio"
            title="Featured Enterprise Deployments"
            subtitle="Selected cloud migrations, secure enterprise portals, and telemetry systems delivered by CITS."
          />

          <div className="grid grid-3">
            {featuredProjects.map((project, idx) => (
              <Card key={project.id}>
                <MediaVisual
                  imageUrl={project.imageUrl}
                  title={project.title}
                  category={project.category}
                  variantIndex={idx}
                  height="180px"
                />
                <CardBody>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.65rem' }}>
                    <Badge variant={getStatusVariant(project.pipelineStatus)}>
                      {formatStatusLabel(project.pipelineStatus)}
                    </Badge>
                    {project.clientName && (
                      <span className="text-muted" style={{ fontSize: '0.8rem' }}>
                        {project.clientName}
                      </span>
                    )}
                  </div>
                  <h3 style={{ fontSize: '1.1rem', marginBottom: '0.5rem' }}>{project.title}</h3>
                  <p className="text-muted" style={{ fontSize: '0.92rem', marginBottom: '1rem', flex: 1 }}>
                    {project.description}
                  </p>
                  <div className="tech-list">
                    {normalizeArray(project.technologies).slice(0, 3).map((tech) => (
                      <span key={tech} className="tech-chip">
                        {tech}
                      </span>
                    ))}
                  </div>
                </CardBody>
              </Card>
            ))}
          </div>

          <div style={{ marginTop: '2.2rem', textAlign: 'center' }}>
            <Button to="/projects" variant="primary">
              Explore Full Portfolio <ArrowRight size={16} />
            </Button>
          </div>
        </div>
      </section>

      {/* Technology Expertise */}
      <section className="section section-navy">
        <div className="container">
          <SectionHeading
            eyebrow="Technology Stack"
            title="Proven Technologies We Operate Daily"
            subtitle="Open-standards infrastructure automation, relational databases, and modern full-stack runtimes."
            align="center"
          />

          <div className="grid grid-4">
            {techStack.map((item) => (
              <div
                key={item}
                style={{
                  backgroundColor: 'rgba(255,255,255,0.06)',
                  border: '1px solid rgba(255,255,255,0.12)',
                  borderRadius: 'var(--radius-md)',
                  padding: '1.05rem 1.2rem',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.75rem',
                }}
              >
                <Cpu size={18} style={{ color: 'var(--color-accent-bright)', flexShrink: 0 }} />
                <span style={{ fontWeight: 600, fontSize: '0.94rem', color: '#f1f5f9' }}>{item}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Clients & Partners */}
      <section className="section section-surface">
        <div className="container">
          <SectionHeading
            eyebrow="Ecosystem"
            title="Trusted Clients & Strategic Partners"
            subtitle="Long-term engagements across financial technology, healthcare, logistics, and cloud security."
            align="center"
          />

          <div className="grid grid-3">
            {partners.map((entry) => (
              <Card key={entry.id}>
                <CardBody>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.8rem' }}>
                    <span className="icon-box">
                      <Building2 size={20} />
                    </span>
                    <Badge variant={getStatusVariant(entry.type)}>
                      {formatStatusLabel(entry.type)}
                    </Badge>
                  </div>
                  <h3 style={{ fontSize: '1.06rem', marginBottom: '0.35rem' }}>{entry.name}</h3>
                  <p className="text-muted" style={{ fontSize: '0.84rem', marginBottom: '0.6rem' }}>
                    {entry.category}
                  </p>
                  <p className="text-secondary" style={{ fontSize: '0.9rem' }}>
                    {entry.description}
                  </p>
                </CardBody>
              </Card>
            ))}
          </div>

          <div style={{ marginTop: '2rem', textAlign: 'center' }}>
            <Button to="/clients-partners" variant="secondary">
              View All Clients & Partners <ArrowRight size={16} />
            </Button>
          </div>
        </div>
      </section>

      {/* Latest Announcements */}
      <section className="section">
        <div className="container">
          <SectionHeading
            eyebrow="Press & Updates"
            title="Latest Announcements"
            subtitle="Operational milestones, partnerships, and company news from CITS."
          />

          <div className="grid grid-3">
            {latestNews.map((item) => (
              <Card key={item.id}>
                <CardBody>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', color: 'var(--color-text-muted)', fontSize: '0.82rem', marginBottom: '0.65rem' }}>
                    <Calendar size={14} />
                    <span>{formatDate(item.publishedAt)}</span>
                  </div>
                  <h3 style={{ fontSize: '1.08rem', marginBottom: '0.6rem' }}>{item.title}</h3>
                  <p className="text-muted" style={{ fontSize: '0.92rem', flex: 1 }}>
                    {item.summary}
                  </p>
                </CardBody>
                <CardFooter>
                  <Button to={`/news/${item.id}`} variant="ghost" size="sm">
                    Read Announcement <ArrowRight size={15} />
                  </Button>
                </CardFooter>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Call to Action */}
      <section className="section-sm" style={{ paddingBottom: '4.5rem' }}>
        <div className="container">
          <div
            style={{
              background: 'linear-gradient(135deg, var(--color-navy-900) 0%, var(--color-primary) 100%)',
              color: '#ffffff',
              borderRadius: 'var(--radius-xl)',
              padding: '2.75rem 2.25rem',
              display: 'flex',
              flexWrap: 'wrap',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: '1.5rem',
            }}
          >
            <div style={{ maxWidth: '620px' }}>
              <h2 style={{ color: '#ffffff', fontSize: 'clamp(1.5rem, 2.8vw, 2rem)', marginBottom: '0.6rem' }}>
                Ready to Modernize Your Cloud & Enterprise Systems?
              </h2>
              <p style={{ color: '#dbeafe', fontSize: '0.98rem' }}>
                Speak directly with our solutions architects or explore open engineering roles across CITS.
              </p>
            </div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.8rem' }}>
              <Button to="/contact" variant="accent" size="lg">
                Start a Conversation <CheckCircle2 size={17} />
              </Button>
              <Button to="/careers" variant="outline-light" size="lg">
                Explore Careers
              </Button>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
