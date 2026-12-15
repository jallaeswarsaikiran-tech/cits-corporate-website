import { useState } from 'react';
import { ChevronLeft, ChevronRight, Maximize2 } from 'lucide-react';
import useAsyncResource from '../../hooks/useAsyncResource.js';
import { publicService } from '../../services/publicService.js';
import PageBanner from '../../components/common/PageBanner.jsx';
import Card, { CardBody } from '../../components/common/Card.jsx';
import Badge from '../../components/common/Badge.jsx';
import MediaVisual from '../../components/common/MediaVisual.jsx';
import Modal from '../../components/common/Modal.jsx';
import Button from '../../components/common/Button.jsx';
import Loading from '../../components/common/Loading.jsx';
import ErrorState from '../../components/common/ErrorState.jsx';
import EmptyState from '../../components/common/EmptyState.jsx';

export default function GalleryPage() {
  const { data: items, loading, error, reload } = useAsyncResource(
    () => publicService.getGallery(),
    []
  );
  const [category, setCategory] = useState('ALL');
  const [activeIndex, setActiveIndex] = useState(null);

  if (loading) return <Loading message="Loading media gallery..." />;
  if (error) return <ErrorState message={error} onRetry={reload} />;

  const list = Array.isArray(items) ? items : [];
  const categories = ['ALL', ...new Set(list.map((i) => i.category).filter(Boolean))];
  const filtered = list.filter((i) => category === 'ALL' || i.category === category);
  const activeItem = activeIndex !== null ? filtered[activeIndex] : null;

  return (
    <div>
      <PageBanner
        title="Corporate Media Gallery"
        subtitle="Inside CITS operations centers, architecture summits, team workshops, and infrastructure audits."
        breadcrumbLabel="Gallery"
      />

      <section className="section">
        <div className="container">
          <div className="filter-bar">
            <div className="filter-pills" role="group" aria-label="Filter gallery by category">
              {categories.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  className={`filter-pill ${category === cat ? 'active' : ''}`}
                  onClick={() => {
                    setCategory(cat);
                    setActiveIndex(null);
                  }}
                >
                  {cat === 'ALL' ? 'All Media' : cat}
                </button>
              ))}
            </div>
          </div>

          {filtered.length === 0 ? (
            <EmptyState
              title="No gallery media available"
              message="No images have been published for the selected category yet."
            />
          ) : (
            <div className="grid grid-3">
              {filtered.map((item, idx) => (
                <Card key={item.id}>
                  <div
                    role="button"
                    tabIndex={0}
                    onClick={() => setActiveIndex(idx)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        setActiveIndex(idx);
                      }
                    }}
                    style={{ cursor: 'pointer', position: 'relative' }}
                    aria-label={`Preview ${item.title}`}
                  >
                    <MediaVisual
                      imageUrl={item.imageUrl}
                      alt={item.altText || item.title}
                      title={item.title}
                      category={item.category}
                      variantIndex={idx}
                      height="210px"
                    />
                    <span
                      style={{
                        position: 'absolute',
                        right: '12px',
                        bottom: '12px',
                        backgroundColor: 'rgba(7, 20, 38, 0.72)',
                        color: '#ffffff',
                        borderRadius: '8px',
                        padding: '0.35rem',
                        display: 'inline-flex',
                      }}
                    >
                      <Maximize2 size={15} />
                    </span>
                  </div>
                  <CardBody>
                    <div style={{ marginBottom: '0.5rem' }}>
                      <Badge variant="primary">{item.category}</Badge>
                    </div>
                    <h2 style={{ fontSize: '1.08rem', marginBottom: '0.35rem' }}>{item.title}</h2>
                    <p className="text-muted" style={{ fontSize: '0.9rem' }}>
                      {item.caption}
                    </p>
                  </CardBody>
                </Card>
              ))}
            </div>
          )}
        </div>
      </section>

      <Modal
        isOpen={Boolean(activeItem)}
        onClose={() => setActiveIndex(null)}
        title={activeItem?.title || 'Media Preview'}
        maxWidth="840px"
      >
        {activeItem && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <MediaVisual
              imageUrl={activeItem.imageUrl}
              alt={activeItem.altText || activeItem.title}
              title={activeItem.title}
              category={activeItem.category}
              variantIndex={activeIndex || 0}
              height="360px"
            />
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '1rem', flexWrap: 'wrap' }}>
              <div>
                <Badge variant="primary">{activeItem.category}</Badge>
                <p className="text-secondary" style={{ marginTop: '0.5rem' }}>
                  {activeItem.caption}
                </p>
              </div>
              {filtered.length > 1 && (
                <div style={{ display: 'flex', gap: '0.5rem' }}>
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() =>
                      setActiveIndex((prev) => (prev - 1 + filtered.length) % filtered.length)
                    }
                  >
                    <ChevronLeft size={16} /> Prev
                  </Button>
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() => setActiveIndex((prev) => (prev + 1) % filtered.length)}
                  >
                    Next <ChevronRight size={16} />
                  </Button>
                </div>
              )}
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
