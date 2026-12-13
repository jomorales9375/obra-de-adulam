import { galleryIndexForImage, imageForSelection } from './shopifyApi';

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

test('finds the gallery position of a variant image', () => {
  const images = [
    { url: 'https://cdn.shopify.com/black.jpg?width=100' },
    { url: 'https://cdn.shopify.com/ivory.jpg' },
  ];
  expect(galleryIndexForImage(images, { url: 'https://cdn.shopify.com/ivory.jpg?width=1200' })).toBe(1);
});
