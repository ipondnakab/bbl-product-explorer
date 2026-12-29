import { resolveApiBaseUrl } from '@/src/config/api';

describe('resolveApiBaseUrl', () => {
  it.each([undefined, '', '  '])('defaults to Fake Store for %j', (url) => {
    expect(resolveApiBaseUrl(url)).toBe('https://fakestoreapi.com');
  });

  it('preserves configured paths and removes trailing slashes', () => {
    expect(resolveApiBaseUrl(' https://example.com/api/ ')).toBe('https://example.com/api');
  });
});
