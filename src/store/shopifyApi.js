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

export function viewFromLabel(image) {
  const text = `${image?.altText || ''}`.toLowerCase();
  if (!text) return null;
  if (/(espalda|trasera|posterior|\bback\b|\brear\b)/.test(text)) return 'back';
  if (/(frente|frontal|delantera|\bfront\b)/.test(text)) return 'front';
  return null;
}

function labelMentionsColor(image, color) {
  if (!color) return true;
  const text = `${image?.altText || ''}`.toLowerCase();
  return text.includes(String(color).toLowerCase());
}

export function labeledViews(images, color) {
  const list = Array.isArray(images) ? images : [];
  const labeled = list.filter((image) => viewFromLabel(image));
  if (!labeled.length) return null;
  const forColor = labeled.filter((image) => labelMentionsColor(image, color));
  const pool = forColor.length ? forColor : labeled;
  const front = pool.find((image) => viewFromLabel(image) === 'front') || null;
  const back = pool.find((image) => viewFromLabel(image) === 'back') || null;
  return { front, back };
}

function colorDistance(a, b) {
  if (!a || !b) return Number.POSITIVE_INFINITY;
  return Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
}

function referenceColor(sample) {
  if (!sample) return null;
  if (sample.cornerWhite < 0.75 && sample.side && sample.sideCount >= 12) return sample.side;
  return sample.garment || sample.shirt || null;
}

function candidateColor(sample) {
  if (!sample) return null;
  return sample.garment || sample.shirt || null;
}

export function backImageFromSamples(images, frontImage, samples) {
  if (!frontImage?.url || !samples) return null;
  const frontSample = samples[imageKey(frontImage.url)];
  const frontColor = referenceColor(frontSample);
  if (!frontColor) return null;
  const frontKey = imageKey(frontImage.url);
  const candidates = (images || []).filter((image) => {
    const sample = samples[imageKey(image.url)];
    if (!sample || imageKey(image.url) === frontKey) return false;
    return sample.cornerWhite >= 0.75 && sample.variance >= 1200;
  });
  let best = null;
  let bestDistance = 22;
  candidates.forEach((image) => {
    const sample = samples[imageKey(image.url)];
    const distance = colorDistance(frontColor, candidateColor(sample));
    if (distance < bestDistance) {
      best = image;
      bestDistance = distance;
    }
  });
  return best;
}

export function readImageSample(url) {
  return new Promise((resolve) => {
    if (!url || typeof document === 'undefined') {
      resolve(null);
      return;
    }
    const image = new Image();
    image.crossOrigin = 'anonymous';
    image.onload = () => {
      try {
        const canvas = document.createElement('canvas');
        canvas.width = 80;
        canvas.height = 80;
        const context = canvas.getContext('2d', { willReadFrequently: true });
        context.drawImage(image, 0, 0, 80, 80);
        const pixels = context.getImageData(0, 0, 80, 80).data;
        const at = (x, y) => {
          const index = (y * 80 + x) * 4;
          return [pixels[index], pixels[index + 1], pixels[index + 2]];
        };
        const isWhite = (pixel) => pixel[0] > 235 && pixel[1] > 235 && pixel[2] > 235;
        const corners = [
          [2, 2], [77, 2], [2, 77], [77, 77], [10, 10], [70, 10], [10, 70], [70, 70],
        ];
        const cornerWhite = corners.filter(([x, y]) => isWhite(at(x, y))).length / corners.length;
        const shirt = [];
        const center = [];
        for (let y = 0; y < 80; y += 1) {
          for (let x = 0; x < 80; x += 1) {
            const pixel = at(x, y);
            if (!isWhite(pixel)) shirt.push(pixel);
            if (x >= 24 && x < 56 && y >= 22 && y < 62) center.push(pixel);
          }
        }
        const average = (list) => {
          if (!list.length) return [0, 0, 0];
          return [0, 1, 2].map((channel) => list.reduce((sum, pixel) => sum + pixel[channel], 0) / list.length);
        };
        const region = (x0, y0, x1, y1) => {
          const list = [];
          for (let y = y0; y < y1; y += 1) {
            for (let x = x0; x < x1; x += 1) {
              const pixel = at(x, y);
              if (!isWhite(pixel)) list.push(pixel);
            }
          }
          return list;
        };
        const garmentPixels = region(28, 52, 52, 72);
        const sidePixels = region(18, 30, 28, 62);
        const centerAverage = average(center);
        const variance =
          center.reduce(
            (sum, pixel) =>
              sum +
              (pixel[0] - centerAverage[0]) ** 2 +
              (pixel[1] - centerAverage[1]) ** 2 +
              (pixel[2] - centerAverage[2]) ** 2,
            0
          ) / Math.max(1, center.length);
        resolve({
          cornerWhite,
          variance,
          shirt: average(shirt),
          garment: average(garmentPixels),
          side: average(sidePixels),
          sideCount: sidePixels.length,
        });
      } catch {
        resolve(null);
      }
    };
    image.onerror = () => resolve(null);
    image.src = shopifyImage(url, 160);
  });
}

export function variantLabel(variant) {
  const options = variant?.selectedOptions || [];
  if (!options.length) return variant?.title || '';
  if (options.length === 1 && options[0].value === 'Default Title') return '';
  return options.map((option) => `${option.name}: ${option.value}`).join(' · ');
}
