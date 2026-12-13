// One design system, derived from the reference: cool mist, slate ink, frosted glass.
export const color = {
  mist: '#E6ECF0',
  veil: 'rgba(240,245,248,0.62)',
  glass: 'rgba(255,255,255,0.52)',
  glassStrong: 'rgba(255,255,255,0.78)',
  edge: 'rgba(255,255,255,0.85)',
  ink: '#16232F',
  inkSoft: '#4B6072',
  slate: '#2E5A70',
  onSlate: '#F4F8FA',
  hair: 'rgba(22,35,47,0.10)',
};
export const space = { xs: 4, sm: 8, md: 12, lg: 16, xl: 24, xxl: 32 };
export const radius = { card: 28, tile: 16, pill: 999 };
export const font = { light: 'Manrope_300Light', medium: 'Manrope_500Medium', bold: 'Manrope_700Bold' };
export const type = {
  display: { fontFamily: font.light, fontSize: 34, lineHeight: 40, letterSpacing: -0.8, color: color.ink },
  title: { fontFamily: font.medium, fontSize: 17, lineHeight: 24, color: color.ink },
  body: { fontFamily: font.medium, fontSize: 15, lineHeight: 22, color: color.inkSoft },
  meta: { fontFamily: font.medium, fontSize: 13, lineHeight: 18, color: color.inkSoft, fontVariant: ['tabular-nums'] as const },
};
export const motion = { press: 120, small: 180 };
