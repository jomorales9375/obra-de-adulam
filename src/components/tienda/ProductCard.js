import React from 'react';
import { Link } from 'react-router-dom';
import { formatMoney, shopifyImage } from '../../store/shopifyApi';

const ProductCard = ({ product, onPreview }) => {
  const image = product.featuredImage;
  const min = product.priceRange?.minVariantPrice;
  const max = product.priceRange?.maxVariantPrice;
  const price =
    min && max && min.amount !== max.amount
      ? `${formatMoney(min.amount, min.currencyCode)} – ${formatMoney(max.amount, max.currencyCode)}`
      : formatMoney(min?.amount, min?.currencyCode);

  return (
    <article className="tienda-card">
      <Link to={`/tienda/${product.handle}`} className="tienda-card-media" aria-label={product.title}>
        {image?.url ? (
          <img
            src={shopifyImage(image.url, 720)}
            alt={image.altText || product.title}
            loading="lazy"
            width={image.width || 720}
            height={image.height || 900}
          />
        ) : null}
      </Link>
      <div className="tienda-card-body">
        <h2>
          <Link to={`/tienda/${product.handle}`}>{product.title}</Link>
        </h2>
        {price ? <p className="tienda-price">{price}</p> : null}
        <p className={`tienda-stock${product.availableForSale ? '' : ' is-out'}`}>
          {product.availableForSale ? 'Disponible' : 'Agotado'}
        </p>
        <div className="tienda-card-actions">
          <button type="button" className="tienda-text-btn" onClick={() => onPreview(product)}>
            Vista rápida
          </button>
        </div>
      </div>
    </article>
  );
};

export default ProductCard;
