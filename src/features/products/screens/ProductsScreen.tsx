import { useState } from 'react';
import { ScreenState } from '@/src/components/ScreenState';
import { CatalogSearch } from '@/src/features/products/components/CatalogSearch';
import { ProductList } from '@/src/features/products/components/ProductList';
import { useProducts } from '@/src/features/products/hooks/useProducts';

// iOS smart punctuation types curly apostrophes, while catalog titles use straight ones.
const searchable = (text: string) => text.replace(/[‘’]/g, "'").toLowerCase();

export function ProductsScreen() {
  const { data, isPending, isError, isRefetching, refetch } = useProducts();
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('');
  const refresh = () => void refetch();
  const failed = isError && !data;
  const search = searchable(query.trim());
  const categories = [...new Set(data?.map((item) => item.category).filter(Boolean))];
  const products = (data ?? []).filter(
    (product) =>
      (!category || product.category === category) && searchable(product.title).includes(search),
  );

  return (
    <ProductList
      title="Products"
      label="Product list"
      products={products}
      loading={isPending}
      toolbar={
        data?.length ? (
          <CatalogSearch
            query={query}
            onSearch={setQuery}
            category={category}
            categories={categories}
            onSelect={setCategory}
          />
        ) : undefined
      }
      refresh={data && { pending: isRefetching, failed: isError, run: refresh }}
      empty={
        data?.length ? (
          <ScreenState
            title="No matching products"
            hint="Try another name or category."
            action={{
              label: 'Clear filters',
              onPress: () => {
                setQuery('');
                setCategory('');
              },
            }}
          />
        ) : (
          <ScreenState
            title={failed ? 'Couldn’t load products.' : 'No products available.'}
            error={failed}
            hint={failed ? undefined : 'Pull down to refresh.'}
            action={failed ? { label: 'Retry', onPress: refresh } : undefined}
          />
        )
      }
    />
  );
}
