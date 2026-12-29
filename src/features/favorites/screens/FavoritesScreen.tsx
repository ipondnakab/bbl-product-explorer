import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { FlatList, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useFavoritesStore } from '@/src/features/favorites/store/useFavoritesStore';
import { ProductCard } from '@/src/features/products/components/ProductCard';
import { useProducts } from '@/src/features/products/hooks/useProducts';
import type { RootStackParams } from '@/src/navigation/types';
import { colors } from '@/src/theme';

export function FavoritesScreen() {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParams>>();
  const ready = useFavoritesStore((state) => state.ready);
  const favorites = useFavoritesStore((state) => state.favorites);
  const { data } = useProducts({ enabled: false });
  const products = Object.values(favorites)
    .filter((saved) => saved !== undefined)
    .map((saved) => data?.find((product) => product.id === saved.id) ?? saved);

  return (
    <SafeAreaView edges={['top', 'left', 'right']} style={styles.screen}>
      <Text accessibilityRole="header" style={styles.heading}>
        Favorites
      </Text>
      <FlatList
        accessibilityLabel="Favorite products"
        data={products}
        keyExtractor={(item) => String(item.id)}
        renderItem={({ item }) => (
          <ProductCard
            product={item}
            onPress={() => navigation.navigate('ProductDetail', { productId: item.id })}
          />
        )}
        contentContainerStyle={styles.list}
        ListEmptyComponent={
          ready ? (
            <View style={styles.empty}>
              <Text accessible={false} style={styles.heart}>
                ♡
              </Text>
              <Text style={styles.title}>No favorites yet</Text>
              <Text style={styles.hint}>Tap the heart on a product to save it here.</Text>
            </View>
          ) : (
            <View style={styles.empty}>
              <Text style={styles.hint}>Loading favorites…</Text>
            </View>
          )
        }
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  heading: { padding: 20, fontSize: 32, fontWeight: '800', letterSpacing: -1, color: colors.text },
  list: { flexGrow: 1, paddingHorizontal: 16, paddingBottom: 20, gap: 12 },
  empty: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 10, paddingBottom: 64 },
  heart: { color: colors.primary, fontSize: 56 },
  title: { fontSize: 21, fontWeight: '700', color: colors.text },
  hint: { fontSize: 16, lineHeight: 23, textAlign: 'center', maxWidth: 260, color: colors.muted },
});
