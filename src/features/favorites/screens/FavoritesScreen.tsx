import type { BottomTabScreenProps } from '@react-navigation/bottom-tabs';

import { ScreenState } from '@/src/components/ScreenState';
import { useFavoritesStore } from '@/src/features/favorites/store/useFavoritesStore';
import { ProductList } from '@/src/features/products/components/ProductList';
import { useProducts } from '@/src/features/products/hooks/useProducts';
import type { HomeTabParams } from '@/src/navigation/types';

type Props = BottomTabScreenProps<HomeTabParams, 'Favorites'>;

export function FavoritesScreen({ navigation }: Props) {
  const ready = useFavoritesStore((state) => state.ready);
  const favorites = useFavoritesStore((state) => state.favorites);
  const { data } = useProducts({ enabled: false });
  const products = Object.values(favorites)
    .filter((saved) => saved !== undefined)
    .map((saved) => data?.find((product) => product.id === saved.id) ?? saved);

  return (
    <ProductList
      title="Favorites"
      label="Favorite products"
      products={products}
      loading={!ready}
      empty={
        <ScreenState
          title="No favorites yet"
          hint="Tap the heart on a product to save it here."
          action={{ label: 'Browse Products', onPress: () => navigation.navigate('Products') }}
        />
      }
    />
  );
}
