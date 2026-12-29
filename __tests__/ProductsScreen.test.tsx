import { Dimensions } from 'react-native';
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
  jest.restoreAllMocks();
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

it('combines search and category filters locally and clears a no-match state', async () => {
  const shirt = { ...bag, id: 2, title: 'Canvas shirt', category: 'Clothing' };
  request.mockResolvedValue([bag, shirt, { ...shirt, id: 3, title: 'Coat' }]);
  render(<App />);
  const input = await screen.findByLabelText('Search products');
  fireEvent.changeText(input, '  CANVAS ');
  expect(screen.queryByText('Coat')).toBeNull();
  expect(screen.getByText(bag.title)).toBeVisible();
  const filter = screen.getByLabelText('Filter by category');
  fireEvent.press(filter);
  fireEvent.press(screen.getByRole('button', { name: 'Filter by Clothing' }));
  expect(screen.queryByText(bag.title)).toBeNull();
  expect(screen.getByText('Canvas shirt')).toBeVisible();
  fireEvent.press(filter);
  expect(screen.queryByRole('button', { name: 'Filter by Clothing' })).toBeNull();
  fireEvent.changeText(input, 'bag');
  expect(screen.getByText('No matching products')).toBeVisible();
  fireEvent.press(screen.getByText('Clear filters'));
  expect(screen.getByText(bag.title)).toBeVisible();
  expect(screen.getByText('Coat')).toBeVisible();
  expect(request).toHaveBeenCalledTimes(1);
});

it('retains the search when switching layouts and opens the matching product', async () => {
  jest
    .spyOn(Dimensions, 'get')
    .mockReturnValue({ width: 393, height: 852, scale: 3, fontScale: 1 });
  const cap = { ...bag, id: 8, title: 'Cap', rating: { rate: 4.5, count: 28 } };
  request.mockResolvedValue([bag, cap]);
  render(<App />);
  fireEvent.changeText(await screen.findByLabelText('Search products'), 'cap');
  fireEvent.press(screen.getByLabelText('Show list'));
  expect(screen.getByLabelText('Show masonry')).toBeVisible();
  expect(screen.queryByText(bag.title)).toBeNull();
  fireEvent.press(screen.getByText('Cap'));
  expect(await screen.findByLabelText('Rated 4.5 out of 5 from 28 reviews')).toBeVisible();
  expect(request).toHaveBeenCalledTimes(1);
});

it('sizes masonry photos independently and keeps each product tappable after layout changes', async () => {
  jest
    .spyOn(Dimensions, 'get')
    .mockReturnValue({ width: 393, height: 852, scale: 3, fontScale: 1 });
  const cap = {
    ...bag,
    id: 2,
    title: 'Wide cap',
    image: 'https://example.com/cap.jpg',
    description: 'Cotton cap.',
  };
  request.mockResolvedValue([bag, cap, { ...bag, id: 3, title: 'Tote' }]);
  render(<App />);
  fireEvent(await screen.findByLabelText(bag.title), 'load', {
    nativeEvent: { source: { width: 300, height: 400 } },
  });
  fireEvent(screen.getByLabelText(cap.title), 'load', {
    nativeEvent: { source: { width: 400, height: 300 } },
  });
  expect(screen.getByLabelText(bag.title)).toHaveStyle({ aspectRatio: 0.75 });
  expect(screen.getByLabelText(cap.title)).toHaveStyle({ aspectRatio: 4 / 3 });
  expect(screen.getByText('Tote')).toBeVisible();
  fireEvent.press(screen.getByText(cap.title));
  expect(await screen.findByText(cap.description)).toBeVisible();
});

it('matches titles when the keyboard types a curly apostrophe', async () => {
  request.mockResolvedValue([bag, { ...bag, id: 2, title: "Women's Jacket" }]);
  render(<App />);
  const input = await screen.findByLabelText('Search products');
  fireEvent.changeText(input, 'women’s');
  expect(screen.getByText("Women's Jacket")).toBeVisible();
  expect(screen.queryByText(bag.title)).toBeNull();
});
