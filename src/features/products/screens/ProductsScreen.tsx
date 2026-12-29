import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { colors } from '@/src/theme';
import type { RootStackParams } from '@/src/navigation/types';
import { Skeleton } from '@/src/components/Skeleton';
import { ProductCard, ProductCardSkeleton } from '@/src/features/products/components/ProductCard';
import { useProducts } from '@/src/features/products/hooks/useProducts';

export function ProductsScreen() {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParams>>();
  const { data, isPending, isError, isRefetching, refetch } = useProducts();
  const refresh = () => void refetch();

  return (
    <SafeAreaView edges={['top', 'left', 'right']} style={styles.screen}>
      <View style={styles.header}>
        <Text accessibilityRole="header" style={styles.heading}>
          Products
        </Text>
        {!!data?.length && (
          <Text style={styles.count}>
            {data.length} {data.length === 1 ? 'item' : 'items'}
          </Text>
        )}
      </View>
      {isPending ? (
        <Skeleton label="Loading products">
          <View style={styles.list}>
            {Array.from({ length: 8 }, (_, index) => (
              <ProductCardSkeleton key={index} />
            ))}
          </View>
        </Skeleton>
      ) : isError && !data ? (
        <View style={styles.center}>
          <Text accessibilityRole="alert" style={styles.message}>
            Couldn’t load products.
          </Text>
          <Pressable accessibilityRole="button" style={styles.retry} onPress={refresh}>
            <Text style={styles.action}>Retry</Text>
          </Pressable>
        </View>
      ) : (
        <>
          {isError && (
            <Text accessibilityRole="alert" style={styles.warning}>
              Couldn’t refresh products. Pull down to retry.
            </Text>
          )}
          <FlatList
            accessibilityLabel="Product list"
            data={data}
            keyExtractor={(item) => String(item.id)}
            renderItem={({ item }) => (
              <ProductCard
                product={item}
                onPress={() => navigation.navigate('ProductDetail', { productId: item.id })}
              />
            )}
            refreshing={isRefetching}
            onRefresh={refresh}
            contentContainerStyle={styles.list}
            ListEmptyComponent={
              <View style={styles.center}>
                <Text style={styles.message}>No products available.</Text>
                <Text style={styles.hint}>Pull down to refresh.</Text>
              </View>
            }
          />
        </>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  header: { flexDirection: 'row', alignItems: 'baseline', gap: 12, padding: 20, flexWrap: 'wrap' },
  heading: { fontSize: 32, fontWeight: '800', letterSpacing: -1, color: colors.text },
  count: { color: colors.muted, fontSize: 15, fontWeight: '500' },
  list: { flexGrow: 1, paddingHorizontal: 16, paddingBottom: 20, gap: 12 },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center', gap: 14, padding: 20 },
  message: { fontSize: 19, fontWeight: '600', color: colors.text },
  hint: { color: colors.muted },
  retry: {
    backgroundColor: colors.primary,
    borderRadius: 12,
    paddingHorizontal: 28,
    paddingVertical: 14,
  },
  action: { color: colors.surface, fontWeight: '600', fontSize: 16 },
  warning: { color: colors.error, paddingHorizontal: 20, paddingBottom: 12 },
});
