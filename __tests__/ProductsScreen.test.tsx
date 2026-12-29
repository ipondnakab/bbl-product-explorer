import { fireEvent, render, screen } from '@testing-library/react-native';

import { fetchProducts } from '@/src/features/products/api/productsApi';
import { ProductsScreen } from '@/src/features/products/screens/ProductsScreen';
import { QueryProvider } from '@/src/providers/QueryProvider';

jest.mock('@/src/features/products/api/productsApi');

const request = jest.mocked(fetchProducts);
const bag = {
  id: 1,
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

it('shows loading, products and a fallback for broken images', async () => {
  request.mockResolvedValue([bag, { ...bag, id: 2, title: 'Cap', price: 10 }]);
  render(<ProductsScreen />, { wrapper: QueryProvider });
  expect(screen.getByLabelText('Loading products')).toBeOnTheScreen();
  expect(await screen.findByText(bag.title)).toBeOnTheScreen();
  expect(screen.getByText('$24.50')).toBeOnTheScreen();
  expect(screen.getByText('Cap')).toBeOnTheScreen();
  fireEvent(screen.getByLabelText(bag.title), 'error');
  expect(screen.getByText('No image')).toBeOnTheScreen();
});

it('retries after a failed request and shows an empty catalog', async () => {
  request.mockRejectedValueOnce(new Error('Offline')).mockResolvedValueOnce([]);
  render(<ProductsScreen />, { wrapper: QueryProvider });
  expect(await screen.findByText('Couldn’t load products.')).toBeOnTheScreen();
  fireEvent.press(screen.getByRole('button', { name: 'Retry' }));
  expect(await screen.findByText('No products available.')).toBeOnTheScreen();
  expect(request).toHaveBeenCalledTimes(2);
});

it('preserves products on refresh failure and updates them after recovery', async () => {
  request
    .mockResolvedValueOnce([bag])
    .mockRejectedValueOnce(new Error('Offline'))
    .mockResolvedValueOnce([{ ...bag, price: 18 }]);
  render(<ProductsScreen />, { wrapper: QueryProvider });
  expect(await screen.findByText('$24.50')).toBeOnTheScreen();
  fireEvent(screen.getByLabelText('Product list'), 'refresh');
  expect(await screen.findByText(/Couldn’t refresh/)).toBeOnTheScreen();
  expect(screen.getByText('$24.50')).toBeOnTheScreen();
  fireEvent(screen.getByLabelText('Product list'), 'refresh');
  expect(await screen.findByText('$18.00')).toBeOnTheScreen();
  expect(screen.queryByText(/Couldn’t refresh/)).toBeNull();
});
