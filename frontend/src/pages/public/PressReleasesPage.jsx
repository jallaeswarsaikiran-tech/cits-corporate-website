import { Calendar, ArrowRight } from 'lucide-react';
import useAsyncResource from '../../hooks/useAsyncResource.js';
import { publicService } from '../../services/publicService.js';
import PageBanner from '../../components/common/PageBanner.jsx';
import Card, { CardBody, CardFooter } from '../../components/common/Card.jsx';
import Button from '../../components/common/Button.jsx';
import MediaVisual from '../../components/common/MediaVisual.jsx';
import Loading from '../../components/common/Loading.jsx';
import ErrorState from '../../components/common/ErrorState.jsx';
import EmptyState from '../../components/common/EmptyState.jsx';
import { formatDate } from '../../utils/formatters.js';

export default function PressReleasesPage() {
  const { data: items, loading, error, reload } = useAsyncResource(
    () => publicService.getPressReleases(),
    []
  );

  if (loading) return <Loading message="Loading press releases and news..." />;
  if (error) return <ErrorState message={error} onRetry={reload} />;

  const list = Array.isArray(items) ? items : [];

  return (
    <div>
      <PageBanner
        title="Press Releases & News"
        subtitle="Official corporate announcements, operational milestones, and strategic partnerships at CITS."
        breadcrumbLabel="News"
      />

      <section className="section">
        <div className="container">
          {list.length === 0 ? (
            <EmptyState
              title="No press releases published"
              message="Check back soon for company announcements and operational updates."
            />
          ) : (
            <div className="grid grid-3">
              {list.map((article, idx) => (
                <Card key={article.id}>
                  <MediaVisual
                    imageUrl={article.featuredImage}
                    title={article.title}
                    category="Press Release"
                    icon="globe"
                    variantIndex={idx}
                    height="185px"
                  />
                  <CardBody>
                    <div
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '0.45rem',
                        color: 'var(--color-text-muted)',
                        fontSize: '0.82rem',
                        marginBottom: '0.6rem',
                      }}
                    >
                      <Calendar size={14} />
                      <span>{formatDate(article.publishedAt || article.createdAt)}</span>
                    </div>
                    <h2 style={{ fontSize: '1.14rem', marginBottom: '0.55rem' }}>{article.title}</h2>
                    <p className="text-muted" style={{ fontSize: '0.92rem', flex: 1 }}>
                      {article.summary}
                    </p>
                  </CardBody>
                  <CardFooter>
                    <Button to={`/news/${article.id}`} variant="ghost" size="sm">
                      Read Full Release <ArrowRight size={15} />
                    </Button>
                  </CardFooter>
                </Card>
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
