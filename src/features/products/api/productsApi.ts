import { API_BASE_URL } from '@/src/config/api';
import type { Product } from '@/src/types/product';

function isProduct(value: unknown): value is Product {
  if (typeof value !== 'object' || value === null) return false;

  const product = value as Record<string, unknown>;
  return (
    Number.isSafeInteger(product.id) &&
    typeof product.title === 'string' &&
    Number.isFinite(product.price) &&
    typeof product.description === 'string' &&
    typeof product.category === 'string' &&
    typeof product.image === 'string'
  );
}

export async function fetchProducts(signal?: AbortSignal): Promise<Product[]> {
  const response = await fetch(`${API_BASE_URL}/products`, { signal });
  if (!response.ok) {
    throw new Error(`Failed to load products (HTTP ${response.status})`);
  }

  const body = await response.text();
  if (!body.trim()) return [];

  const products: unknown = JSON.parse(body);
  if (!Array.isArray(products) || !products.every(isProduct)) {
    throw new Error('Invalid product list');
  }

  return products;
}
