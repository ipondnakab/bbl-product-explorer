import { fireEvent, render, screen } from '@testing-library/react-native';

import { fetchProducts } from '@/src/features/products/api/productsApi';
import { ProductDetailScreen } from '@/src/features/products/screens/ProductDetailScreen';
import { QueryProvider } from '@/src/providers/QueryProvider';

jest.mock('@/src/features/products/api/productsApi');

const request = jest.mocked(fetchProducts);
const route = { key: 'detail', name: 'ProductDetail', params: { productId: 42 } } as const;
const product = {
  id: 42,
  title: 'Canvas bag',
  price: 24.5,
  category: 'Accessories',
  description: 'A lightweight tote.',
  image: 'https://example.com/bag.jpg',
};

beforeEach(() => {
  jest.useFakeTimers();
});

afterEach(() => {
  request.mockReset();
  jest.useRealTimers();
});

it('shows an unavailable message when only other products exist', async () => {
  request.mockResolvedValue([{ ...product, id: 1 }]);
  render(<ProductDetailScreen route={route} />, { wrapper: QueryProvider });
  expect(screen.getByRole('progressbar', { name: 'Loading product', busy: true })).toBeVisible();
  expect(await screen.findByText('Product unavailable')).toBeVisible();
  expect(screen.queryByLabelText('Loading product')).toBeNull();
  expect(screen.queryByText(product.title)).toBeNull();
});

it('recovers from a failed initial request when the user retries', async () => {
  request.mockRejectedValueOnce(new Error('Offline')).mockResolvedValueOnce([product]);
  render(<ProductDetailScreen route={route} />, { wrapper: QueryProvider });
  expect(await screen.findByText('Couldn’t load this product.')).toBeVisible();
  fireEvent.press(screen.getByRole('button', { name: 'Retry' }));
  expect(await screen.findByText(product.description)).toBeVisible();
  expect(request).toHaveBeenCalledTimes(2);
});
