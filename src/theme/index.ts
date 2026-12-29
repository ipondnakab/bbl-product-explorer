export const colors = {
  background: '#F3F6FB',
  surface: '#FFFFFF',
  text: '#14243C',
  muted: '#53647C',
  primary: '#174CC4',
  border: '#DFE6F0',
  favorite: '#C42D57',
  error: '#A32D28',
};

export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
  xxxl: 32,
} as const;

export const radius = { sm: 8, md: 12, lg: 16 } as const;

export const typography = {
  heading: { fontSize: 32, fontWeight: '800', letterSpacing: -1 },
  title: { fontSize: 24, fontWeight: '700', lineHeight: 31 },
  section: { fontSize: 18, fontWeight: '700' },
  body: { fontSize: 16, lineHeight: 24 },
  label: { fontSize: 16, fontWeight: '600', lineHeight: 22 },
  secondary: { fontSize: 15, fontWeight: '500' },
  caption: { fontSize: 12, fontWeight: '600', letterSpacing: 1, textTransform: 'uppercase' },
  price: { fontSize: 26, fontWeight: '700' },
} as const;

export const minTouchTarget = 48;
