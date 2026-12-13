import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { isSafeCheckoutUrl, shopifyRequest } from './shopifyApi';

const STORAGE_KEY = 'oda_tienda_cart_id';
const CartContext = createContext(null);

function readStoredId() {
  try {
    return window.localStorage.getItem(STORAGE_KEY) || '';
  } catch {
    return '';
  }
}

function writeStoredId(id) {
  try {
    if (id) window.localStorage.setItem(STORAGE_KEY, id);
    else window.localStorage.removeItem(STORAGE_KEY);
  } catch {
    // Storage can be unavailable; the cart still works for the current page.
  }
}

export function CartProvider({ children }) {
  const [cart, setCart] = useState(null);
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState('');
  const [configured, setConfigured] = useState(null);

  const applyCart = useCallback((next) => {
    setCart(next || null);
    writeStoredId(next && next.id ? next.id : '');
  }, []);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const status = await shopifyRequest({ action: 'status' });
        if (cancelled) return;
        setConfigured(Boolean(status.data && status.data.configured));
        if (!status.data || !status.data.configured) return;
        const stored = readStoredId();
        if (!stored) return;
        const result = await shopifyRequest({ action: 'cartGet', cartId: stored });
        if (cancelled) return;
        if (result.data && result.data.cart) applyCart(result.data.cart);
        else writeStoredId('');
      } catch {
        if (!cancelled) setConfigured(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [applyCart]);

  const addItem = useCallback(
    async (merchandiseId, quantity = 1) => {
      setBusy(true);
      setNotice('');
      try {
        const currentId = cart && cart.id ? cart.id : readStoredId();
        let result;
        if (currentId) {
          result = await shopifyRequest({
            action: 'cartLinesAdd',
            cartId: currentId,
            merchandiseId,
            quantity,
          });
          if (!result.data || !result.data.cart) {
            result = await shopifyRequest({
              action: 'cartCreate',
              lines: [{ merchandiseId, quantity }],
            });
          }
        } else {
          result = await shopifyRequest({
            action: 'cartCreate',
            lines: [{ merchandiseId, quantity }],
          });
        }
        if (result.data && result.data.configured === false) {
          setNotice('La tienda aún no está conectada.');
          return false;
        }
        if (result.data && result.data.userErrors && result.data.userErrors.length) {
          setNotice('No se pudo agregar este artículo. Revisa la talla, el color y la disponibilidad.');
          return false;
        }
        if (!result.data || !result.data.cart) {
          setNotice('No se pudo actualizar la bolsa.');
          return false;
        }
        applyCart(result.data.cart);
        setOpen(true);
        return true;
      } catch {
        setNotice('No se pudo actualizar la bolsa.');
        return false;
      } finally {
        setBusy(false);
      }
    },
    [applyCart, cart]
  );

  const updateLine = useCallback(
    async (lineId, quantity) => {
      if (!cart || !cart.id) return;
      setBusy(true);
      setNotice('');
      try {
        const action = quantity < 1 ? 'cartLinesRemove' : 'cartLinesUpdate';
        const result = await shopifyRequest({
          action,
          cartId: cart.id,
          lineId,
          quantity,
        });
        if (result.data && result.data.cart) applyCart(result.data.cart);
        else setNotice('No se pudo actualizar la bolsa.');
      } catch {
        setNotice('No se pudo actualizar la bolsa.');
      } finally {
        setBusy(false);
      }
    },
    [applyCart, cart]
  );

  const removeLine = useCallback((lineId) => updateLine(lineId, 0), [updateLine]);

  const checkout = useCallback(async () => {
    if (!cart || !cart.id || !cart.totalQuantity) return;
    setBusy(true);
    setNotice('');
    try {
      const result = await shopifyRequest({ action: 'cartGet', cartId: cart.id });
      const fresh = result.data && result.data.cart;
      const url = fresh && fresh.checkoutUrl;
      if (!url || !isSafeCheckoutUrl(url)) {
        setNotice('El pago seguro no está disponible en este momento.');
        return;
      }
      window.location.assign(url);
    } catch {
      setNotice('El pago seguro no está disponible en este momento.');
    } finally {
      setBusy(false);
    }
  }, [cart]);

  const value = useMemo(
    () => ({
      cart,
      count: cart && cart.totalQuantity ? cart.totalQuantity : 0,
      open,
      setOpen,
      busy,
      notice,
      configured,
      addItem,
      updateLine,
      removeLine,
      checkout,
    }),
    [cart, open, busy, notice, configured, addItem, updateLine, removeLine, checkout]
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const value = useContext(CartContext);
  if (!value) throw new Error('useCart requires CartProvider');
  return value;
}
