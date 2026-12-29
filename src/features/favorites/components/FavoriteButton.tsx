import { Pressable, StyleSheet, Text, View } from 'react-native';

import { useFavoritesStore } from '@/src/features/favorites/store/useFavoritesStore';
import { colors, minTouchTarget, opacity, radius, spacing, typography } from '@/src/theme';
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
      <View style={compact && [styles.circle, saved && styles.saved]}>
        <Text
          accessible={false}
          allowFontScaling={false}
          style={[styles.icon, compact && styles.small, compact && !saved && styles.dark]}
        >
          {saved ? '♥' : '♡'}
        </Text>
      </View>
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
  circle: {
    width: spacing.xxxl,
    height: spacing.xxxl,
    borderRadius: radius.lg,
    backgroundColor: colors.background,
    alignItems: 'center',
    justifyContent: 'center',
  },
  saved: { backgroundColor: colors.favorite },
  small: typography.iconSmall,
  dark: { color: colors.primary },
  full: {
    minHeight: minTouchTarget,
    flexDirection: 'row',
    gap: spacing.sm,
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.md,
    backgroundColor: colors.primary,
    borderRadius: radius.xl,
  },
  icon: { ...typography.icon, color: colors.surface },
  label: {
    textAlign: 'center',
    ...typography.label,
    color: colors.surface,
    flexShrink: 1,
  },
  pressed: { opacity: opacity.pressed },
});
