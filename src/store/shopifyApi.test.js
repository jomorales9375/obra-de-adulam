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
    'https://cdn.shopify.com/black-front.jpg': { cornerWhite: 1, variance: 300, garment: [32, 32, 32], shirt: [38, 38, 38] },
    'https://cdn.shopify.com/black-back.jpg': { cornerWhite: 1, variance: 1700, garment: [32, 32, 32], shirt: [43, 42, 42] },
    'https://cdn.shopify.com/ivory-back.jpg': { cornerWhite: 1, variance: 6000, garment: [238, 229, 207], shirt: [230, 221, 200] },
  };
  expect(backImageFromSamples(images, images[0], samples).url).toBe('https://cdn.shopify.com/black-back.jpg');
});

test('matches a lifestyle front to the back of the same garment color', () => {
  const images = [
    { url: 'https://cdn.shopify.com/black-lifestyle.jpg' },
    { url: 'https://cdn.shopify.com/black-back.jpg' },
    { url: 'https://cdn.shopify.com/white-back.jpg' },
    { url: 'https://cdn.shopify.com/ivory-back.jpg' },
  ];
  const samples = {
    'https://cdn.shopify.com/black-lifestyle.jpg': {
      cornerWhite: 0,
      variance: 4800,
      garment: [115, 103, 89],
      side: [36, 35, 34],
      sideCount: 320,
      shirt: [143, 126, 107],
    },
    'https://cdn.shopify.com/black-back.jpg': { cornerWhite: 1, variance: 1877, garment: [32, 32, 32], shirt: [42, 41, 41] },
    'https://cdn.shopify.com/white-back.jpg': { cornerWhite: 1, variance: 6590, garment: [233, 233, 233], shirt: [211, 207, 208] },
    'https://cdn.shopify.com/ivory-back.jpg': { cornerWhite: 1, variance: 5740, garment: [238, 229, 207], shirt: [230, 221, 200] },
  };
  expect(backImageFromSamples(images, images[0], samples).url).toBe('https://cdn.shopify.com/black-back.jpg');
});

test('keeps ivory and white back mockups separate', () => {
  const images = [
    { url: 'https://cdn.shopify.com/ivory-front.jpg' },
    { url: 'https://cdn.shopify.com/white-back.jpg' },
    { url: 'https://cdn.shopify.com/ivory-back.jpg' },
  ];
  const samples = {
    'https://cdn.shopify.com/ivory-front.jpg': { cornerWhite: 1, variance: 68, garment: [238, 229, 207], shirt: [239, 229, 208] },
    'https://cdn.shopify.com/white-back.jpg': { cornerWhite: 1, variance: 6590, garment: [233, 233, 233], shirt: [211, 207, 208] },
    'https://cdn.shopify.com/ivory-back.jpg': { cornerWhite: 1, variance: 5740, garment: [238, 229, 207], shirt: [230, 221, 200] },
  };
  expect(backImageFromSamples(images, images[0], samples).url).toBe('https://cdn.shopify.com/ivory-back.jpg');
});

test('does not match a back from another color when the matching back is missing', () => {
  const images = [
    { url: 'https://cdn.shopify.com/ivory-front.jpg' },
    { url: 'https://cdn.shopify.com/white-back.jpg' },
  ];
  const samples = {
    'https://cdn.shopify.com/ivory-front.jpg': { cornerWhite: 1, variance: 68, garment: [238, 229, 207], shirt: [239, 229, 208] },
    'https://cdn.shopify.com/white-back.jpg': { cornerWhite: 1, variance: 6590, garment: [233, 233, 233], shirt: [211, 207, 208] },
  };
  expect(backImageFromSamples(images, images[0], samples)).toBeNull();
});

test('finds the gallery position of a variant image', () => {
  const images = [
    { url: 'https://cdn.shopify.com/black.jpg?width=100' },
    { url: 'https://cdn.shopify.com/ivory.jpg' },
  ];
  expect(galleryIndexForImage(images, { url: 'https://cdn.shopify.com/ivory.jpg?width=1200' })).toBe(1);
});
