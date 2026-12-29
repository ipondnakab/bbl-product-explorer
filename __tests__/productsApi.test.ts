import { API_BASE_URL } from '@/src/config/api';
import { fetchProducts } from '@/src/features/products/api/productsApi';
import type { Product } from '@/src/types/product';

const product: Product = {
  id: 1,
  title: 'Canvas bag',
  price: 24.5,
  category: 'Accessories',
  description: 'A lightweight tote.',
  image: 'https://example.com/bag.jpg',
};

afterEach(() => {
  jest.restoreAllMocks();
});

describe('fetchProducts', () => {
  it('requests the catalog and forwards the cancellation signal', async () => {
    const { signal } = new AbortController();
    const request = jest
      .spyOn(globalThis, 'fetch')
      .mockResolvedValue(new Response(JSON.stringify([product])));

    await expect(fetchProducts(signal)).resolves.toEqual([product]);
    expect(request).toHaveBeenCalledWith(`${API_BASE_URL}/products`, { signal });
  });

  it.each(['[]', '', '  '])('handles an empty response %j', async (body) => {
    jest.spyOn(globalThis, 'fetch').mockResolvedValue(new Response(body));
    await expect(fetchProducts()).resolves.toEqual([]);
  });

  it('reports HTTP failures before parsing the body', async () => {
    jest.spyOn(globalThis, 'fetch').mockResolvedValue(new Response('Unavailable', { status: 503 }));
    await expect(fetchProducts()).rejects.toThrow('HTTP 503');
  });

  it('propagates network errors', async () => {
    const error = new TypeError('Network request failed');
    jest.spyOn(globalThis, 'fetch').mockRejectedValue(error);
    await expect(fetchProducts()).rejects.toBe(error);
  });

  it.each([[null], [{}], [[product, null]], [[{ ...product, price: '24.50' }]]])(
    'rejects invalid product data %j',
    async (data) => {
      jest.spyOn(globalThis, 'fetch').mockResolvedValue(new Response(JSON.stringify(data)));
      await expect(fetchProducts()).rejects.toThrow('Invalid product list');
    },
  );

  it('rejects malformed JSON', async () => {
    jest.spyOn(globalThis, 'fetch').mockResolvedValue(new Response('{'));
    await expect(fetchProducts()).rejects.toThrow(SyntaxError);
  });
});
