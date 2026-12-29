import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useState, type ReactElement } from 'react';
import { FlatList, Pressable, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Skeleton } from '@/src/components/Skeleton';
import { ProductCard, ProductCardSkeleton } from '@/src/features/products/components/ProductCard';
import type { RootStackParams } from '@/src/navigation/types';
import { colors, minTouchTarget, spacing, typography } from '@/src/theme';
import type { Product } from '@/src/types/product';

type Props = {
  title: 'Products' | 'Favorites';
  label: string;
  products: Product[];
  loading: boolean;
  empty: ReactElement;
  toolbar?: ReactElement;
  refresh?: { pending: boolean; failed: boolean; run: () => void };
};

// The count heading spans two lines in masonry.
const summaryHeight = 2 * typography.summary.lineHeight;
// A masonry card's padding and gaps, plus the gap below it.
const cardSpacing = 4 * spacing.md + 2 * spacing.sm + 2 * spacing.xs;

// The count heading occupies the top of the left column. Place each subsequent
// card in the shorter stack, estimating its text block until images load.
function masonryColumns(
  products: Product[],
  ratios: Record<string, number>,
  width: number,
  fontScale: number,
) {
  const stacks: Product[][] = [[], []];
  const heights = [summaryHeight * fontScale + spacing.md, 0];
  const cardWidth = (width - spacing.xl * 2 - spacing.md) / 2;
  const imageWidth = cardWidth - 2 * (spacing.md + spacing.sm);
  for (const product of products) {
    const column = heights[0] <= heights[1] ? 0 : 1;
    stacks[column].push(product);
    const lines = Math.min(
      3,
      Math.ceil((product.title.length * 8 * fontScale) / (cardWidth - 2 * spacing.md)),
    );
    const textHeight =
      (lines * typography.cardTitle.lineHeight +
        typography.cardCategory.lineHeight +
        typography.cardPrice.lineHeight) *
      fontScale;
    heights[column] += imageWidth / (ratios[product.image] ?? 1) + textHeight + cardSpacing;
  }
  return stacks;
}

export function ProductList({ title, label, products, loading, empty, toolbar, refresh }: Props) {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParams>>();
  const catalog = title === 'Products';
  const [tiles, setTiles] = useState(catalog);
  const [ratios, setRatios] = useState<Record<string, number>>({});
  const { width, fontScale } = useWindowDimensions();
  const large = width < 350 || fontScale >= 1.3;
  const count = products.length;
  const masonry = tiles && !large && (loading || count > 1);
  // One vertical stack per column keeps cards independent of neighboring heights.
  const items = masonry
    ? masonryColumns(products, ratios, width, fontScale)
    : products.map((product) => [product]);
  const summary = (
    <Text accessibilityRole="header" accessibilityLiveRegion="polite" style={styles.summary}>
      {catalog ? 'Found' : 'Saved'}
      {masonry ? '\n' : ' '}
      {count} {count === 1 ? 'item' : 'items'}
    </Text>
  );
  return (
    <SafeAreaView edges={['top', 'left', 'right']} style={styles.screen}>
      <View style={styles.header}>
        <Text accessibilityRole="header" style={styles.heading}>
          {catalog ? 'Product Explorer' : title}
        </Text>
        {!large && (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={tiles ? 'Show list' : 'Show masonry'}
            onPress={() => setTiles(!tiles)}
            style={styles.switch}
          >
            <View style={styles.symbol}>
              {Array.from({ length: tiles ? 3 : 4 }, (_, index) => (
                <View key={index} style={tiles ? styles.line : styles.square} />
              ))}
            </View>
          </Pressable>
        )}
      </View>
      {toolbar}
      {loading ? (
        <Skeleton label={`Loading ${title.toLowerCase()}`}>
          <View style={[styles.list, masonry && styles.pair]}>
            {(masonry
              ? [
                  [126, 175, 132],
                  [176, 110, 156],
                ]
              : [[0, 0, 0, 0]]
            ).map((heights, column) => (
              <View style={styles.column} key={column}>
                {masonry && column === 0 && <View style={styles.summarySpace} />}
                {heights.map((height, index) => (
                  <ProductCardSkeleton key={index} imageHeight={height} />
                ))}
              </View>
            ))}
          </View>
        </Skeleton>
      ) : (
        <>
          {refresh?.failed && (
            <Text accessibilityRole="alert" accessibilityLiveRegion="polite" style={styles.warning}>
              Couldn’t refresh products. Pull down to retry.
            </Text>
          )}
          <FlatList
            key={masonry ? 'masonry' : 'list'}
            numColumns={masonry ? 2 : 1}
            accessibilityLabel={label}
            data={items}
            keyboardShouldPersistTaps="handled"
            keyboardDismissMode="on-drag"
            keyExtractor={(items, index) => (masonry ? String(index) : String(items[0].id))}
            columnWrapperStyle={masonry ? styles.pair : undefined}
            renderItem={({ item: stack, index }) => (
              <View style={masonry ? styles.column : undefined}>
                {masonry && index === 0 && summary}
                {stack.map((product) => (
                  <ProductCard
                    key={product.id}
                    layout={masonry ? 'masonry' : large || tiles ? 'large' : 'row'}
                    product={product}
                    aspectRatio={masonry ? (ratios[product.image] ?? 1) : undefined}
                    onRatio={
                      masonry && !ratios[product.image]
                        ? (ratio) =>
                            setRatios((previous) => ({ ...previous, [product.image]: ratio }))
                        : undefined
                    }
                    onPress={() => navigation.navigate('ProductDetail', { productId: product.id })}
                  />
                ))}
              </View>
            )}
            refreshing={refresh?.pending}
            onRefresh={refresh?.run}
            contentContainerStyle={styles.list}
            ListHeaderComponent={!masonry && count > 0 ? summary : null}
            ListEmptyComponent={empty}
          />
        </>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  header: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: minTouchTarget + spacing.sm,
    paddingVertical: spacing.md,
    minHeight: 64,
  },
  heading: { ...typography.screenTitle, color: colors.text, textAlign: 'center' },
  switch: {
    position: 'absolute',
    right: spacing.md,
    width: minTouchTarget,
    height: minTouchTarget,
    alignItems: 'center',
    justifyContent: 'center',
  },
  symbol: {
    width: 19,
    height: 19,
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 3,
    alignContent: 'center',
  },
  line: { width: 19, height: 3, borderRadius: 2, backgroundColor: colors.primary },
  square: { width: 8, height: 8, borderRadius: 2, borderWidth: 1.7, borderColor: colors.primary },
  summary: {
    ...typography.summary,
    color: colors.text,
    paddingLeft: spacing.xs,
  },
  list: { flexGrow: 1, paddingHorizontal: spacing.xl, paddingBottom: spacing.xl, gap: spacing.md },
  pair: { gap: spacing.md, flexDirection: 'row', justifyContent: 'space-between' },
  column: { flex: 1, gap: spacing.md },
  summarySpace: { height: summaryHeight },
  warning: { color: colors.error, paddingHorizontal: spacing.xl, paddingBottom: spacing.md },
});
