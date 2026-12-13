import React, { useEffect, useRef, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import Seo from '../Seo';
import { useCart } from '../../store/CartContext';
import {
  backImageFromSamples,
  findVariant,
  formatMoney,
  galleryIndexForImage,
  imageForSelection,
  imageKey,
  initialSelection,
  labeledViews,
  optionKind,
  readImageSample,
  sanitizeDescription,
  shopifyImage,
  shopifyRequest,
  viewFromLabel,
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
  const [view, setView] = useState('front');
  const [samples, setSamples] = useState(null);
  const swipeStart = useRef(null);
  const swipeDirection = useRef(0);
  const swiped = useRef(false);

  useEffect(() => {
    let cancelled = false;
    setState({ status: 'loading' });
    setImageIndex(null);
    setView('front');
    setSamples(null);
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
  const labeled = labeledViews(images, selectedColor);
  const frontImage = labeled?.front || selectionImage;
  const sampledBack = backImageFromSamples(images, frontImage, samples);
  const backImage = labeled?.back || sampledBack;
  const bothViews = Boolean(frontImage?.url && backImage?.url);
  const viewImage = view === 'back' && backImage?.url ? backImage : frontImage;
  const viewIndex = galleryIndexForImage(images, viewImage);
  const selectionIndex = viewIndex >= 0 ? viewIndex : galleryIndexForImage(images, selectionImage);
  const current =
    imageIndex == null
      ? viewImage || (selectionIndex >= 0 ? images[selectionIndex] : selectionImage)
      : images[imageIndex] || null;

  useEffect(() => {
    setImageIndex(null);
  }, [product?.id, selectedColor]);

  useEffect(() => {
    if (!product || labeledViews(images, selectedColor)) return undefined;
    let cancelled = false;
    (async () => {
      const entries = await Promise.all(
        images.map(async (image) => [imageKey(image.url), await readImageSample(image.url)])
      );
      if (cancelled) return;
      const next = {};
      entries.forEach(([key, sample]) => {
        if (sample) next[key] = sample;
      });
      setSamples(next);
    })();
    return () => {
      cancelled = true;
    };
    // Image sampling depends on the loaded product gallery.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [product?.id]);

  const showImage = (index) => {
    setImageIndex(index);
    const image = images[index];
    if (!image) return;
    if (frontImage?.url && imageKey(image.url) === imageKey(frontImage.url)) setView('front');
    if (backImage?.url && imageKey(image.url) === imageKey(backImage.url)) setView('back');
    const labeledView = viewFromLabel(image);
    if (labeledView) setView(labeledView);
  };

  const stepImage = (direction) => {
    if (!images.length) return;
    const from = imageIndex == null ? Math.max(0, selectionIndex) : imageIndex;
    showImage((from + direction + images.length) % images.length);
  };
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
      if (event.key === 'ArrowRight' || event.key === 'ArrowLeft') {
        if (!images.length) return;
        const from = imageIndex == null ? Math.max(0, selectionIndex) : imageIndex;
        const next = event.key === 'ArrowRight'
          ? (from + 1) % images.length
          : (from - 1 + images.length) % images.length;
        setImageIndex(next);
      }
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [lightbox, images.length, selectionIndex, imageIndex]);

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
                    onClick={() => {
                      if (swiped.current) {
                        swiped.current = false;
                        return;
                      }
                      setLightbox(true);
                    }}
                    onTouchStart={(event) => {
                      const touch = event.changedTouches[0];
                      swipeStart.current = touch ? { x: touch.clientX, y: touch.clientY } : null;
                      swipeDirection.current = 0;
                      swiped.current = false;
                    }}
                    onTouchMove={(event) => {
                      const touch = event.changedTouches[0];
                      const start = swipeStart.current;
                      if (!touch || !start || swipeDirection.current) return;
                      const dx = touch.clientX - start.x;
                      const dy = touch.clientY - start.y;
                      if (Math.abs(dx) < 40 || Math.abs(dx) <= Math.abs(dy)) return;
                      swipeDirection.current = dx < 0 ? 1 : -1;
                    }}
                    onTouchEnd={(event) => {
                      const touch = event.changedTouches[0];
                      const start = swipeStart.current;
                      const tracked = swipeDirection.current;
                      swipeStart.current = null;
                      swipeDirection.current = 0;
                      if (!start || images.length < 2) return;
                      let direction = tracked;
                      if (!direction && touch) {
                        const dx = touch.clientX - start.x;
                        const dy = touch.clientY - start.y;
                        if (Math.abs(dx) >= 40 && Math.abs(dx) > Math.abs(dy)) direction = dx < 0 ? 1 : -1;
                      }
                      if (!direction) return;
                      swiped.current = true;
                      stepImage(direction);
                    }}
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
                {bothViews ? (
                  <div className="tienda-view-toggle" role="group" aria-label="Vista del producto">
                    <button
                      type="button"
                      aria-pressed={Boolean(current?.url && frontImage?.url && imageKey(current.url) === imageKey(frontImage.url))}
                      onClick={() => {
                        setView('front');
                        setImageIndex(null);
                      }}
                    >
                      Frente
                    </button>
                    <button
                      type="button"
                      aria-pressed={Boolean(current?.url && backImage?.url && imageKey(current.url) === imageKey(backImage.url))}
                      onClick={() => {
                        setView('back');
                        setImageIndex(null);
                      }}
                    >
                      Espalda
                    </button>
                  </div>
                ) : null}
                {images.length > 1 ? (
                  <div className="tienda-thumbs" aria-label="Imágenes del producto">
                    {images.map((image, index) => (
                      <button
                        key={`${image.url}-${index}`}
                        type="button"
                        aria-current={current?.url && imageKey(image.url) === imageKey(current.url) ? 'true' : undefined}
                        aria-label={`Ver imagen ${index + 1} de ${product.title}`}
                        onClick={() => showImage(index)}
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
                onClick={() => stepImage(-1)}
              >
                ‹
              </button>
              <button
                type="button"
                className="tienda-lightbox-nav next"
                aria-label="Imagen siguiente"
                onClick={() => stepImage(1)}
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
