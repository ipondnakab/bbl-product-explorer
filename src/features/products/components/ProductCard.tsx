import { StyleSheet, Text, View } from 'react-native';

import { colors } from '@/src/theme';
import type { Product } from '@/src/types/product';
import { ProductImage } from '@/src/features/products/components/ProductImage';

export function ProductCard({ product }: { product: Product }) {
  return (
    <View style={styles.card}>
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
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 18,
    backgroundColor: colors.surface,
    borderRadius: 18,
    padding: 16,
    borderWidth: 1,
    borderColor: colors.border,
  },
  thumbnail: { width: '29%', aspectRatio: 1 },
  info: { flex: 1, gap: 6 },
  category: {
    color: colors.muted,
    textTransform: 'uppercase',
    fontWeight: '600',
    fontSize: 11,
    letterSpacing: 1,
  },
  title: { color: colors.text, fontSize: 16, lineHeight: 21, fontWeight: '600' },
  price: { color: colors.primary, fontSize: 18, fontWeight: '700', marginTop: 3 },
});
