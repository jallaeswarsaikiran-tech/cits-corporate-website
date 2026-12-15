import { CheckCircle2, Compass, Target, Users, Award } from 'lucide-react';
import useAsyncResource from '../../hooks/useAsyncResource.js';
import { publicService } from '../../services/publicService.js';
import PageBanner from '../../components/common/PageBanner.jsx';
import SectionHeading from '../../components/common/SectionHeading.jsx';
import Card, { CardBody } from '../../components/common/Card.jsx';
import Button from '../../components/common/Button.jsx';
import Loading from '../../components/common/Loading.jsx';
import ErrorState from '../../components/common/ErrorState.jsx';

export default function AboutPage() {
  const { data: content, loading, error, reload } = useAsyncResource(
    () => publicService.getContentSection('about'),
    []
  );

  if (loading) return <Loading message="Loading company profile..." />;
  if (error) return <ErrorState message={error} onRetry={reload} />;

  const meta = content?.metadata || {};
  const coreValues = meta.coreValues || [];
  const objectives = meta.objectives || [];
  const team = meta.team || [];

  return (
    <div>
      <PageBanner
        title={content?.title || 'About CITS – Cloud Infratech Solutions'}
        subtitle={
          content?.subtitle ||
          'Delivering measurable reliability, security, and engineering clarity for modern enterprises.'
        }
        breadcrumbLabel="About Us"
      />

      {/* Organization Overview */}
      <section className="section section-surface">
        <div className="container">
          <div className="grid grid-2" style={{ gap: '2.5rem', alignItems: 'start' }}>
            <div>
              <SectionHeading
                eyebrow="Organization"
                title="Who We Are"
                subtitle={meta.overview}
              />
              <Button to="/services" variant="primary">
                Explore Our Capabilities
              </Button>
            </div>

            <div className="grid" style={{ gap: '1.25rem' }}>
              <Card hover={false}>
                <CardBody>
                  <div style={{ display: 'flex', gap: '1rem', alignItems: 'flex-start' }}>
                    <span className="icon-box">
                      <Target size={22} />
                    </span>
                    <div>
                      <h3 style={{ fontSize: '1.14rem', marginBottom: '0.45rem' }}>Our Mission</h3>
                      <p className="text-secondary">{meta.mission}</p>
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
                      <h3 style={{ fontSize: '1.14rem', marginBottom: '0.45rem' }}>Our Vision</h3>
                      <p className="text-secondary">{meta.vision}</p>
                    </div>
                  </div>
                </CardBody>
              </Card>
            </div>
          </div>
        </div>
      </section>

      {/* Core Values */}
      <section className="section">
        <div className="container">
          <SectionHeading
            eyebrow="Principles"
            title="Core Engineering Values"
            subtitle="Standards that guide every architecture review, deployment, and client engagement."
          />

          <div className="grid grid-4">
            {coreValues.map((val) => (
              <Card key={val.title}>
                <CardBody>
                  <span className="icon-box" style={{ marginBottom: '1rem' }}>
                    <Award size={20} />
                  </span>
                  <h3 style={{ fontSize: '1.08rem', marginBottom: '0.5rem' }}>{val.title}</h3>
                  <p className="text-muted" style={{ fontSize: '0.92rem' }}>
                    {val.description}
                  </p>
                </CardBody>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Company Objectives */}
      <section className="section section-surface">
        <div className="container">
          <SectionHeading
            eyebrow="Strategic Focus"
            title="Company Objectives"
            subtitle="Concrete goals driving our cloud operations and software delivery."
          />
          <div className="grid grid-2">
            {objectives.map((objective, idx) => (
              <div
                key={idx}
                style={{
                  display: 'flex',
                  alignItems: 'flex-start',
                  gap: '0.85rem',
                  padding: '1.25rem',
                  backgroundColor: 'var(--color-bg)',
                  borderRadius: 'var(--radius-md)',
                  border: '1px solid var(--color-border)',
                }}
              >
                <CheckCircle2 size={20} style={{ color: 'var(--color-primary)', marginTop: '2px', flexShrink: 0 }} />
                <p className="text-secondary" style={{ fontWeight: 500 }}>
                  {objective}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Leadership & Team */}
      {team.length > 0 && (
        <section className="section">
          <div className="container">
            <SectionHeading
              eyebrow="Leadership"
              title="Engineering & Executive Team"
              subtitle="Seasoned cloud architects, security specialists, and delivery leaders."
            />
            <div className="grid grid-4">
              {team.map((member) => (
                <Card key={member.name}>
                  <CardBody>
                    <span className="icon-box" style={{ marginBottom: '1rem' }}>
                      <Users size={20} />
                    </span>
                    <h3 style={{ fontSize: '1.06rem', marginBottom: '0.25rem' }}>{member.name}</h3>
                    <p style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--color-primary)', marginBottom: '0.6rem' }}>
                      {member.role}
                    </p>
                    <p className="text-muted" style={{ fontSize: '0.88rem' }}>
                      {member.focus}
                    </p>
                  </CardBody>
                </Card>
              ))}
            </div>
          </div>
        </section>
      )}
    </div>
  );
}
