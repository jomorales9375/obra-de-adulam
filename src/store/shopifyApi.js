const ENDPOINT = '/api/shopify';

export async function shopifyRequest(payload) {
  const response = await fetch(ENDPOINT, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
    body: JSON.stringify(payload),
  });
  const data = await response.json().catch(() => null);
  if (!data) {
    const error = new Error('unavailable');
    error.reason = 'unavailable';
    throw error;
  }
  return { ok: response.ok, status: response.status, data };
}

export function formatMoney(amount, currencyCode) {
  const value = Number(amount);
  if (!Number.isFinite(value) || !currencyCode) return '';
  try {
    return new Intl.NumberFormat('es', {
      style: 'currency',
      currency: currencyCode,
    }).format(value);
  } catch {
    return `${value.toFixed(2)} ${currencyCode}`;
  }
}

export function shopifyImage(url, width) {
  if (!url) return '';
  try {
    const parsed = new URL(url);
    if (!/(^|\.)shopify\.com$|(^|\.)shopifycdn\.com$|(^|\.)shopifycdn\.net$/i.test(parsed.hostname) && !parsed.hostname.includes('shopify')) {
      return url;
    }
    parsed.searchParams.set('width', String(width));
    return parsed.toString();
  } catch {
    return url;
  }
}

export function sanitizeDescription(html) {
  if (!html) return '';
  return String(html)
    .replace(/<script[\s\S]*?>[\s\S]*?<\/script>/gi, '')
    .replace(/<style[\s\S]*?>[\s\S]*?<\/style>/gi, '')
    .replace(/\son\w+\s*=\s*("[^"]*"|'[^']*'|[^\s>]+)/gi, '')
    .replace(/javascript:/gi, '')
    .replace(/<\/?(iframe|object|embed|link|meta|form|input|button)[^>]*>/gi, '');
}

export function optionKind(name) {
  const value = String(name || '').toLowerCase();
  if (/(talla|size|tamaño|tamano)/.test(value)) return 'size';
  if (/(color|colour)/.test(value)) return 'color';
  return 'other';
}

export function findVariant(product, selected) {
  const variants = product?.variants?.nodes || [];
  return (
    variants.find((variant) =>
      (variant.selectedOptions || []).every((option) => selected[option.name] === option.value)
    ) || null
  );
}

export function initialSelection(product) {
  const variants = product?.variants?.nodes || [];
  const preferred = variants.find((variant) => variant.availableForSale) || variants[0];
  const selected = {};
  (preferred?.selectedOptions || []).forEach((option) => {
    selected[option.name] = option.value;
  });
  return selected;
}

export function isSafeCheckoutUrl(url) {
  try {
    const parsed = new URL(url);
    return parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

export function imageKey(url) {
  if (!url) return '';
  try {
    const parsed = new URL(url);
    return `${parsed.origin}${parsed.pathname}`;
  } catch {
    return String(url).split('?')[0];
  }
}

export function imageForSelection(product, selected) {
  const variant = findVariant(product, selected);
  if (variant?.image?.url) return variant.image;

  const colorOption = (product?.options || []).find((option) => optionKind(option.name) === 'color');
  if (colorOption) {
    const colorValue = selected?.[colorOption.name];
    const sibling = (product?.variants?.nodes || []).find(
      (item) =>
        item.image?.url &&
        (item.selectedOptions || []).some(
          (option) => option.name === colorOption.name && option.value === colorValue
        )
    );
    return sibling?.image?.url ? sibling.image : null;
  }

  return variant?.image?.url ? variant.image : product?.featuredImage || null;
}

export function galleryIndexForImage(images, image) {
  if (!image?.url || !Array.isArray(images)) return -1;
  const key = imageKey(image.url);
  return images.findIndex((item) => imageKey(item?.url) === key);
}

export function variantLabel(variant) {
  const options = variant?.selectedOptions || [];
  if (!options.length) return variant?.title || '';
  if (options.length === 1 && options[0].value === 'Default Title') return '';
  return options.map((option) => `${option.name}: ${option.value}`).join(' · ');
}
