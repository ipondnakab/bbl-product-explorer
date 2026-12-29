import AsyncStorage from '@react-native-async-storage/async-storage';
import { Alert } from 'react-native';
import { create } from 'zustand';
import { persist } from 'zustand/middleware';

import { isProduct, type Product } from '@/src/types/product';

type Favorites = Partial<Record<number, Product>>;
type FavoritesState = {
  favorites: Favorites;
  ready: boolean;
  toggleFavorite: (product: Product) => void;
};

function parseFavorites(raw: string | null): Favorites {
  if (!raw) return {};
  try {
    const items: unknown = JSON.parse(raw);
    if (!Array.isArray(items)) return {};
    return Object.fromEntries(items.filter(isProduct).map((item) => [item.id, item]));
  } catch {
    return {};
  }
}

export function createFavoritesStore() {
  // A failed read must not let an empty session overwrite existing favorites.
  let readFailed = false;

  return create<FavoritesState>()(
    persist(
      (set, get) => ({
        favorites: {},
        ready: false,
        toggleFavorite: (product) => {
          if (!get().ready) return;
          const favorites = { ...get().favorites };
          if (favorites[product.id]) {
            delete favorites[product.id];
          } else {
            favorites[product.id] = product;
          }
          set({ favorites });
        },
      }),
      {
        name: 'product-explorer-favorites-v1',
        partialize: ({ favorites }) => ({ favorites }),
        storage: {
          async getItem(key) {
            try {
              const raw = await AsyncStorage.getItem(key);
              return { state: { favorites: parseFavorites(raw), ready: true } };
            } catch {
              readFailed = true;
              Alert.alert(
                'Couldn’t load favorites',
                'Changes will only be kept until you restart the app.',
              );
              return { state: { favorites: {}, ready: true } };
            }
          },
          async setItem(key, { state }) {
            if (readFailed) return;
            try {
              await AsyncStorage.setItem(key, JSON.stringify(Object.values(state.favorites)));
            } catch {
              Alert.alert(
                'Couldn’t save favorites',
                'Your changes may be lost when you restart the app.',
              );
            }
          },
          removeItem: (key) => AsyncStorage.removeItem(key),
        },
      },
    ),
  );
}

export const useFavoritesStore = createFavoritesStore();
