import { Pressable, StyleSheet, Text, View } from 'react-native';
import { SkeletonBlock } from '@/src/components/Skeleton';
import { FavoriteButton } from '@/src/features/favorites/components/FavoriteButton';
import { ProductImage } from '@/src/features/products/components/ProductImage';
import { colors, opacity, radius, spacing, typography } from '@/src/theme';
import type { Product } from '@/src/types/product';

type Layout = 'masonry' | 'row' | 'large';

export function ProductCardSkeleton({ imageHeight }: { imageHeight?: number }) {
  return (
    <View style={[styles.card, styles.skeleton, !imageHeight && styles.row]}>
      <SkeletonBlock width={imageHeight ? '100%' : 76} height={imageHeight ?? 80} />
      <View style={[styles.info, !imageHeight && styles.rowInfo]}>
        <SkeletonBlock width="95%" height={15} />
        <SkeletonBlock width="65%" height={12} />
        <SkeletonBlock width="45%" height={18} />
      </View>
    </View>
  );
}

type Props = {
  product: Product;
  layout: Layout;
  onPress: () => void;
  aspectRatio?: number;
  onRatio?: (ratio: number) => void;
};

export function ProductCard({ product, layout, onPress, aspectRatio, onRatio }: Props) {
  const row = layout === 'row';
  const fluid = layout === 'masonry';
  const large = layout === 'large';
  const price = '$' + product.price.toFixed(2);
  return (
    <View style={styles.card}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`${product.title}, ${product.category}, ${price}`}
        accessibilityHint="Opens product details"
        onPress={onPress}
        style={({ pressed }) => [styles.body, row && styles.row, pressed && styles.pressed]}
      >
        <View style={row ? styles.thumbnail : fluid ? styles.fluid : styles.photo}>
          <ProductImage
            key={product.image}
            aspectRatio={aspectRatio}
            onRatio={onRatio}
            uri={product.image}
            title={product.title}
          />
        </View>
        <View style={[styles.info, row && styles.rowInfo]}>
          <Text style={styles.title} numberOfLines={large ? undefined : fluid ? 3 : 2}>
            {product.title.trim()}
          </Text>
          <Text style={styles.category} numberOfLines={large ? undefined : 1}>
            {product.category}
          </Text>
          <Text style={styles.price}>{price}</Text>
        </View>
      </Pressable>
      <View style={styles.favorite}>
        <FavoriteButton compact product={product} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.xl,
    boxShadow: '0 4px 14px rgba(20,20,30,0.035)',
  },
  body: { padding: spacing.md, gap: spacing.md },
  skeleton: { padding: spacing.lg, gap: spacing.md },
  pressed: { opacity: opacity.pressed },
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.lg },
  thumbnail: { width: 76, height: 88, padding: spacing.xs },
  fluid: { paddingHorizontal: spacing.sm, paddingTop: spacing.sm },
  photo: { height: 175, paddingHorizontal: spacing.sm, paddingTop: spacing.sm },
  info: { gap: spacing.xs },
  rowInfo: { flex: 1 },
  title: { ...typography.cardTitle, color: colors.text },
  category: { ...typography.cardCategory, color: colors.muted, textTransform: 'capitalize' },
  price: {
    ...typography.cardPrice,
    color: colors.text,
    paddingEnd: 35,
    marginTop: spacing.sm,
  },
  favorite: { position: 'absolute', right: spacing.xs, bottom: 2 },
});
