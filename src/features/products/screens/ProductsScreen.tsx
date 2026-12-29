import { ScreenState } from '@/src/components/ScreenState';
import { ProductList } from '@/src/features/products/components/ProductList';
import { useProducts } from '@/src/features/products/hooks/useProducts';

export function ProductsScreen() {
  const { data, isPending, isError, isRefetching, refetch } = useProducts();
  const refresh = () => void refetch();
  const failed = isError && !data;

  return (
    <ProductList
      title="Products"
      label="Product list"
      products={data ?? []}
      loading={isPending}
      refresh={data && { pending: isRefetching, failed: isError, run: refresh }}
      empty={
        <ScreenState
          title={failed ? 'Couldn’t load products.' : 'No products available.'}
          error={failed}
          hint={failed ? undefined : 'Pull down to refresh.'}
          action={failed ? { label: 'Retry', onPress: refresh } : undefined}
        />
      }
    />
  );
}
