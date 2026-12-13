import React, { useEffect, useRef } from 'react';
import { useCart } from '../../store/CartContext';
import { formatMoney, shopifyImage, variantLabel } from '../../store/shopifyApi';

const CartDrawer = () => {
  const { cart, open, setOpen, busy, notice, updateLine, removeLine, checkout } = useCart();
  const closeRef = useRef(null);
  const panelRef = useRef(null);
  const lines = cart?.lines?.nodes || [];
  const subtotal = cart?.cost?.subtotalAmount;

  useEffect(() => {
    if (!open) return undefined;
    const previous = document.activeElement;
    closeRef.current?.focus();
    const onKey = (event) => {
      if (event.key === 'Escape') setOpen(false);
      if (event.key !== 'Tab' || !panelRef.current) return;
      const focusable = panelRef.current.querySelectorAll(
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
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = previousOverflow;
      if (previous && previous.focus) previous.focus();
    };
  }, [open, setOpen]);

  return (
    <div className={`tienda-drawer-root${open ? ' is-open' : ''}`} aria-hidden={!open}>
      <button
        type="button"
        className="tienda-drawer-backdrop"
        aria-label="Cerrar la bolsa"
        tabIndex={open ? 0 : -1}
        onClick={() => setOpen(false)}
      />
      <aside
        ref={panelRef}
        className="tienda-drawer"
        role="dialog"
        aria-modal="true"
        aria-labelledby="bolsa-titulo"
      >
        <header>
          <h2 id="bolsa-titulo">Tu bolsa</h2>
          <button ref={closeRef} type="button" className="tienda-text-btn" onClick={() => setOpen(false)}>
            Cerrar
          </button>
        </header>
        <div className="tienda-drawer-lines">
          {!lines.length ? <p>Tu bolsa está vacía.</p> : null}
          {lines.map((line) => {
            const merchandise = line.merchandise || {};
            const image = merchandise.image;
            const label = variantLabel(merchandise);
            return (
              <article key={line.id} className="tienda-line">
                {image?.url ? (
                  <img src={shopifyImage(image.url, 180)} alt={image.altText || merchandise.product?.title || ''} />
                ) : (
                  <div />
                )}
                <div>
                  <h3>{merchandise.product?.title || merchandise.title}</h3>
                  {label ? <p>{label}</p> : null}
                  <p>{formatMoney(line.cost?.totalAmount?.amount, line.cost?.totalAmount?.currencyCode)}</p>
                  <div className="tienda-qty">
                    <button
                      type="button"
                      aria-label={`Disminuir cantidad de ${merchandise.product?.title || 'artículo'}`}
                      disabled={busy}
                      onClick={() => updateLine(line.id, line.quantity - 1)}
                    >
                      −
                    </button>
                    <span aria-live="polite" style={{ minWidth: 28, textAlign: 'center', lineHeight: '44px' }}>
                      {line.quantity}
                    </span>
                    <button
                      type="button"
                      aria-label={`Aumentar cantidad de ${merchandise.product?.title || 'artículo'}`}
                      disabled={busy}
                      onClick={() => updateLine(line.id, Math.min(99, line.quantity + 1))}
                    >
                      +
                    </button>
                  </div>
                  <button type="button" className="tienda-text-btn" disabled={busy} onClick={() => removeLine(line.id)}>
                    Quitar
                  </button>
                </div>
              </article>
            );
          })}
          {notice ? (
            <p className="tienda-note" role="alert">
              {notice}
            </p>
          ) : null}
        </div>
        <footer>
          <div className="tienda-subtotal">
            <span>Subtotal</span>
            <strong>
              {subtotal ? formatMoney(subtotal.amount, subtotal.currencyCode) : '—'}
            </strong>
          </div>
          <div className="tienda-drawer-actions">
            <button
              type="button"
              className="btn-primary"
              disabled={busy || !lines.length}
              onClick={checkout}
            >
              Pago seguro
            </button>
            <button type="button" className="btn-ghost" onClick={() => setOpen(false)}>
              Seguir comprando
            </button>
          </div>
        </footer>
      </aside>
    </div>
  );
};

export default CartDrawer;
