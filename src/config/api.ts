export function resolveApiBaseUrl(url?: string) {
  return url?.trim().replace(/\/+$/, '') || 'https://fakestoreapi.com';
}

export const API_BASE_URL = resolveApiBaseUrl(process.env.EXPO_PUBLIC_API_URL);
