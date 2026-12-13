import React from 'react';
import { useCart } from '../../store/CartContext';

const BagButton = ({ className = '' }) => {
  const { count, setOpen } = useCart();
  const label = count === 1 ? 'Bolsa, 1 artículo' : `Bolsa, ${count} artículos`;

  return (
    <button
      type="button"
      className={`tienda-bag ${className}`.trim()}
      aria-label={label}
      onClick={() => setOpen(true)}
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
      <span className="tienda-bag-count" aria-hidden="true">
        {count}
      </span>
      <span className="sr-only" aria-live="polite">
        {label}
      </span>
    </button>
  );
};

export default BagButton;
