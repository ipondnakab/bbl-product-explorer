import { act, renderHook, waitFor } from '@testing-library/react-native';

import { fetchProducts } from '@/src/features/products/api/productsApi';
import { useProducts } from '@/src/features/products/hooks/useProducts';
import { QueryProvider } from '@/src/providers/QueryProvider';

jest.mock('@/src/features/products/api/productsApi');

const request = jest.mocked(fetchProducts);

afterEach(() => {
  request.mockReset();
  jest.useRealTimers();
});

it('keeps cached products after a failed refresh and replaces them on success', async () => {
  jest.useFakeTimers();
  const products = [
    {
      id: 1,
      title: 'Canvas bag',
      price: 24.5,
      category: 'Accessories',
      description: 'A lightweight tote.',
      image: 'https://example.com/bag.jpg',
    },
  ];
  request
    .mockResolvedValueOnce(products)
    .mockRejectedValueOnce(new Error('Offline'))
    .mockResolvedValueOnce([]);

  const { result } = renderHook(useProducts, { wrapper: QueryProvider });
  await waitFor(() => expect(result.current.data).toEqual(products));
  expect(result.current.isRefetchError).toBe(false);

  await act(async () => {
    await result.current.refetch();
  });
  await waitFor(() => expect(result.current.isRefetchError).toBe(true));
  expect(result.current.data).toEqual(products);

  await act(async () => {
    await result.current.refetch();
  });
  await waitFor(() => expect(result.current.data).toEqual([]));
  expect(result.current.isSuccess).toBe(true);
  expect(request).toHaveBeenCalledTimes(3);
});

it('cancels an in-flight request when the last consumer unmounts', () => {
  jest.useFakeTimers();
  request.mockImplementationOnce(() => new Promise(() => {}));
  const { unmount } = renderHook(useProducts, { wrapper: QueryProvider });
  const [signal] = request.mock.calls[0];
  expect(signal?.aborted).toBe(false);
  unmount();
  expect(signal?.aborted).toBe(true);
});

it('shares cached data with a disabled observer without fetching a stale catalog', async () => {
  jest.useFakeTimers();
  request.mockResolvedValue([]);
  const { result, rerender } = renderHook((enabled: boolean) => useProducts({ enabled }), {
    initialProps: false,
    wrapper: QueryProvider,
  });
  expect(request).not.toHaveBeenCalled();
  rerender(true);
  await waitFor(() => expect(result.current.data).toEqual([]));
  rerender(false);
  act(() => {
    jest.advanceTimersByTime(61_000);
  });
  expect(result.current.data).toEqual([]);
  expect(request).toHaveBeenCalledTimes(1);
  rerender(true);
  await waitFor(() => expect(request).toHaveBeenCalledTimes(2));
});
