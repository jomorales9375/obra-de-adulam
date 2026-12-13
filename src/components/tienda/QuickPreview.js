import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { useCart } from '../../store/CartContext';
import {
  findVariant,
  formatMoney,
  imageForSelection,
  initialSelection,
  shopifyImage,
} from '../../store/shopifyApi';
import OptionPicker from './OptionPicker';

const QuickPreview = ({ product, onClose }) => {
  const { addItem, busy } = useCart();
  const [selected, setSelected] = useState(() => initialSelection(product));
  const [quantity, setQuantity] = useState(1);
  const closeRef = useRef(null);
  const dialogRef = useRef(null);
  const variant = findVariant(product, selected);
  const image = imageForSelection(product, selected);

  useEffect(() => {
    const previous = document.activeElement;
    closeRef.current?.focus();
    const onKey = (event) => {
      if (event.key === 'Escape') onClose();
      if (event.key !== 'Tab' || !dialogRef.current) return;
      const focusable = dialogRef.current.querySelectorAll(
        'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
      );
      if (!focusable.length) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('keydown', onKey);
      if (previous && previous.focus) previous.focus();
    };
  }, [onClose]);

  const price = variant?.price || product.priceRange?.minVariantPrice;
  const compare = variant?.compareAtPrice;
  const showCompare =
    compare && price && Number(compare.amount) > Number(price.amount);

  return (
    <div className="tienda-modal" role="presentation" onMouseDown={onClose}>
      <div
        ref={dialogRef}
        className="tienda-modal-card"
        role="dialog"
        aria-modal="true"
        aria-labelledby="vista-rapida-titulo"
        onMouseDown={(event) => event.stopPropagation()}
      >
        {image?.url ? (
          <img
            key={image.url}
            className="tienda-gallery-image"
            src={shopifyImage(image.url, 800)}
            alt={image.altText || product.title}
          />
        ) : (
          <div className="tienda-gallery-missing" role="img" aria-label={`No hay imagen para el color seleccionado de ${product.title}`}>
            No hay imagen para este color
          </div>
        )}
        <div className="tienda-modal-body">
          <h2 id="vista-rapida-titulo" className="font-display text-3xl font-medium">
            {product.title}
          </h2>
          {price ? (
            <p className="tienda-price">
              {showCompare ? <s>{formatMoney(compare.amount, compare.currencyCode)}</s> : null}
              {formatMoney(price.amount, price.currencyCode)}
            </p>
          ) : null}
          <p className={`tienda-stock${variant?.availableForSale ? '' : ' is-out'}`}>
            {variant?.availableForSale ? 'Disponible' : 'Agotado'}
          </p>
          <OptionPicker product={product} selected={selected} onChange={setSelected} />
          <div className="tienda-qty" aria-label="Cantidad">
            <button type="button" aria-label="Disminuir cantidad" onClick={() => setQuantity((n) => Math.max(1, n - 1))}>
              −
            </button>
            <input
              aria-label="Cantidad"
              inputMode="numeric"
              value={quantity}
              onChange={(event) => {
                const next = Number(event.target.value);
                if (Number.isInteger(next)) setQuantity(Math.min(99, Math.max(1, next)));
              }}
            />
            <button type="button" aria-label="Aumentar cantidad" onClick={() => setQuantity((n) => Math.min(99, n + 1))}>
              +
            </button>
          </div>
          <button
            type="button"
            className="btn-primary tienda-add"
            disabled={!variant || !variant.availableForSale || busy}
            onClick={() => addItem(variant.id, quantity)}
          >
            Agregar a la bolsa
          </button>
          <p style={{ marginTop: '0.75rem' }}>
            <Link to={`/tienda/${product.handle}`} onClick={onClose}>
              Ver detalle
            </Link>
          </p>
          <button ref={closeRef} type="button" className="tienda-text-btn" onClick={onClose}>
            Cerrar
          </button>
        </div>
      </div>
    </div>
  );
};

export default QuickPreview;
