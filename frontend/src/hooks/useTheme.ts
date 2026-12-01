import { useContext } from 'react';
import { ThemeContext, ThemeMode } from '../theme/ThemeContext';
import { Theme } from '../theme/tokens';

interface UseThemeReturn {
  theme: Theme;
  mode: ThemeMode;
  setMode: (mode: ThemeMode) => void;
}

/**
 * Hook para acceder al contexto de tema desde cualquier componente
 * 
 * Uso:
 * ```tsx
 * const { theme, mode, setMode } = useTheme();
 * 
 * // Cambiar a dark mode
 * setMode('DARK');
 * ```
 * 
 * @throws Error si se usa fuera del ThemeProvider
 */
export function useTheme(): UseThemeReturn {
  const context = useContext(ThemeContext);
  
  if (!context) {
    throw new Error(
      'useTheme() debe ser usado dentro de <ThemeProvider>. ' +
      'Asegúrate de envolver tu aplicación con ThemeProvider en App.tsx'
    );
  }
  
  return context;
}
