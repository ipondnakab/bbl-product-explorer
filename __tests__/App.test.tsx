import AsyncStorage from '@react-native-async-storage/async-storage';
import { fireEvent, render, screen } from '@testing-library/react-native';

import App from '@/App';
import { useFavoritesStore } from '@/src/features/favorites/store/useFavoritesStore';
import type { Product } from '@/src/types/product';

const product: Product = {
  id: 12,
  title: 'Travel mug',
  price: 18.5,
  category: 'Kitchen',
  description: 'An insulated mug.',
  image: 'https://example.com/mug.jpg',
};

beforeEach(async () => {
  jest.useFakeTimers();
  jest.spyOn(globalThis, 'fetch').mockRejectedValue(new TypeError('Offline'));
  await AsyncStorage.clear();
  await useFavoritesStore.persist.rehydrate();
});

afterEach(() => {
  jest.restoreAllMocks();
  jest.useRealTimers();
});

it('recovers from an HTTP error and opens the returned item without refetching', async () => {
  const request = jest
    .mocked(globalThis.fetch)
    .mockResolvedValueOnce(new Response('Unavailable', { status: 503 }))
    .mockResolvedValueOnce(new Response(JSON.stringify([product])));

  render(<App />);
  expect(await screen.findByText('Couldn’t load products.')).toBeVisible();
  fireEvent.press(screen.getByRole('button', { name: 'Retry' }));
  expect(await screen.findByText('$18.50')).toBeVisible();
  fireEvent.press(screen.getByText(product.title));
  expect(await screen.findByText(product.description)).toBeVisible();
  expect(request).toHaveBeenCalledTimes(2);
});

it('keeps the last valid catalog on a malformed refresh and accepts a later empty list', async () => {
  jest
    .mocked(globalThis.fetch)
    .mockResolvedValueOnce(new Response(JSON.stringify([product])))
    .mockResolvedValueOnce(new Response(JSON.stringify([{ ...product, price: null }])))
    .mockResolvedValueOnce(new Response('[]'));

  render(<App />);
  fireEvent(await screen.findByLabelText('Product list'), 'refresh');
  expect(await screen.findByText(/Couldn’t refresh/)).toBeVisible();
  expect(screen.getByText(product.title)).toBeVisible();

  fireEvent(screen.getByLabelText('Product list'), 'refresh');
  expect(await screen.findByText('No products available.')).toBeVisible();
  expect(screen.queryByText(product.title)).toBeNull();
  expect(screen.queryByText(/Couldn’t refresh/)).toBeNull();
});

it('shows a replacement image after the original URL fails', async () => {
  const updated = { ...product, image: 'https://example.com/new-mug.jpg' };
  jest
    .mocked(globalThis.fetch)
    .mockResolvedValueOnce(new Response(JSON.stringify([product])))
    .mockResolvedValueOnce(new Response(JSON.stringify([updated])));

  render(<App />);
  fireEvent(await screen.findByLabelText(product.title), 'error');
  expect(screen.getByText('No image')).toBeVisible();
  fireEvent(screen.getByLabelText('Product list'), 'refresh');
  expect(await screen.findByLabelText(product.title)).toHaveProp('source', { uri: updated.image });
  expect(screen.queryByText('No image')).toBeNull();
});

it('opens a restored favorite when the catalog is offline', async () => {
  jest.mocked(AsyncStorage.getItem).mockResolvedValueOnce(JSON.stringify([product]));
  await useFavoritesStore.persist.rehydrate();

  render(<App />);
  expect(await screen.findByText('Couldn’t load products.')).toBeVisible();
  fireEvent.press(screen.getByText('Favorites'));
  fireEvent.press(await screen.findByText(product.title));
  expect(await screen.findByText(product.description)).toBeVisible();
  expect(
    screen.getByRole('button', { name: 'Remove from Favorites', selected: true }),
  ).toBeVisible();
});
