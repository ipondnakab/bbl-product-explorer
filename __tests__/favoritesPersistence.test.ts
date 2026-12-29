import AsyncStorage from '@react-native-async-storage/async-storage';
import { Alert } from 'react-native';

import { createFavoritesStore } from '@/src/features/favorites/store/useFavoritesStore';

const product = {
  id: 7,
  title: 'Tote',
  price: 35,
  category: 'Bags',
  description: 'Soft canvas.',
  image: 'https://example.com/tote.jpg',
};

async function startSession() {
  const store = createFavoritesStore();
  await new Promise<void>((resolve) => {
    const unsubscribe = store.persist.onFinishHydration(() => {
      unsubscribe();
      resolve();
    });
  });
  return store;
}

beforeEach(async () => {
  await AsyncStorage.clear();
  jest.clearAllMocks();
  jest.spyOn(Alert, 'alert').mockImplementation(() => {});
});

afterEach(() => {
  jest.restoreAllMocks();
});

it('restores additions and removals across fresh sessions', async () => {
  const first = await startSession();
  first.getState().toggleFavorite(product);
  await jest.mocked(AsyncStorage.setItem).mock.results[0].value;

  const second = await startSession();
  expect(second.getState().favorites).toEqual({ 7: product });
  second.getState().toggleFavorite(product);
  await jest.mocked(AsyncStorage.setItem).mock.results[1].value;

  const third = await startSession();
  expect(third.getState().favorites).toEqual({});
});

it('prevents a toggle during startup from overwriting stored data', async () => {
  jest.mocked(AsyncStorage.getItem).mockResolvedValueOnce(JSON.stringify([product]));
  const store = createFavoritesStore();
  expect(store.getState().ready).toBe(false);
  store.getState().toggleFavorite({ ...product, id: 9 });
  await new Promise<void>((resolve) => store.persist.onFinishHydration(() => resolve()));
  expect(store.getState().favorites).toEqual({ 7: product });
  expect(AsyncStorage.setItem).not.toHaveBeenCalled();
});

it.each(['{', '{}', '[null, {"id": 7}]'])('recovers from invalid storage %s', async (raw) => {
  jest.mocked(AsyncStorage.getItem).mockResolvedValueOnce(raw);
  const store = await startSession();
  expect(store.getState().favorites).toEqual({});
  store.getState().toggleFavorite(product);
  expect(store.getState().favorites).toEqual({ 7: product });
});

it('keeps valid products and discards malformed and duplicate entries', async () => {
  jest
    .mocked(AsyncStorage.getItem)
    .mockResolvedValueOnce(JSON.stringify([null, product, product, { id: 8 }]));
  const store = await startSession();
  expect(store.getState().favorites).toEqual({ 7: product });
});

it('protects unreadable storage while allowing in-memory changes', async () => {
  jest.mocked(AsyncStorage.getItem).mockRejectedValueOnce(new Error('Unavailable'));
  const store = await startSession();
  store.getState().toggleFavorite(product);
  expect(store.getState().favorites).toEqual({ 7: product });
  expect(AsyncStorage.setItem).not.toHaveBeenCalled();
  expect(Alert.alert).toHaveBeenCalledWith('Couldn’t load favorites', expect.any(String));
});

it('warns on a failed write and keeps the current favorite', async () => {
  const store = await startSession();
  jest.mocked(AsyncStorage.setItem).mockRejectedValueOnce(new Error('Full'));
  store.getState().toggleFavorite(product);
  await Promise.resolve();
  expect(store.getState().favorites).toEqual({ 7: product });
  expect(Alert.alert).toHaveBeenCalledWith('Couldn’t save favorites', expect.any(String));
});
