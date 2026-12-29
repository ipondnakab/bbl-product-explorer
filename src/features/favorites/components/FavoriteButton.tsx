import { Pressable, StyleSheet, Text } from 'react-native';

import { useFavoritesStore } from '@/src/features/favorites/store/useFavoritesStore';
import { colors, minTouchTarget, radius, spacing, typography } from '@/src/theme';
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
      <Text
        accessible={false}
        allowFontScaling={false}
        style={[styles.icon, compact && { color: saved ? colors.favorite : colors.muted }]}
      >
        {saved ? '♥' : '♡'}
      </Text>
      {!compact && <Text style={styles.label}>{label}</Text>}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  compact: {
    width: minTouchTarget,
    height: minTouchTarget,
    alignItems: 'center',
    justifyContent: 'center',
  },
  full: {
    minHeight: minTouchTarget,
    flexDirection: 'row',
    gap: spacing.md,
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.md,
    backgroundColor: colors.primary,
    borderRadius: radius.md,
  },
  icon: { fontSize: 26, lineHeight: 30, color: colors.surface },
  label: {
    textAlign: 'center',
    ...typography.label,
    color: colors.surface,
    flexShrink: 1,
  },
  pressed: { opacity: 0.65 },
});
