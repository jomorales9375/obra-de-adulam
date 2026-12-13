const { normalizeDomain, handleAction } = require('./shopifyStorefront');

describe('shopify storefront proxy', () => {
  test('accepts only myshopify domains', () => {
    expect(normalizeDomain('https://Obra.myshopify.com/admin')).toBe('obra.myshopify.com');
    expect(normalizeDomain('https://example.com')).toBe('');
  });

  test('reports an honest unconfigured catalog', async () => {
    const result = await handleAction({ action: 'catalog' });
    expect(result.body.configured).toBe(false);
    expect(result.body.products).toBeUndefined();
  });
});
