import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import type { ReactElement } from 'react';
import { FlatList, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Skeleton } from '@/src/components/Skeleton';
import { ProductCard, ProductCardSkeleton } from '@/src/features/products/components/ProductCard';
import type { RootStackParams } from '@/src/navigation/types';
import { colors, spacing, typography } from '@/src/theme';
import type { Product } from '@/src/types/product';

type Props = {
  title: string;
  label: string;
  products: Product[];
  loading: boolean;
  empty: ReactElement;
  refresh?: { pending: boolean; failed: boolean; run: () => void };
};

export function ProductList({ title, label, products, loading, empty, refresh }: Props) {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParams>>();
  const count = products.length;
  const { fontScale } = useWindowDimensions();
  return (
    <SafeAreaView edges={['top', 'left', 'right']} style={styles.screen}>
      <View key={fontScale} style={styles.header}>
        <Text
          accessibilityRole="header"
          style={[styles.heading, fontScale >= 1.3 && styles.wideHeading]}
        >
          {title}
        </Text>
        {count > 0 && (
          <Text style={styles.count}>
            {count} {count === 1 ? 'item' : 'items'}
          </Text>
        )}
      </View>
      {loading ? (
        <Skeleton label={`Loading ${title.toLowerCase()}`}>
          <View style={styles.list}>
            {Array.from({ length: 8 }, (_, index) => (
              <ProductCardSkeleton key={index} />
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
            accessibilityLabel={label}
            data={products}
            keyExtractor={(item) => String(item.id)}
            renderItem={({ item }) => (
              <ProductCard
                product={item}
                onPress={() => navigation.navigate('ProductDetail', { productId: item.id })}
              />
            )}
            refreshing={refresh?.pending}
            onRefresh={refresh?.run}
            contentContainerStyle={styles.list}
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
    flexDirection: 'row',
    alignItems: 'center',
    columnGap: spacing.md,
    paddingHorizontal: spacing.xl,
    paddingVertical: spacing.md,
    minHeight: 76,
    flexWrap: 'wrap',
  },
  wideHeading: { width: '100%' },
  heading: { ...typography.heading, color: colors.text },
  count: { color: colors.muted, ...typography.secondary },
  list: { flexGrow: 1, paddingHorizontal: spacing.lg, paddingBottom: spacing.xl, gap: spacing.md },
  warning: { color: colors.error, paddingHorizontal: spacing.xl, paddingBottom: spacing.md },
});
