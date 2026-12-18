import { ColorPaletteStyle } from '../types/sipandu';

export interface MaterialColorScheme {
  primary: string;
  onPrimary: string;
  primaryContainer: string;
  onPrimaryContainer: string;
  secondary: string;
  secondaryContainer: string;
  tertiary: string;
  onTertiary: string;
  tertiaryContainer: string;
  onTertiaryContainer: string;
  background: string;
  surface: string;
  surfaceVariant: string;
  onBackground: string;
  onSurface: string;
  onSurfaceVariant: string;
  outlineVariant: string;
  error: string;
  errorContainer: string;
  onErrorContainer: string;
}

export const StatusColors = {
  pendingBg: '#FFF3E0',
  pendingText: '#E65100',
  inProgressBg: '#E1F5FE',
  inProgressText: '#0277BD',
  resolvedBg: '#E8F5E9',
  resolvedText: '#2E7D32',
  urgentBg: '#FFEBEE',
  urgentText: '#C62828',
};

export function getCustomColorScheme(
  palette: ColorPaletteStyle,
  darkTheme: boolean
): MaterialColorScheme {
  switch (palette) {
    case ColorPaletteStyle.MEDICAL_TEAL:
      return darkTheme
        ? {
            primary: '#4DD8EC',
            onPrimary: '#00363D',
            primaryContainer: '#004E58',
            onPrimaryContainer: '#97F0FF',
            secondary: '#B1CBD0',
            secondaryContainer: '#334B4F',
            tertiary: '#FFB95B',
            onTertiary: '#462A00',
            tertiaryContainer: '#6B4300',
            onTertiaryContainer: '#FFDDB4',
            background: '#0F1415',
            surface: '#141A1B',
            surfaceVariant: '#232C2E',
            onBackground: '#E1E3E4',
            onSurface: '#E1E3E4',
            onSurfaceVariant: '#9CA8AA',
            outlineVariant: '#334144',
            error: '#FFB4AB',
            errorContainer: '#93000A',
            onErrorContainer: '#FFDAD6',
          }
        : {
            primary: '#006874',
            onPrimary: '#FFFFFF',
            primaryContainer: '#97F0FF',
            onPrimaryContainer: '#001F24',
            secondary: '#4A6267',
            secondaryContainer: '#CCE8ED',
            tertiary: '#B57400',
            onTertiary: '#FFFFFF',
            tertiaryContainer: '#FFDDB4',
            onTertiaryContainer: '#3B2200',
            background: '#F7FAFA',
            surface: '#FFFFFF',
            surfaceVariant: '#E0E8EA',
            onBackground: '#191C1D',
            onSurface: '#191C1D',
            onSurfaceVariant: '#3F484A',
            outlineVariant: '#CBD5E1',
            error: '#BA1A1A',
            errorContainer: '#FFDAD6',
            onErrorContainer: '#410002',
          };

    case ColorPaletteStyle.ROYAL_BLUE:
      return darkTheme
        ? {
            primary: '#93C5FD',
            onPrimary: '#1E3A8A',
            primaryContainer: '#1D4ED8',
            onPrimaryContainer: '#DBEAFE',
            secondary: '#CBD5E1',
            secondaryContainer: '#334155',
            tertiary: '#FCA5A5',
            onTertiary: '#7F1D1D',
            tertiaryContainer: '#7F1D1D',
            onTertiaryContainer: '#FEE2E2',
            background: '#0F172A',
            surface: '#1E293B',
            surfaceVariant: '#334155',
            onBackground: '#F1F5F9',
            onSurface: '#F1F5F9',
            onSurfaceVariant: '#94A3B8',
            outlineVariant: '#334155',
            error: '#FCA5A5',
            errorContainer: '#7F1D1D',
            onErrorContainer: '#FEE2E2',
          }
        : {
            primary: '#1D4ED8',
            onPrimary: '#FFFFFF',
            primaryContainer: '#DBEAFE',
            onPrimaryContainer: '#1E3A8A',
            secondary: '#475569',
            secondaryContainer: '#E2E8F0',
            tertiary: '#DC2626',
            onTertiary: '#FFFFFF',
            tertiaryContainer: '#FEE2E2',
            onTertiaryContainer: '#7F1D1D',
            background: '#F8FAFC',
            surface: '#FFFFFF',
            surfaceVariant: '#E2E8F0',
            onBackground: '#0F172A',
            onSurface: '#0F172A',
            onSurfaceVariant: '#475569',
            outlineVariant: '#CBD5E1',
            error: '#DC2626',
            errorContainer: '#FEE2E2',
            onErrorContainer: '#7F1D1D',
          };

    case ColorPaletteStyle.EMERALD_GREEN:
      return darkTheme
        ? {
            primary: '#6EE7B7',
            onPrimary: '#064E3B',
            primaryContainer: '#047857',
            onPrimaryContainer: '#A7F3D0',
            secondary: '#CBD5E1',
            secondaryContainer: '#334155',
            tertiary: '#FDE047',
            onTertiary: '#713F12',
            tertiaryContainer: '#713F12',
            onTertiaryContainer: '#FEF3C7',
            background: '#06281E',
            surface: '#0B3A2C',
            surfaceVariant: '#134E3C',
            onBackground: '#ECFDF5',
            onSurface: '#ECFDF5',
            onSurfaceVariant: '#A7F3D0',
            outlineVariant: '#1B5E48',
            error: '#FCA5A5',
            errorContainer: '#7F1D1D',
            onErrorContainer: '#FEE2E2',
          }
        : {
            primary: '#059669',
            onPrimary: '#FFFFFF',
            primaryContainer: '#A7F3D0',
            onPrimaryContainer: '#064E3B',
            secondary: '#475569',
            secondaryContainer: '#E2E8F0',
            tertiary: '#D97706',
            onTertiary: '#FFFFFF',
            tertiaryContainer: '#FEF3C7',
            onTertiaryContainer: '#78350F',
            background: '#F0FDF4',
            surface: '#FFFFFF',
            surfaceVariant: '#DCFCE7',
            onBackground: '#064E3B',
            onSurface: '#064E3B',
            onSurfaceVariant: '#3F6255',
            outlineVariant: '#BBF7D0',
            error: '#DC2626',
            errorContainer: '#FEE2E2',
            onErrorContainer: '#7F1D1D',
          };

    case ColorPaletteStyle.SUNSET_ORANGE:
      return darkTheme
        ? {
            primary: '#FDBA74',
            onPrimary: '#7C2D12',
            primaryContainer: '#C2410C',
            onPrimaryContainer: '#FFEDD5',
            secondary: '#CBD5E1',
            secondaryContainer: '#334155',
            tertiary: '#67E8F9',
            onTertiary: '#164E63',
            tertiaryContainer: '#164E63',
            onTertiaryContainer: '#CFFAFE',
            background: '#1C1917',
            surface: '#292524',
            surfaceVariant: '#3F3A37',
            onBackground: '#FAFAF9',
            onSurface: '#FAFAF9',
            onSurfaceVariant: '#D6D3D1',
            outlineVariant: '#44403C',
            error: '#FCA5A5',
            errorContainer: '#7F1D1D',
            onErrorContainer: '#FEE2E2',
          }
        : {
            primary: '#EA580C',
            onPrimary: '#FFFFFF',
            primaryContainer: '#FFEDD5',
            onPrimaryContainer: '#7C2D12',
            secondary: '#57534E',
            secondaryContainer: '#E7E5E4',
            tertiary: '#0284C7',
            onTertiary: '#FFFFFF',
            tertiaryContainer: '#E0F2FE',
            onTertiaryContainer: '#0C4A6E',
            background: '#FFFBEB',
            surface: '#FFFFFF',
            surfaceVariant: '#FEF3C7',
            onBackground: '#1C1917',
            onSurface: '#1C1917',
            onSurfaceVariant: '#57534E',
            outlineVariant: '#FDE68A',
            error: '#DC2626',
            errorContainer: '#FEE2E2',
            onErrorContainer: '#7F1D1D',
          };

    case ColorPaletteStyle.PURPLE_VIOLET:
      return darkTheme
        ? {
            primary: '#D8B4FE',
            onPrimary: '#3B0764',
            primaryContainer: '#7C3AED',
            onPrimaryContainer: '#F3E8FF',
            secondary: '#CBD5E1',
            secondaryContainer: '#334155',
            tertiary: '#F472B6',
            onTertiary: '#831843',
            tertiaryContainer: '#831843',
            onTertiaryContainer: '#FCE7F3',
            background: '#0F071F',
            surface: '#1A102F',
            surfaceVariant: '#2B1B4D',
            onBackground: '#F3E8FF',
            onSurface: '#F3E8FF',
            onSurfaceVariant: '#C4B5FD',
            outlineVariant: '#3B256B',
            error: '#FCA5A5',
            errorContainer: '#7F1D1D',
            onErrorContainer: '#FEE2E2',
          }
        : {
            primary: '#7C3AED',
            onPrimary: '#FFFFFF',
            primaryContainer: '#EDE9FE',
            onPrimaryContainer: '#3B0764',
            secondary: '#64748B',
            secondaryContainer: '#F1F5F9',
            tertiary: '#DB2777',
            onTertiary: '#FFFFFF',
            tertiaryContainer: '#FCE7F3',
            onTertiaryContainer: '#831843',
            background: '#FAF5FF',
            surface: '#FFFFFF',
            surfaceVariant: '#EDE9FE',
            onBackground: '#3B0764',
            onSurface: '#3B0764',
            onSurfaceVariant: '#5B4B8A',
            outlineVariant: '#DDD6FE',
            error: '#DC2626',
            errorContainer: '#FEE2E2',
            onErrorContainer: '#7F1D1D',
          };
  }
}

export function applyThemeCssVars(scheme: MaterialColorScheme, darkTheme: boolean): void {
  const root = document.documentElement;
  root.style.setProperty('--md-primary', scheme.primary);
  root.style.setProperty('--md-on-primary', scheme.onPrimary);
  root.style.setProperty('--md-primary-container', scheme.primaryContainer);
  root.style.setProperty('--md-on-primary-container', scheme.onPrimaryContainer);
  root.style.setProperty('--md-secondary', scheme.secondary);
  root.style.setProperty('--md-secondary-container', scheme.secondaryContainer);
  root.style.setProperty('--md-tertiary', scheme.tertiary);
  root.style.setProperty('--md-on-tertiary', scheme.onTertiary);
  root.style.setProperty('--md-tertiary-container', scheme.tertiaryContainer);
  root.style.setProperty('--md-on-tertiary-container', scheme.onTertiaryContainer);
  root.style.setProperty('--md-background', scheme.background);
  root.style.setProperty('--md-surface', scheme.surface);
  root.style.setProperty('--md-surface-variant', scheme.surfaceVariant);
  root.style.setProperty('--md-on-background', scheme.onBackground);
  root.style.setProperty('--md-on-surface', scheme.onSurface);
  root.style.setProperty('--md-on-surface-variant', scheme.onSurfaceVariant);
  root.style.setProperty('--md-outline-variant', scheme.outlineVariant);
  root.style.setProperty('--md-error', scheme.error);
  root.style.setProperty('--md-error-container', scheme.errorContainer);
  root.style.setProperty('--md-on-error-container', scheme.onErrorContainer);
  root.dataset.theme = darkTheme ? 'dark' : 'light';
}
