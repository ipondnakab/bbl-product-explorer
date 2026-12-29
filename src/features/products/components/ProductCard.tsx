import { Pressable, StyleSheet, Text, View } from 'react-native';

import { FavoriteButton } from '@/src/features/favorites/components/FavoriteButton';
import { SkeletonBlock } from '@/src/components/Skeleton';
import { ProductImage } from '@/src/features/products/components/ProductImage';
import { colors } from '@/src/theme';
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
  return (
    <View style={styles.card}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`${product.title}, ${product.category}, $${product.price.toFixed(2)}`}
        accessibilityHint="Opens product details"
        onPress={onPress}
        style={({ pressed }) => [styles.body, pressed && styles.pressed]}
      >
        <View style={styles.thumbnail}>
          <ProductImage uri={product.image} title={product.title} />
        </View>
        <View style={styles.info}>
          <Text style={styles.category}>{product.category}</Text>
          <Text style={styles.title} numberOfLines={3}>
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
  pressed: { opacity: 0.7 },
  favorite: { position: 'absolute', right: 3, bottom: 2 },
  body: { flexDirection: 'row', alignItems: 'center', gap: 18, padding: 16 },
  card: {
    backgroundColor: colors.surface,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: colors.border,
  },
  thumbnail: { width: '29%', aspectRatio: 1 },
  info: { flex: 1, gap: 6, minHeight: 88, justifyContent: 'center' },
  category: {
    color: colors.muted,
    textTransform: 'uppercase',
    fontWeight: '600',
    fontSize: 11,
    letterSpacing: 1,
  },
  title: { color: colors.text, fontSize: 16, lineHeight: 21, fontWeight: '600' },
  price: { paddingRight: 36, color: colors.primary, fontSize: 18, fontWeight: '700', marginTop: 3 },
});
