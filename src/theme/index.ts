export const colors = {
  background: '#F1F1F5',
  surface: '#FFFFFF',
  text: '#17171C',
  muted: '#686871',
  primary: '#1B1B20',
  border: '#DFDFE6',
  favorite: '#D92D3A',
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

export const radius = { sm: 8, md: 12, lg: 16, xl: 22, sheet: 30 } as const;

export const typography = {
  heading: { fontSize: 32, fontWeight: '800', letterSpacing: -1 },
  title: { fontSize: 24, fontWeight: '700', lineHeight: 31 },
  section: { fontSize: 18, fontWeight: '700' },
  body: { fontSize: 16, lineHeight: 24 },
  label: { fontSize: 16, fontWeight: '600', lineHeight: 22 },
  secondary: { fontSize: 15, fontWeight: '500' },
  caption: { fontSize: 12, fontWeight: '600', letterSpacing: 1, textTransform: 'uppercase' },
  price: { fontSize: 26, fontWeight: '700' },
  screenTitle: { fontSize: 18, fontWeight: '700', letterSpacing: -0.5 },
  summary: { fontSize: 25, fontWeight: '800', lineHeight: 28, letterSpacing: -0.8 },
  cardTitle: { fontSize: 15, fontWeight: '700', lineHeight: 19, letterSpacing: -0.3 },
  cardCategory: { fontSize: 12, lineHeight: 16 },
  cardPrice: { fontSize: 17, fontWeight: '800', lineHeight: 24, letterSpacing: -0.4 },
  input: { fontSize: 15 },
  labelSmall: { fontSize: 14, fontWeight: '600' },
  note: { fontSize: 13 },
  icon: { fontSize: 26, lineHeight: 30 },
  iconSmall: { fontSize: 21, lineHeight: 25 },
  iconClear: { fontSize: 22 },
} as const;

export const opacity = { pressed: 0.65 } as const;

export const minTouchTarget = 48;
