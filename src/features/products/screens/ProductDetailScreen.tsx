import type { RouteProp } from '@react-navigation/native';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Skeleton, SkeletonBlock } from '@/src/components/Skeleton';
import { FavoriteButton } from '@/src/features/favorites/components/FavoriteButton';
import { useFavoritesStore } from '@/src/features/favorites/store/useFavoritesStore';
import { ProductImage } from '@/src/features/products/components/ProductImage';
import { useProducts } from '@/src/features/products/hooks/useProducts';
import type { RootStackParams } from '@/src/navigation/types';
import { colors } from '@/src/theme';

type Props = {
  route: RouteProp<RootStackParams, 'ProductDetail'>;
};

export function ProductDetailScreen({ route }: Props) {
  const { data, isPending, isError, refetch } = useProducts();
  const { productId } = route.params;
  const saved = useFavoritesStore((state) => state.favorites[productId]);
  const product = data?.find((item) => item.id === productId) ?? saved;

  if (isPending && !product) {
    return (
      <SafeAreaView style={styles.screen} edges={['left', 'right', 'bottom']}>
        <Skeleton label="Loading product">
          <View style={styles.content}>
            <View style={styles.image}>
              <SkeletonBlock width="100%" height="100%" />
            </View>
            <View style={styles.info}>
              <SkeletonBlock width="35%" height={12} />
              <SkeletonBlock width="100%" height={24} />
              <SkeletonBlock width="70%" height={24} />
              <SkeletonBlock width="32%" height={26} />
            </View>
            <View style={styles.details}>
              <SkeletonBlock width="40%" height={18} />
              <SkeletonBlock width="100%" height={15} />
              <SkeletonBlock width="95%" height={15} />
              <SkeletonBlock width="80%" height={15} />
            </View>
          </View>
        </Skeleton>
      </SafeAreaView>
    );
  }

  if (!product) {
    return (
      <View style={styles.center}>
        <Text accessibilityRole="alert" style={styles.section}>
          {isError ? 'Couldn’t load this product.' : 'Product unavailable'}
        </Text>
        {isError ? (
          <Pressable accessibilityRole="button" onPress={() => void refetch()} style={styles.retry}>
            <Text style={styles.action}>Retry</Text>
          </Pressable>
        ) : (
          <Text style={styles.description}>Go back to browse other products.</Text>
        )}
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.screen} edges={['left', 'right', 'bottom']}>
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.image}>
          <ProductImage key={product.image} uri={product.image} title={product.title} />
        </View>
        <View style={styles.info}>
          <Text style={styles.category}>{product.category}</Text>
          <Text accessibilityRole="header" style={styles.title}>
            {product.title}
          </Text>
          <Text style={styles.price}>${product.price.toFixed(2)}</Text>
        </View>
        <View style={styles.details}>
          <Text accessibilityRole="header" style={styles.section}>
            Description
          </Text>
          <Text style={styles.description}>{product.description}</Text>
        </View>
      </ScrollView>
      <View style={styles.footer}>
        <FavoriteButton product={product} />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  footer: {
    paddingHorizontal: 24,
    paddingVertical: 10,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderColor: colors.border,
  },
  screen: { flex: 1, backgroundColor: colors.surface },
  content: { paddingHorizontal: 24, paddingBottom: 32, gap: 24 },
  image: { height: 270, padding: 16 },
  info: { gap: 10 },
  category: {
    fontSize: 12,
    fontWeight: '700',
    letterSpacing: 1.2,
    color: colors.muted,
    textTransform: 'uppercase',
  },
  title: { color: colors.text, fontWeight: '700', fontSize: 24, lineHeight: 31 },
  price: { color: colors.primary, fontWeight: '700', fontSize: 26 },
  details: { gap: 10, paddingTop: 20, borderTopWidth: 1, borderColor: colors.border },
  section: { fontSize: 18, fontWeight: '700', color: colors.text },
  description: { fontSize: 16, lineHeight: 25, color: colors.muted },
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
    gap: 14,
    backgroundColor: colors.surface,
  },
  retry: {
    paddingVertical: 14,
    paddingHorizontal: 28,
    backgroundColor: colors.primary,
    borderRadius: 12,
  },
  action: { color: colors.surface, fontWeight: '600', fontSize: 16 },
});
