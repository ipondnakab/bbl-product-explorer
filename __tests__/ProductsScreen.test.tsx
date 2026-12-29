import { fireEvent, render, screen } from '@testing-library/react-native';

import { fetchProducts } from '@/src/features/products/api/productsApi';
import App from '@/App';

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
  render(<App />);
  expect(screen.getByRole('progressbar', { name: 'Loading products', busy: true })).toBeVisible();
  expect(await screen.findByText(bag.title)).toBeOnTheScreen();
  expect(screen.queryByLabelText('Loading products')).toBeNull();
  expect(screen.getByText('$24.50')).toBeOnTheScreen();
  expect(screen.getByText('Cap')).toBeOnTheScreen();
  fireEvent(screen.getByLabelText(bag.title), 'error');
  expect(screen.getByText('No image')).toBeOnTheScreen();
});

it('retries after a failed request and shows an empty catalog', async () => {
  request.mockRejectedValueOnce(new Error('Offline')).mockResolvedValueOnce([]);
  render(<App />);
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
  render(<App />);
  expect(await screen.findByText('$24.50')).toBeOnTheScreen();
  fireEvent(screen.getByLabelText('Product list'), 'refresh');
  expect(screen.queryByLabelText('Loading products')).toBeNull();
  expect(screen.getByText('$24.50')).toBeVisible();
  expect(await screen.findByText(/Couldn’t refresh/)).toBeOnTheScreen();
  expect(screen.getByText('$24.50')).toBeOnTheScreen();
  fireEvent(screen.getByLabelText('Product list'), 'refresh');
  expect(await screen.findByText('$18.00')).toBeOnTheScreen();
  expect(screen.queryByText(/Couldn’t refresh/)).toBeNull();
});

it('opens the selected product from the cached list without a second request', async () => {
  const cap = {
    ...bag,
    id: 42,
    title: 'Cap',
    price: 10,
    description: 'An adjustable cap.',
    image: 'https://example.com/cap.jpg',
  };
  request.mockResolvedValue([bag, cap]);
  render(<App />);
  fireEvent.press(await screen.findByText(cap.title));
  expect(await screen.findByText(cap.description)).toBeVisible();
  expect(screen.getByRole('header', { name: cap.title })).toBeVisible();
  expect(screen.getByText('$10.00')).toBeVisible();
  expect(screen.getByText(cap.category)).toBeVisible();
  expect(screen.getByLabelText(cap.title)).toHaveProp('source', { uri: cap.image });
  expect(request).toHaveBeenCalledTimes(1);
});

it('supports pull-to-refresh on empty and populated lists without a Refresh button', async () => {
  request.mockResolvedValueOnce([]).mockResolvedValueOnce([bag]).mockResolvedValueOnce([]);
  render(<App />);
  expect(await screen.findByText('Pull down to refresh.')).toBeVisible();
  expect(screen.queryByRole('button', { name: /refresh/i })).toBeNull();
  fireEvent(screen.getByLabelText('Product list'), 'refresh');
  expect(await screen.findByText(bag.title)).toBeVisible();
  expect(screen.queryByRole('button', { name: /refresh/i })).toBeNull();
  fireEvent(screen.getByLabelText('Product list'), 'refresh');
  expect(await screen.findByText('No products available.')).toBeVisible();
  expect(request).toHaveBeenCalledTimes(3);
});
