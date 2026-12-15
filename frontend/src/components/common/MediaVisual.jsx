import { useState } from 'react';
import IconResolver from './IconResolver.jsx';

const PALETTES = [
  ['#0b223f', '#0f4c81'],
  ['#0f172a', '#0284c7'],
  ['#11325b', '#0369a1'],
  ['#071426', '#0f766e'],
];

export default function MediaVisual({
  imageUrl,
  alt,
  title,
  category,
  icon = 'cloud',
  height = '200px',
  variantIndex = 0,
}) {
  const [imgFailed, setImgFailed] = useState(false);

  if (imageUrl && !imgFailed) {
    return (
      <img
        src={imageUrl}
        alt={alt || title || 'CITS visual'}
        className="media-cover"
        style={{ height }}
        onError={() => setImgFailed(true)}
      />
    );
  }

  const [bgA, bgB] = PALETTES[Math.abs(variantIndex) % PALETTES.length];

  return (
    <div
      style={{
        height,
        background: `linear-gradient(135deg, ${bgA} 0%, ${bgB} 100%)`,
        color: '#ffffff',
        padding: '1.35rem',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        position: 'relative',
        overflow: 'hidden',
      }}
      aria-label={alt || title}
    >
      <svg
        width="180"
        height="180"
        viewBox="0 0 180 180"
        fill="none"
        style={{ position: 'absolute', right: '-24px', bottom: '-24px', opacity: 0.14 }}
        aria-hidden="true"
      >
        <circle cx="90" cy="90" r="72" stroke="white" strokeWidth="2" />
        <circle cx="90" cy="90" r="46" stroke="white" strokeWidth="2" strokeDasharray="6 6" />
        <path d="M18 90H162M90 18V162" stroke="white" strokeWidth="1.5" />
      </svg>

      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', position: 'relative' }}>
        <span
          style={{
            fontSize: '0.73rem',
            fontWeight: 700,
            textTransform: 'uppercase',
            letterSpacing: '0.07em',
            backgroundColor: 'rgba(255,255,255,0.14)',
            padding: '0.26rem 0.6rem',
            borderRadius: '999px',
          }}
        >
          {category || 'CITS Solution'}
        </span>
        <span
          style={{
            width: '36px',
            height: '36px',
            borderRadius: '9px',
            backgroundColor: 'rgba(255,255,255,0.14)',
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <IconResolver name={icon} size={18} />
        </span>
      </div>

      {title && (
        <div
          style={{
            position: 'relative',
            fontFamily: 'var(--font-display)',
            fontWeight: 700,
            fontSize: '1.02rem',
            lineHeight: 1.3,
            maxWidth: '92%',
          }}
        >
          {title}
        </div>
      )}
    </div>
  );
}
