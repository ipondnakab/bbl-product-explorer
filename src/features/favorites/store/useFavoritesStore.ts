import { create } from 'zustand';
import type { Product } from '@/src/types/product';

type FavoritesState = {
  favorites: Partial<Record<number, Product>>;
  toggleFavorite: (product: Product) => void;
};

export const useFavoritesStore = create<FavoritesState>((set) => ({
  favorites: {},
  toggleFavorite: (product) =>
    set((state) => {
      const favorites = { ...state.favorites };
      if (favorites[product.id]) {
        delete favorites[product.id];
      } else {
        favorites[product.id] = product;
      }
      return { favorites };
    }),
}));
