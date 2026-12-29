import { Animated } from 'react-native';
import { fireEvent, render, screen, waitFor } from '@testing-library/react-native';

import App from '@/App';
import { useFavoritesStore } from '@/src/features/favorites/store/useFavoritesStore';
import { fetchProducts } from '@/src/features/products/api/productsApi';
import type { Product } from '@/src/types/product';

jest.mock('@/src/features/products/api/productsApi');

const request = jest.mocked(fetchProducts);
const bag: Product = {
  id: 7,
  title: 'Tote',
  price: 35,
  category: 'Bags',
  description: 'Soft canvas.',
  image: 'https://example.com/tote.jpg',
};

beforeEach(() => {
  jest.useFakeTimers();
  useFavoritesStore.setState({ favorites: {} });
});

afterEach(() => {
  jest.restoreAllMocks();
  request.mockReset();
  jest.useRealTimers();
});

it('uses the product ID to toggle one favorite without affecting others', () => {
  const { toggleFavorite } = useFavoritesStore.getState();
  const other = { ...bag, id: 8 };
  toggleFavorite(bag);
  toggleFavorite(other);
  expect(useFavoritesStore.getState().favorites).toEqual({ 7: bag, 8: other });
  toggleFavorite({ ...bag, price: 42 });
  expect(useFavoritesStore.getState().favorites).toEqual({ 8: other });
});

it('saves from the list, updates the badge and removes from Favorites', async () => {
  // Run the tab badge transition on the JS clock in Jest.
  const timing = Animated.timing;
  jest
    .spyOn(Animated, 'timing')
    .mockImplementation((value, config) => timing(value, { ...config, useNativeDriver: false }));
  request.mockResolvedValue([bag]);
  render(<App />);
  fireEvent.press(await screen.findByLabelText('Add to Favorites: Tote'));
  expect(
    screen.getByRole('button', { name: 'Remove from Favorites: Tote', selected: true }),
  ).toBeVisible();
  await waitFor(() => expect(screen.getByText('1')).toBeVisible());
  fireEvent.press(screen.getByText('Favorites'));
  expect(await screen.findByLabelText('Favorite products')).toBeVisible();
  fireEvent.press(screen.getByLabelText('Remove from Favorites: Tote'));
  expect(await screen.findByText('No favorites yet')).toBeVisible();
  await waitFor(() => expect(screen.queryByText('1')).toBeNull());
  fireEvent.press(screen.getByText('Products'));
  expect(await screen.findByLabelText('Add to Favorites: Tote')).toBeVisible();
  expect(request).toHaveBeenCalledTimes(1);
});

it('opens saved products from Favorites and toggles the detail button', async () => {
  request.mockResolvedValue([bag]);
  render(<App />);
  fireEvent.press(await screen.findByLabelText('Add to Favorites: Tote'));
  fireEvent.press(screen.getByText('Favorites'));
  await screen.findByLabelText('Favorite products');
  fireEvent.press(screen.getByText(bag.title));
  expect(await screen.findByText(bag.description)).toBeVisible();
  fireEvent.press(screen.getByText('Remove from Favorites'));
  expect(useFavoritesStore.getState().favorites).toEqual({});
  fireEvent.press(screen.getByText('Add to Favorites'));
  expect(useFavoritesStore.getState().favorites[7]).toEqual(bag);
});

it('uses current prices and keeps saved products accessible after a catalog removal', async () => {
  useFavoritesStore.getState().toggleFavorite(bag);
  request.mockResolvedValueOnce([{ ...bag, price: 40 }]).mockResolvedValueOnce([]);
  render(<App />);
  await screen.findByText('$40.00');
  fireEvent.press(screen.getByText('Favorites'));
  await screen.findByLabelText('Favorite products');
  expect(screen.getByText('$40.00')).toBeVisible();
  fireEvent.press(screen.getByText('Products'));
  fireEvent(await screen.findByLabelText('Product list'), 'refresh');
  await screen.findByText('No products available.');
  fireEvent.press(screen.getByText('Favorites'));
  fireEvent.press(await screen.findByText(bag.title));
  expect(await screen.findByText(bag.description)).toBeVisible();
});

it('returns to the catalog from empty Favorites and exposes the saved count', async () => {
  request.mockResolvedValue([bag]);
  render(<App />);
  await screen.findByText(bag.title);
  fireEvent.press(screen.getByText('Favorites'));
  fireEvent.press(await screen.findByRole('button', { name: 'Browse Products' }));
  fireEvent.press(await screen.findByLabelText('Add to Favorites: Tote'));
  expect(await screen.findByLabelText('Favorites, 1 saved')).toBeVisible();
});
