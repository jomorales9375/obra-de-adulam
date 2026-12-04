import React, { useMemo, useState } from 'react';

/**
 * Renders a YouTube thumbnail at the highest available resolution.
 * Never substitutes local stock photography.
 */
const qualityChain = (videoId, preferred) => {
  const id = videoId || '';
  const candidates = [];
  if (preferred && /^https?:\/\//i.test(preferred)) {
    candidates.push(preferred);
  }
  if (id) {
    candidates.push(
      `https://i.ytimg.com/vi/${id}/maxresdefault.jpg`,
      `https://i.ytimg.com/vi/${id}/sddefault.jpg`,
      `https://i.ytimg.com/vi/${id}/hqdefault.jpg`,
      `https://i.ytimg.com/vi/${id}/mqdefault.jpg`
    );
  }
  return [...new Set(candidates)];
};

const YouTubeThumbnail = ({ videoId, src, alt = '', className = '' }) => {
  const chain = useMemo(() => qualityChain(videoId, src), [videoId, src]);
  const [index, setIndex] = useState(0);
  const current = chain[Math.min(index, Math.max(chain.length - 1, 0))] || '';

  if (!current) {
    return <div className={`h-full w-full bg-ink/30 ${className}`} aria-hidden />;
  }

  return (
    <img
      src={current}
      alt={alt}
      className={className || 'h-full w-full object-cover'}
      loading="lazy"
      decoding="async"
      referrerPolicy="no-referrer"
      onError={() => {
        setIndex((prev) => (prev + 1 < chain.length ? prev + 1 : prev));
      }}
    />
  );
};

export default YouTubeThumbnail;
