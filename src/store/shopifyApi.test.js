import { backImageFromSamples, galleryIndexForImage, imageForSelection, labeledViews, viewFromLabel } from './shopifyApi';

const product = {
  featuredImage: { url: 'https://cdn.shopify.com/black.jpg' },
  options: [
    { name: 'Color', values: ['Black', 'Ivory', 'White'] },
    { name: 'Size', values: ['S', 'M'] },
  ],
  variants: {
    nodes: [
      {
        selectedOptions: [
          { name: 'Color', value: 'Black' },
          { name: 'Size', value: 'S' },
        ],
        image: { url: 'https://cdn.shopify.com/black.jpg' },
      },
      {
        selectedOptions: [
          { name: 'Color', value: 'Ivory' },
          { name: 'Size', value: 'S' },
        ],
        image: { url: 'https://cdn.shopify.com/ivory.jpg' },
      },
      {
        selectedOptions: [
          { name: 'Color', value: 'Ivory' },
          { name: 'Size', value: 'M' },
        ],
        image: null,
      },
      {
        selectedOptions: [
          { name: 'Color', value: 'White' },
          { name: 'Size', value: 'S' },
        ],
        image: null,
      },
    ],
  },
};

test('uses the selected color image and keeps it when the size has no image of its own', () => {
  expect(imageForSelection(product, { Color: 'Ivory', Size: 'S' }).url).toBe('https://cdn.shopify.com/ivory.jpg');
  expect(imageForSelection(product, { Color: 'Ivory', Size: 'M' }).url).toBe('https://cdn.shopify.com/ivory.jpg');
  expect(imageForSelection(product, { Color: 'Black', Size: 'S' }).url).toBe('https://cdn.shopify.com/black.jpg');
});

test('does not fall back to another color when the selected color has no image', () => {
  expect(imageForSelection(product, { Color: 'White', Size: 'S' })).toBeNull();
});

test('reads front and back labels from image alt text', () => {
  expect(viewFromLabel({ altText: 'Ivory Frente' })).toBe('front');
  expect(viewFromLabel({ altText: 'Ivory Espalda' })).toBe('back');
  expect(viewFromLabel({ altText: '' })).toBeNull();
  const views = labeledViews(
    [
      { url: 'https://cdn.shopify.com/ivory-front.jpg', altText: 'Ivory Frente' },
      { url: 'https://cdn.shopify.com/ivory-back.jpg', altText: 'Ivory Espalda' },
      { url: 'https://cdn.shopify.com/black-back.jpg', altText: 'Black Espalda' },
    ],
    'Ivory'
  );
  expect(views.front.url).toBe('https://cdn.shopify.com/ivory-front.jpg');
  expect(views.back.url).toBe('https://cdn.shopify.com/ivory-back.jpg');
});

test('matches a back mockup to the selected color sample', () => {
  const images = [
    { url: 'https://cdn.shopify.com/black-front.jpg' },
    { url: 'https://cdn.shopify.com/black-back.jpg' },
    { url: 'https://cdn.shopify.com/ivory-back.jpg' },
  ];
  const samples = {
    'https://cdn.shopify.com/black-front.jpg': { cornerWhite: 1, variance: 300, shirt: [38, 38, 38] },
    'https://cdn.shopify.com/black-back.jpg': { cornerWhite: 1, variance: 1700, shirt: [43, 42, 42] },
    'https://cdn.shopify.com/ivory-back.jpg': { cornerWhite: 1, variance: 6000, shirt: [230, 221, 200] },
  };
  expect(backImageFromSamples(images, images[0], samples).url).toBe('https://cdn.shopify.com/black-back.jpg');
});

test('finds the gallery position of a variant image', () => {
  const images = [
    { url: 'https://cdn.shopify.com/black.jpg?width=100' },
    { url: 'https://cdn.shopify.com/ivory.jpg' },
  ];
  expect(galleryIndexForImage(images, { url: 'https://cdn.shopify.com/ivory.jpg?width=1200' })).toBe(1);
});
