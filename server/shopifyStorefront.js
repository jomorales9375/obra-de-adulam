/**
 * Shopify Storefront API + Cart API proxy.
 * Credentials stay on the server. Admin API tokens are never read or forwarded.
 */

const DEFAULT_API_VERSION = '2026-10';
const MAX_PAGES = 4;
const PAGE_SIZE = 50;

const CARD_FIELDS = `
  id
  handle
  title
  availableForSale
  featuredImage { url altText width height }
  priceRange {
    minVariantPrice { amount currencyCode }
    maxVariantPrice { amount currencyCode }
  }
  options { name values }
  variants(first: 100) {
    nodes {
      id
      title
      availableForSale
      selectedOptions { name value }
      price { amount currencyCode }
      compareAtPrice { amount currencyCode }
      image { url altText width height }
    }
  }
`;

const CART_FIELDS = `
  id
  checkoutUrl
  totalQuantity
  cost {
    subtotalAmount { amount currencyCode }
    totalAmount { amount currencyCode }
  }
  lines(first: 100) {
    nodes {
      id
      quantity
      cost { totalAmount { amount currencyCode } }
      merchandise {
        ... on ProductVariant {
          id
          title
          availableForSale
          selectedOptions { name value }
          price { amount currencyCode }
          image { url altText width height }
          product { handle title }
        }
      }
    }
  }
`;

function normalizeDomain(raw) {
  if (!raw || typeof raw !== 'string') return '';
  let value = raw.trim().toLowerCase();
  value = value.replace(/^https?:\/\//, '').replace(/\/.*$/, '');
  if (!/^[a-z0-9][a-z0-9-]*\.myshopify\.com$/.test(value)) return '';
  return value;
}

function apiVersion() {
  const raw = String(process.env.SHOPIFY_STOREFRONT_API_VERSION || DEFAULT_API_VERSION).trim();
  return /^\d{4}-\d{2}$/.test(raw) ? raw : DEFAULT_API_VERSION;
}

function credentials() {
  const domain = normalizeDomain(process.env.SHOPIFY_STORE_DOMAIN || '');
  const privateToken = String(process.env.SHOPIFY_STOREFRONT_PRIVATE_TOKEN || '').trim();
  const publicToken = String(process.env.SHOPIFY_STOREFRONT_ACCESS_TOKEN || '').trim();
  return {
    domain,
    privateToken,
    publicToken,
    configured: Boolean(domain && (privateToken || publicToken)),
  };
}

function isConfigured() {
  return credentials().configured;
}

async function shopifyFetch(query, variables, buyerIp) {
  const creds = credentials();
  if (!creds.configured) {
    const error = new Error('unconfigured');
    error.code = 'unconfigured';
    throw error;
  }

  const headers = {
    'Content-Type': 'application/json',
    Accept: 'application/json',
  };

  if (creds.privateToken) {
    headers['Shopify-Storefront-Private-Token'] = creds.privateToken;
    if (buyerIp) headers['Shopify-Storefront-Buyer-IP'] = buyerIp;
  } else {
    headers['X-Shopify-Storefront-Access-Token'] = creds.publicToken;
  }

  const response = await fetch(
    `https://${creds.domain}/api/${apiVersion()}/graphql.json`,
    {
      method: 'POST',
      headers,
      body: JSON.stringify({ query, variables }),
    }
  );

  const payload = await response.json().catch(() => null);
  if (!response.ok || !payload) {
    const error = new Error('shopify_unavailable');
    error.code = 'shopify_unavailable';
    error.status = response.status;
    throw error;
  }
  if (payload.errors && payload.errors.length) {
    const error = new Error('shopify_query');
    error.code = 'shopify_query';
    error.details = payload.errors.map((item) => item.message).slice(0, 4);
    throw error;
  }
  return payload.data;
}

async function paginate(query, path, variables, buyerIp) {
  const nodes = [];
  let cursor = null;
  for (let page = 0; page < MAX_PAGES; page += 1) {
    const data = await shopifyFetch(query, { ...variables, first: PAGE_SIZE, after: cursor }, buyerIp);
    const connection = path(data);
    if (!connection) break;
    nodes.push(...(connection.nodes || []));
    if (!connection.pageInfo || !connection.pageInfo.hasNextPage) break;
    cursor = connection.pageInfo.endCursor;
  }
  return nodes;
}

function publicError(error) {
  if (error && error.code === 'unconfigured') {
    return { status: 200, body: { configured: false, available: false, reason: 'unconfigured' } };
  }
  return {
    status: 502,
    body: {
      configured: true,
      available: false,
      reason: 'unavailable',
    },
  };
}

async function loadCatalog(buyerIp) {
  const products = await paginate(
    `query CatalogProducts($first: Int!, $after: String) {
      products(first: $first, after: $after, sortKey: TITLE) {
        pageInfo { hasNextPage endCursor }
        nodes { ${CARD_FIELDS} }
      }
    }`,
    (data) => data.products,
    {},
    buyerIp
  );

  const collections = await paginate(
    `query CatalogCollections($first: Int!, $after: String) {
      collections(first: $first, after: $after, sortKey: TITLE) {
        pageInfo { hasNextPage endCursor }
        nodes {
          id
          handle
          title
          products(first: 100) { nodes { id } }
        }
      }
    }`,
    (data) => data.collections,
    {},
    buyerIp
  );

  const publishedIds = new Set(products.map((product) => product.id));
  const visibleCollections = collections
    .map((collection) => ({
      id: collection.id,
      handle: collection.handle,
      title: collection.title,
      productIds: (collection.products?.nodes || [])
        .map((node) => node.id)
        .filter((id) => publishedIds.has(id)),
    }))
    .filter((collection) => collection.productIds.length > 0);

  return {
    configured: true,
    available: true,
    products,
    collections: visibleCollections,
  };
}

async function loadProduct(handle, buyerIp) {
  if (!handle || typeof handle !== 'string' || handle.length > 180 || !/^[a-zA-Z0-9][a-zA-Z0-9-_]*$/.test(handle)) {
    return { status: 400, body: { error: 'invalid_handle' } };
  }

  const data = await shopifyFetch(
    `query ProductByHandle($handle: String!) {
      product(handle: $handle) {
        ${CARD_FIELDS}
        description
        descriptionHtml
        vendor
        productType
        images(first: 20) { nodes { url altText width height } }
        collections(first: 12) { nodes { id handle title } }
      }
    }`,
    { handle },
    buyerIp
  );

  if (!data.product) {
    return { status: 404, body: { configured: true, available: true, product: null } };
  }

  let related = [];
  try {
    const rec = await shopifyFetch(
      `query Related($id: ID!) {
        productRecommendations(productId: $id) {
          ${CARD_FIELDS}
        }
      }`,
      { id: data.product.id },
      buyerIp
    );
    related = (rec.productRecommendations || []).filter((item) => item && item.id !== data.product.id).slice(0, 4);
  } catch {
    related = [];
  }

  if (!related.length) {
    const collectionIds = new Set(
      (data.product.collections?.nodes || []).map((collection) => collection.id)
    );
    if (collectionIds.size) {
      const catalog = await loadCatalog(buyerIp);
      const siblingIds = new Set();
      catalog.collections.forEach((collection) => {
        if (collectionIds.has(collection.id)) {
          collection.productIds.forEach((id) => siblingIds.add(id));
        }
      });
      related = catalog.products
        .filter((item) => item.id !== data.product.id && siblingIds.has(item.id))
        .slice(0, 4);
    }
  }

  return {
    status: 200,
    body: {
      configured: true,
      available: true,
      product: data.product,
      related,
    },
  };
}

function assertCartId(id) {
  return typeof id === 'string' && id.startsWith('gid://shopify/Cart/') && id.length < 400;
}

function assertVariantId(id) {
  return typeof id === 'string' && id.startsWith('gid://shopify/ProductVariant/') && id.length < 200;
}

function assertLineId(id) {
  return typeof id === 'string' && id.startsWith('gid://shopify/CartLine/') && id.length < 300;
}

function quantityOf(value) {
  const quantity = Number(value);
  if (!Number.isInteger(quantity) || quantity < 1 || quantity > 99) return null;
  return quantity;
}

async function readCart(id, buyerIp) {
  if (!assertCartId(id)) return { cart: null };
  const data = await shopifyFetch(
    `query ReadCart($id: ID!) { cart(id: $id) { ${CART_FIELDS} } }`,
    { id },
    buyerIp
  );
  return { cart: data.cart || null };
}

function cartMutationResult(payload, key) {
  const result = payload && payload[key];
  const errors = (result && result.userErrors) || [];
  return {
    cart: result && result.cart ? result.cart : null,
    userErrors: errors.map((item) => item.message).filter(Boolean).slice(0, 4),
  };
}

async function handleAction(input, buyerIp) {
  const action = input && input.action;

  if (action === 'status') {
    return {
      status: 200,
      body: { configured: isConfigured(), available: isConfigured() },
    };
  }

  if (!isConfigured()) {
    return publicError({ code: 'unconfigured' });
  }

  try {
    if (action === 'catalog') {
      return { status: 200, body: await loadCatalog(buyerIp) };
    }

    if (action === 'product') {
      return loadProduct(input.handle, buyerIp);
    }

    if (action === 'cartGet') {
      const result = await readCart(input.cartId, buyerIp);
      return { status: 200, body: { configured: true, ...result } };
    }

    if (action === 'cartCreate') {
      const lines = Array.isArray(input.lines) ? input.lines.slice(0, 20) : [];
      const prepared = [];
      for (const line of lines) {
        const quantity = quantityOf(line && line.quantity);
        if (!assertVariantId(line && line.merchandiseId) || !quantity) {
          return { status: 400, body: { error: 'invalid_line' } };
        }
        prepared.push({ merchandiseId: line.merchandiseId, quantity });
      }
      const data = await shopifyFetch(
        `mutation CreateCart($input: CartInput!) {
          cartCreate(input: $input) {
            cart { ${CART_FIELDS} }
            userErrors { message }
          }
        }`,
        { input: prepared.length ? { lines: prepared } : {} },
        buyerIp
      );
      return { status: 200, body: { configured: true, ...cartMutationResult(data, 'cartCreate') } };
    }

    if (action === 'cartLinesAdd') {
      if (!assertCartId(input.cartId)) return { status: 400, body: { error: 'invalid_cart' } };
      const quantity = quantityOf(input.quantity || 1);
      if (!assertVariantId(input.merchandiseId) || !quantity) {
        return { status: 400, body: { error: 'invalid_line' } };
      }
      const data = await shopifyFetch(
        `mutation AddLines($cartId: ID!, $lines: [CartLineInput!]!) {
          cartLinesAdd(cartId: $cartId, lines: $lines) {
            cart { ${CART_FIELDS} }
            userErrors { message }
          }
        }`,
        {
          cartId: input.cartId,
          lines: [{ merchandiseId: input.merchandiseId, quantity }],
        },
        buyerIp
      );
      return { status: 200, body: { configured: true, ...cartMutationResult(data, 'cartLinesAdd') } };
    }

    if (action === 'cartLinesUpdate') {
      if (!assertCartId(input.cartId) || !assertLineId(input.lineId)) {
        return { status: 400, body: { error: 'invalid_cart' } };
      }
      const quantity = Number(input.quantity);
      if (!Number.isInteger(quantity) || quantity < 0 || quantity > 99) {
        return { status: 400, body: { error: 'invalid_quantity' } };
      }
      const data = await shopifyFetch(
        `mutation UpdateLines($cartId: ID!, $lines: [CartLineUpdateInput!]!) {
          cartLinesUpdate(cartId: $cartId, lines: $lines) {
            cart { ${CART_FIELDS} }
            userErrors { message }
          }
        }`,
        {
          cartId: input.cartId,
          lines: [{ id: input.lineId, quantity }],
        },
        buyerIp
      );
      return { status: 200, body: { configured: true, ...cartMutationResult(data, 'cartLinesUpdate') } };
    }

    if (action === 'cartLinesRemove') {
      if (!assertCartId(input.cartId) || !assertLineId(input.lineId)) {
        return { status: 400, body: { error: 'invalid_cart' } };
      }
      const data = await shopifyFetch(
        `mutation RemoveLines($cartId: ID!, $lineIds: [ID!]!) {
          cartLinesRemove(cartId: $cartId, lineIds: $lineIds) {
            cart { ${CART_FIELDS} }
            userErrors { message }
          }
        }`,
        { cartId: input.cartId, lineIds: [input.lineId] },
        buyerIp
      );
      return { status: 200, body: { configured: true, ...cartMutationResult(data, 'cartLinesRemove') } };
    }

    return { status: 400, body: { error: 'unknown_action' } };
  } catch (error) {
    return publicError(error);
  }
}

module.exports = {
  handleAction,
  isConfigured,
  normalizeDomain,
  DEFAULT_API_VERSION,
};
