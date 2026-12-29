import { Pressable, StyleSheet, Text, useWindowDimensions, View } from 'react-native';

import { FavoriteButton } from '@/src/features/favorites/components/FavoriteButton';
import { SkeletonBlock } from '@/src/components/Skeleton';
import { ProductImage } from '@/src/features/products/components/ProductImage';
import { colors, radius, spacing, typography } from '@/src/theme';
import type { Product } from '@/src/types/product';

export function ProductCardSkeleton() {
  return (
    <View style={[styles.card, styles.body]}>
      <View style={styles.thumbnail}>
        <SkeletonBlock width="100%" height="100%" />
      </View>
      <View style={styles.info}>
        <SkeletonBlock width="50%" height={11} />
        <SkeletonBlock width="95%" height={16} />
        <SkeletonBlock width="75%" height={16} />
        <SkeletonBlock width="35%" height={19} />
      </View>
    </View>
  );
}

type ProductCardProps = {
  product: Product;
  onPress: () => void;
};

export function ProductCard({ product, onPress }: ProductCardProps) {
  const { width, fontScale } = useWindowDimensions();
  const stacked = fontScale >= 1.3 || width < 350;
  return (
    <View style={styles.card}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`${product.title}, ${product.category}, $${product.price.toFixed(2)}`}
        accessibilityHint="Opens product details"
        onPress={onPress}
        style={({ pressed }) => [styles.body, stacked && styles.stacked, pressed && styles.pressed]}
      >
        <View style={stacked ? styles.largeThumbnail : styles.thumbnail}>
          <ProductImage uri={product.image} title={product.title} />
        </View>
        <View style={stacked ? styles.stackedInfo : styles.info}>
          <Text style={styles.category}>{product.category}</Text>
          <Text style={styles.title} numberOfLines={stacked ? undefined : 3}>
            {product.title}
          </Text>
          <Text style={styles.price}>${product.price.toFixed(2)}</Text>
        </View>
      </Pressable>
      <View style={styles.favorite}>
        <FavoriteButton compact product={product} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  stacked: { flexDirection: 'column', alignItems: 'stretch', gap: spacing.md },
  largeThumbnail: { height: 145 },
  pressed: { opacity: 0.7 },
  favorite: { position: 'absolute', end: 3, bottom: 2 },
  body: { flexDirection: 'row', alignItems: 'center', gap: spacing.lg, padding: spacing.lg },
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
  },
  thumbnail: { width: '29%', aspectRatio: 1 },
  stackedInfo: { gap: spacing.sm },
  info: { flex: 1, gap: spacing.sm, minHeight: 88, justifyContent: 'center' },
  category: { ...typography.caption, color: colors.muted },
  title: { color: colors.text, ...typography.label },
  price: { paddingEnd: 40, color: colors.primary, ...typography.section, marginTop: spacing.xs },
});
