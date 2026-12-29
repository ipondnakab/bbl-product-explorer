import { Pressable, StyleSheet, Text } from 'react-native';

import { useFavoritesStore } from '@/src/features/favorites/store/useFavoritesStore';
import { colors } from '@/src/theme';
import type { Product } from '@/src/types/product';

type Props = { product: Product; compact?: boolean };

export function FavoriteButton({ product, compact = false }: Props) {
  const ready = useFavoritesStore((state) => state.ready);
  const saved = useFavoritesStore((state) => Boolean(state.favorites[product.id]));
  const toggleFavorite = useFavoritesStore((state) => state.toggleFavorite);
  const label = saved ? 'Remove from Favorites' : 'Add to Favorites';
  return (
    <Pressable
      accessibilityRole="button"
      disabled={!ready}
      accessibilityState={{ selected: saved, disabled: !ready }}
      accessibilityLabel={compact ? `${label}: ${product.title}` : label}
      onPress={() => toggleFavorite(product)}
      style={({ pressed }) => [
        compact ? styles.compact : styles.full,
        (pressed || !ready) && styles.pressed,
      ]}
    >
      <Text style={[styles.icon, compact && { color: saved ? colors.favorite : colors.muted }]}>
        {saved ? '♥' : '♡'}
      </Text>
      {!compact && <Text style={styles.label}>{label}</Text>}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  compact: { width: 48, height: 48, alignItems: 'center', justifyContent: 'center' },
  full: {
    flexDirection: 'row',
    gap: 10,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 12,
    backgroundColor: colors.primary,
    borderRadius: 14,
  },
  icon: { fontSize: 26, lineHeight: 30, color: colors.surface },
  label: { fontSize: 16, fontWeight: '600', color: colors.surface, flexShrink: 1 },
  pressed: { opacity: 0.65 },
});
