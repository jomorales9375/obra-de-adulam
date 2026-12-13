import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import Seo from '../Seo';
import { useCart } from '../../store/CartContext';
import {
  findVariant,
  formatMoney,
  galleryIndexForImage,
  imageForSelection,
  imageKey,
  initialSelection,
  optionKind,
  sanitizeDescription,
  shopifyImage,
  shopifyRequest,
} from '../../store/shopifyApi';
import OptionPicker from './OptionPicker';
import ProductCard from './ProductCard';
import QuickPreview from './QuickPreview';
import './tienda.css';

const ProductDetailPage = () => {
  const { handle } = useParams();
  const { addItem, busy, notice } = useCart();
  const [state, setState] = useState({ status: 'loading' });
  const [selected, setSelected] = useState({});
  const [quantity, setQuantity] = useState(1);
  const [imageIndex, setImageIndex] = useState(null);
  const [lightbox, setLightbox] = useState(false);
  const [zoomed, setZoomed] = useState(false);
  const [preview, setPreview] = useState(null);

  useEffect(() => {
    let cancelled = false;
    setState({ status: 'loading' });
    setImageIndex(null);
    setQuantity(1);
    (async () => {
      try {
        const result = await shopifyRequest({ action: 'product', handle });
        if (cancelled) return;
        const data = result.data || {};
        if (data.configured === false) {
          setState({ status: 'unconfigured' });
          return;
        }
        if (result.status === 404 || !data.product) {
          setState({ status: 'missing' });
          return;
        }
        if (!result.ok || data.available === false) {
          setState({ status: 'unavailable' });
          return;
        }
        setSelected(initialSelection(data.product));
        setState({ status: 'ready', product: data.product, related: data.related || [] });
      } catch {
        if (!cancelled) setState({ status: 'unavailable' });
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [handle]);

  const product = state.product;
  const images = product?.images?.nodes?.length
    ? product.images.nodes
    : product?.featuredImage
      ? [product.featuredImage]
      : [];
  const colorOption = product?.options?.find((option) => optionKind(option.name) === 'color');
  const selectedColor = colorOption ? selected[colorOption.name] || '' : '';
  const selectionImage = product ? imageForSelection(product, selected) : null;
  const selectionIndex = galleryIndexForImage(images, selectionImage);
  const current =
    imageIndex == null
      ? selectionIndex >= 0
        ? images[selectionIndex]
        : selectionImage
      : images[imageIndex] || null;

  useEffect(() => {
    setImageIndex(null);
  }, [product?.id, selectedColor]);
  const variant = product ? findVariant(product, selected) : null;
  const price = variant?.price || product?.priceRange?.minVariantPrice;
  const compare = variant?.compareAtPrice;
  const showCompare = compare && price && Number(compare.amount) > Number(price.amount);

  useEffect(() => {
    if (!lightbox) return undefined;
    const onKey = (event) => {
      if (event.key === 'Escape') {
        setLightbox(false);
        setZoomed(false);
      }
      if (event.key === 'ArrowRight') {
        setImageIndex((index) => {
          if (!images.length) return index;
          const from = index == null ? Math.max(0, selectionIndex) : index;
          return (from + 1) % images.length;
        });
      }
      if (event.key === 'ArrowLeft') {
        setImageIndex((index) => {
          if (!images.length) return index;
          const from = index == null ? Math.max(0, selectionIndex) : index;
          return (from - 1 + images.length) % images.length;
        });
      }
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [lightbox, images.length, selectionIndex]);

  return (
    <div className="tienda-page">
      <Seo
        title={product ? product.title : 'Tienda'}
        description={product?.description ? product.description.slice(0, 150) : 'Detalle de la colección de Obra de Adulam.'}
        path={`/tienda/${handle}`}
      />
      <div className="container-site">
        {state.status === 'loading' ? (
          <div className="tienda-state" style={{ paddingTop: '7rem' }} aria-live="polite">
            <p>Cargando la pieza…</p>
          </div>
        ) : null}

        {state.status === 'unconfigured' ? (
          <div className="tienda-state" style={{ paddingTop: '7rem' }}>
            <h1>La tienda aún no está disponible</h1>
            <p>El catálogo aparecerá cuando la tienda de Shopify esté conectada.</p>
            <Link className="tienda-back" to="/tienda">Volver a la tienda</Link>
          </div>
        ) : null}

        {state.status === 'unavailable' ? (
          <div className="tienda-state" style={{ paddingTop: '7rem' }}>
            <h1>No pudimos cargar esta pieza</h1>
            <p>Inténtalo de nuevo en unos minutos.</p>
            <Link className="tienda-back" to="/tienda">Volver a la tienda</Link>
          </div>
        ) : null}

        {state.status === 'missing' ? (
          <div className="tienda-state" style={{ paddingTop: '7rem' }}>
            <h1>Esta pieza no está disponible</h1>
            <p>Puede que ya no esté publicada en la tienda.</p>
            <Link className="tienda-back" to="/tienda">Volver a la tienda</Link>
          </div>
        ) : null}

        {state.status === 'ready' && product ? (
          <>
            <div className="tienda-product">
              <div>
                <Link className="tienda-back" to="/tienda">Volver a la tienda</Link>
                {current?.url ? (
                  <button
                    type="button"
                    className="tienda-gallery-main"
                    onClick={() => setLightbox(true)}
                    aria-label={`Ampliar imagen de ${product.title}`}
                  >
                    <img
                      key={current.url}
                      className="tienda-gallery-image"
                      src={shopifyImage(current.url, 1200)}
                      alt={current.altText || product.title}
                      width={current.width || 1200}
                      height={current.height || 1500}
                    />
                  </button>
                ) : (
                  <div className="tienda-gallery-main tienda-gallery-missing" role="img" aria-label={`No hay imagen para el color seleccionado de ${product.title}`}>
                    No hay imagen para este color
                  </div>
                )}
                {images.length > 1 ? (
                  <div className="tienda-thumbs" aria-label="Imágenes del producto">
                    {images.map((image, index) => (
                      <button
                        key={`${image.url}-${index}`}
                        type="button"
                        aria-current={current?.url && imageKey(image.url) === imageKey(current.url) ? 'true' : undefined}
                        aria-label={`Ver imagen ${index + 1} de ${product.title}`}
                        onClick={() => setImageIndex(index)}
                      >
                        <img src={shopifyImage(image.url, 180)} alt="" />
                      </button>
                    ))}
                  </div>
                ) : null}
              </div>
              <div>
                <h1>{product.title}</h1>
                {price ? (
                  <p className="tienda-price">
                    {showCompare ? (
                      <s>
                        <span className="sr-only">Precio anterior </span>
                        {formatMoney(compare.amount, compare.currencyCode)}
                      </s>
                    ) : null}
                    {formatMoney(price.amount, price.currencyCode)}
                  </p>
                ) : null}
                <p className={`tienda-stock${variant?.availableForSale ? '' : ' is-out'}`}>
                  {variant ? (variant.availableForSale ? 'Disponible' : 'Agotado') : 'Elige una combinación disponible'}
                </p>
                <OptionPicker product={product} selected={selected} onChange={setSelected} />
                <div className="tienda-qty">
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
                {notice ? (
                  <p className="tienda-note" role="alert">
                    {notice}
                  </p>
                ) : null}
                {product.descriptionHtml ? (
                  <div
                    className="tienda-desc"
                    dangerouslySetInnerHTML={{ __html: sanitizeDescription(product.descriptionHtml) }}
                  />
                ) : product.description ? (
                  <p className="tienda-desc">{product.description}</p>
                ) : null}
              </div>
            </div>

            {state.related.length ? (
              <section className="tienda-related" aria-labelledby="relacionados-titulo">
                <h2 id="relacionados-titulo">También en la colección</h2>
                <div className="tienda-grid">
                  {state.related.map((item) => (
                    <ProductCard key={item.id} product={item} onPreview={setPreview} />
                  ))}
                </div>
              </section>
            ) : null}
          </>
        ) : null}
      </div>

      {lightbox && current?.url ? (
        <div className="tienda-lightbox" role="dialog" aria-modal="true" aria-label={`Imagen ampliada de ${product.title}`}>
          <img
            src={shopifyImage(current.url, 1800)}
            alt={current.altText || product.title}
            className={zoomed ? 'is-zoomed' : ''}
            onClick={() => setZoomed((value) => !value)}
          />
          <div className="tienda-lightbox-bar">
            <button type="button" onClick={() => setZoomed((value) => !value)}>
              {zoomed ? 'Alejar' : 'Acercar'}
            </button>
            <button
              type="button"
              onClick={() => {
                setLightbox(false);
                setZoomed(false);
              }}
            >
              Cerrar
            </button>
          </div>
          {images.length > 1 ? (
            <>
              <button
                type="button"
                className="tienda-lightbox-nav prev"
                aria-label="Imagen anterior"
                onClick={() =>
                  setImageIndex((index) => {
                    const from = index == null ? Math.max(0, selectionIndex) : index;
                    return (from - 1 + images.length) % images.length;
                  })
                }
              >
                ‹
              </button>
              <button
                type="button"
                className="tienda-lightbox-nav next"
                aria-label="Imagen siguiente"
                onClick={() =>
                  setImageIndex((index) => {
                    const from = index == null ? Math.max(0, selectionIndex) : index;
                    return (from + 1) % images.length;
                  })
                }
              >
                ›
              </button>
            </>
          ) : null}
        </div>
      ) : null}

      {preview ? <QuickPreview product={preview} onClose={() => setPreview(null)} /> : null}
    </div>
  );
};

export default ProductDetailPage;
