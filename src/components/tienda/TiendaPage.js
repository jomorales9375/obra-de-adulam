import React, { useEffect, useMemo, useState } from 'react';
import Seo from '../Seo';
import { shopifyRequest } from '../../store/shopifyApi';
import ProductCard from './ProductCard';
import QuickPreview from './QuickPreview';
import './tienda.css';

const TiendaPage = () => {
  const [state, setState] = useState({ status: 'loading' });
  const [collection, setCollection] = useState('all');
  const [preview, setPreview] = useState(null);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const result = await shopifyRequest({ action: 'catalog' });
        if (cancelled) return;
        const data = result.data || {};
        if (data.configured === false) {
          setState({ status: 'unconfigured' });
          return;
        }
        if (!result.ok || data.available === false) {
          setState({ status: 'unavailable' });
          return;
        }
        setState({
          status: 'ready',
          products: data.products || [],
          collections: data.collections || [],
        });
      } catch {
        if (!cancelled) setState({ status: 'unavailable' });
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const products = useMemo(() => {
    if (state.status !== 'ready') return [];
    if (collection === 'all') return state.products;
    const match = state.collections.find((item) => item.handle === collection);
    if (!match) return [];
    const ids = new Set(match.productIds);
    return state.products.filter((product) => ids.has(product.id));
  }, [state, collection]);

  const scrollToCatalog = () => {
    document.getElementById('catalogo-tienda')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <div className="tienda-page">
      <Seo
        title="Tienda"
        description="Colección de Obra de Adulam inspirada en nuestra fe y nuestra identidad en Cristo."
        path="/tienda"
      />
      <section className="tienda-hero">
        <div className="container-site tienda-hero-grid">
          <div>
            <p className="tienda-kicker">OBRA DE ADULAM · TIENDA</p>
            <h1>Una fe que llevamos con nosotros.</h1>
          </div>
          <div>
            <p className="tienda-hero-copy">
              Una colección inspirada en nuestra fe y nuestra identidad en Cristo.
            </p>
            <button type="button" className="btn-primary" onClick={scrollToCatalog}>
              Explora la colección
            </button>
          </div>
        </div>
      </section>

      <div className="container-site" id="catalogo-tienda">
        {state.status === 'loading' ? (
          <div className="tienda-skeleton" aria-live="polite" aria-busy="true">
            <span className="sr-only">Cargando la colección…</span>
            <span />
            <span />
            <span />
            <span />
          </div>
        ) : null}

        {state.status === 'unconfigured' ? (
          <div className="tienda-state">
            <h2>La tienda aún no está disponible</h2>
            <p>
              El catálogo aparecerá aquí cuando la tienda de Shopify esté conectada. No hay
              productos para mostrar en este momento.
            </p>
          </div>
        ) : null}

        {state.status === 'unavailable' ? (
          <div className="tienda-state">
            <h2>No pudimos cargar la tienda</h2>
            <p>Inténtalo de nuevo en unos minutos. El catálogo no está disponible ahora.</p>
          </div>
        ) : null}

        {state.status === 'ready' && state.products.length === 0 ? (
          <div className="tienda-state">
            <h2>Aún no hay productos publicados</h2>
            <p>Cuando haya piezas disponibles en la tienda, aparecerán en esta página.</p>
          </div>
        ) : null}

        {state.status === 'ready' && state.products.length > 0 ? (
          <>
            <div className="tienda-toolbar" role="group" aria-label="Filtrar por colección">
              <button
                type="button"
                className="tienda-filter"
                aria-pressed={collection === 'all'}
                onClick={() => setCollection('all')}
              >
                Toda la colección
              </button>
              {state.collections.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  className="tienda-filter"
                  aria-pressed={collection === item.handle}
                  onClick={() => setCollection(item.handle)}
                >
                  {item.title}
                </button>
              ))}
              <p className="tienda-count">
                {products.length} {products.length === 1 ? 'pieza' : 'piezas'}
              </p>
            </div>
            {products.length === 0 ? (
              <div className="tienda-state">
                <h2>No hay piezas en esta colección</h2>
                <p>Elige otra colección para seguir viendo el catálogo.</p>
              </div>
            ) : (
              <div className="tienda-grid">
                {products.map((product) => (
                  <ProductCard key={product.id} product={product} onPreview={setPreview} />
                ))}
              </div>
            )}
          </>
        ) : null}
      </div>

      {preview ? <QuickPreview product={preview} onClose={() => setPreview(null)} /> : null}
    </div>
  );
};

export default TiendaPage;
