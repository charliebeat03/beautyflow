export type ThemeColors = {
  background: string;
  card: string;
  primary: string;
  secondary: string;
  textPrimary: string;
  textSecondary: string;
  border: string;
  success: string;
  warning: string;
  error: string;
};

export type Theme = {
  colors: ThemeColors;
  transition: string;
};

export const lightTheme: Theme = {
  colors: {
    background: '#FFF8FC',
    card: '#FFFFFF',
    primary: '#F06292',
    secondary: '#FFB6C1',
    textPrimary: '#2D2D2D',
    textSecondary: '#6B7280',
    border: '#E5E7EB',
    success: '#22C55E',
    warning: '#F59E0B',
    error: '#EF4444'
  },
  transition: '200ms'
};

export const darkTheme: Theme = {
  colors: {
    background: '#0F172A',
    card: '#1E293B',
    primary: '#EC4899',
    secondary: '#BE185D',
    textPrimary: '#F8FAFC',
    textSecondary: '#94A3B8',
    border: '#334155',
    success: '#22C55E',
    warning: '#F59E0B',
    error: '#EF4444'
  },
  transition: '200ms'
};

export const defaultTheme = 'SYSTEM';
