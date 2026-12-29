import { useQuery } from '@tanstack/react-query';

import { fetchProducts } from '@/src/features/products/api/productsApi';

export function useProducts({ enabled = true } = {}) {
  return useQuery({
    enabled,
    queryKey: ['products'],
    queryFn: ({ signal }) => fetchProducts(signal),
    staleTime: 60_000,
    retry: false,
  });
}
