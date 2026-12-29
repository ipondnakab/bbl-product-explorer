import type { RouteProp } from '@react-navigation/native';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ScreenState } from '@/src/components/ScreenState';
import { Skeleton, SkeletonBlock } from '@/src/components/Skeleton';
import { FavoriteButton } from '@/src/features/favorites/components/FavoriteButton';
import { useFavoritesStore } from '@/src/features/favorites/store/useFavoritesStore';
import { ProductImage } from '@/src/features/products/components/ProductImage';
import { useProducts } from '@/src/features/products/hooks/useProducts';
import type { RootStackParams } from '@/src/navigation/types';
import { colors, radius, spacing, typography } from '@/src/theme';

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
            <View style={styles.panel}>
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
      <SafeAreaView style={styles.screen} edges={['left', 'right', 'bottom']}>
        <ScreenState
          title={isError ? 'Couldn’t load this product.' : 'Product unavailable'}
          error
          hint={isError ? undefined : 'Go back to browse other products.'}
          action={isError ? { label: 'Retry', onPress: () => void refetch() } : undefined}
        />
      </SafeAreaView>
    );
  }

  const rating = product.rating;
  return (
    <SafeAreaView style={styles.screen} edges={['left', 'right', 'bottom']}>
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.image}>
          <ProductImage key={product.image} uri={product.image} title={product.title} />
        </View>
        <View style={styles.panel}>
          <View style={styles.meta}>
            <Text style={styles.category}>{product.category}</Text>
            {rating && Number.isFinite(rating.rate) && Number.isSafeInteger(rating.count) ? (
              <Text
                accessibilityLabel={`Rated ${rating.rate} out of 5 from ${rating.count} reviews`}
                style={styles.rating}
              >
                ★ {rating.rate} ({rating.count})
              </Text>
            ) : null}
          </View>
          <Text accessibilityRole="header" style={styles.title}>
            {product.title}
          </Text>

          <View style={styles.details}>
            <Text accessibilityRole="header" style={styles.section}>
              Description
            </Text>
            <Text style={styles.description}>{product.description}</Text>
          </View>
        </View>
      </ScrollView>
      <View style={styles.footer}>
        <Text style={styles.price}>${product.price.toFixed(2)}</Text>
        <View style={styles.button}>
          <FavoriteButton product={product} />
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  footer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: spacing.md,
    paddingHorizontal: spacing.xl,
    paddingVertical: spacing.md,
    backgroundColor: colors.surface,
  },
  button: { flexGrow: 1, flexBasis: 200 },
  screen: { flex: 1, backgroundColor: colors.surface },
  content: { flexGrow: 1, backgroundColor: colors.background },
  image: {
    height: 295,
    backgroundColor: colors.surface,
    padding: spacing.xxl,
    marginHorizontal: spacing.xl,
    marginVertical: spacing.lg,
    borderRadius: radius.sheet,
  },
  panel: {
    flexGrow: 1,
    padding: spacing.xxl,
    gap: spacing.md,
    borderTopLeftRadius: radius.sheet,
    borderTopRightRadius: radius.sheet,
    backgroundColor: colors.surface,
  },
  meta: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  rating: { ...typography.labelSmall, color: colors.text },
  category: { ...typography.caption, color: colors.muted },
  title: { color: colors.text, ...typography.title },
  price: { color: colors.primary, ...typography.price },
  details: {
    gap: spacing.md,
    paddingTop: spacing.lg,
    borderTopWidth: 1,
    borderColor: colors.border,
  },
  section: { ...typography.section, color: colors.text },
  description: { ...typography.body, color: colors.muted },
});
