import { useParams } from 'react-router-dom';
import { ArrowLeft, Calendar } from 'lucide-react';
import useAsyncResource from '../../hooks/useAsyncResource.js';
import { publicService } from '../../services/publicService.js';
import PageBanner from '../../components/common/PageBanner.jsx';
import Button from '../../components/common/Button.jsx';
import MediaVisual from '../../components/common/MediaVisual.jsx';
import Loading from '../../components/common/Loading.jsx';
import ErrorState from '../../components/common/ErrorState.jsx';
import EmptyState from '../../components/common/EmptyState.jsx';
import { formatDate } from '../../utils/formatters.js';

export default function PressReleaseDetailPage() {
  const { id } = useParams();
  const { data: article, loading, error, reload } = useAsyncResource(
    () => publicService.getPressReleaseById(id),
    [id]
  );

  if (loading) return <Loading message="Loading announcement..." />;
  if (error) return <ErrorState message={error} onRetry={reload} />;

  if (!article) {
    return (
      <section className="section">
        <div className="container">
          <EmptyState
            title="Announcement not found"
            message="The requested press release could not be located."
            action={
              <Button to="/news" variant="primary" size="sm">
                <ArrowLeft size={15} /> Back to News
              </Button>
            }
          />
        </div>
      </section>
    );
  }

  return (
    <div>
      <PageBanner
        title={article.title}
        subtitle={article.summary}
        breadcrumbLabel="Press Release"
      />

      <section className="section">
        <div className="container" style={{ maxWidth: '860px' }}>
          <div style={{ marginBottom: '1.5rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
            <Button to="/news" variant="secondary" size="sm">
              <ArrowLeft size={15} /> All Press Releases
            </Button>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', color: 'var(--color-text-muted)', fontSize: '0.9rem' }}>
              <Calendar size={16} />
              <span>Published {formatDate(article.publishedAt || article.createdAt)}</span>
            </div>
          </div>

          <div style={{ borderRadius: 'var(--radius-lg)', overflow: 'hidden', marginBottom: '2rem', border: '1px solid var(--color-border)' }}>
            <MediaVisual
              imageUrl={article.featuredImage}
              title={article.title}
              category="Official Announcement"
              icon="globe"
              height="300px"
            />
          </div>

          <div
            style={{
              backgroundColor: 'var(--color-surface)',
              border: '1px solid var(--color-border)',
              borderRadius: 'var(--radius-lg)',
              padding: '2rem',
              lineHeight: 1.8,
              color: 'var(--color-text-secondary)',
              whiteSpace: 'pre-line',
            }}
          >
            {article.content}
          </div>
        </div>
      </section>
    </div>
  );
}
