import React, { useEffect, useRef, useState } from 'react';
import { useCart } from '../../store/CartContext';

const BagButton = ({ className = '' }) => {
  const { count, setOpen } = useCart();
  const hasItems = count > 0;
  const previousCount = useRef(count);
  const [entering, setEntering] = useState(false);

  useEffect(() => {
    const wasEmpty = previousCount.current < 1;
    previousCount.current = count;
    if (hasItems && wasEmpty) setEntering(true);
    if (!hasItems) setEntering(false);
  }, [count, hasItems]);

  const label = count === 1 ? 'Bolsa, 1 artículo' : `Bolsa, ${count} artículos`;

  return (
    <button
      type="button"
      className={`tienda-bag ${hasItems ? 'is-visible' : 'is-empty'}${entering ? ' is-entering' : ''} ${className}`.trim()}
      aria-label={hasItems ? label : undefined}
      aria-hidden={hasItems ? undefined : true}
      tabIndex={hasItems ? 0 : -1}
      onClick={() => {
        if (!hasItems) return;
        setOpen(true);
      }}
      onAnimationEnd={() => setEntering(false)}
    >
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <path
          d="M6.5 8.5h11l-.7 11.2a1.5 1.5 0 0 1-1.5 1.4H8.7a1.5 1.5 0 0 1-1.5-1.4L6.5 8.5Z"
          stroke="currentColor"
          strokeWidth="1.4"
        />
        <path
          d="M9 8.5V7.2A3 3 0 0 1 12 4.2 3 3 0 0 1 15 7.2v1.3"
          stroke="currentColor"
          strokeWidth="1.4"
        />
      </svg>
      {hasItems ? (
        <span className="tienda-bag-count" aria-hidden="true">
          {count}
        </span>
      ) : null}
      {hasItems ? (
        <span className="sr-only" aria-live="polite">
          {label}
        </span>
      ) : null}
    </button>
  );
};

export default BagButton;
