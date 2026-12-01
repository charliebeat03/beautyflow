import React, { createContext, useCallback, useEffect, useState } from 'react';
import { lightTheme, darkTheme, Theme } from './tokens';

export type ThemeMode = 'LIGHT' | 'DARK' | 'SYSTEM';

interface ThemeContextType {
  theme: Theme;
  mode: ThemeMode;
  setMode: (mode: ThemeMode) => void;
}

export const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

interface ThemeProviderProps {
  children: React.ReactNode;
  defaultMode?: ThemeMode;
}

/**
 * Detecta si el sistema tiene dark mode activado
 */
function getSystemPreference(): 'light' | 'dark' {
  if (typeof window === 'undefined') return 'light';
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

/**
 * Determina el tema actual según la lógica de jerarquía
 * Prioridad: Manual → Sistema → Hora
 */
function getActiveTheme(mode: ThemeMode): Theme {
  // Prioridad 1: Selección manual del usuario
  if (mode === 'LIGHT') return lightTheme;
  if (mode === 'DARK') return darkTheme;

  // Prioridad 2: Preferencia del sistema operativo
  if (mode === 'SYSTEM') {
    const systemPreference = getSystemPreference();
    if (systemPreference === 'dark') return darkTheme;
    return lightTheme;
  }

  return lightTheme;
}

/**
 * Calcula el tema automático según la hora
 * Light: 07:00 AM - 08:59 PM
 * Dark: 09:00 PM - 06:59 AM
 */
function getThemeByTime(): 'light' | 'dark' {
  const hour = new Date().getHours();
  // Modo claro de 7 AM a 20:59 (8:59 PM)
  if (hour >= 7 && hour < 21) {
    return 'light';
  }
  return 'dark';
}

export function ThemeProvider({
  children,
  defaultMode = 'SYSTEM'
}: ThemeProviderProps) {
  const [mode, setModeState] = useState<ThemeMode>(() => {
    // Recuperar preferencia guardada del localStorage
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('beautyflow-theme-mode') as ThemeMode;
      if (saved && ['LIGHT', 'DARK', 'SYSTEM'].includes(saved)) {
        return saved;
      }
    }
    return defaultMode;
  });

  const [theme, setTheme] = useState<Theme>(() => getActiveTheme(mode));

  // Actualizar tema cuando cambia el modo
  useEffect(() => {
    const newTheme = getActiveTheme(mode);
    setTheme(newTheme);
    if (typeof document !== 'undefined') {
      document.documentElement.dataset.theme = newTheme === darkTheme ? 'dark' : 'light';
      document.documentElement.style.colorScheme = newTheme === darkTheme ? 'dark' : 'light';
    }
    localStorage.setItem('beautyflow-theme-mode', mode);
  }, [mode]);

  // Escuchar cambios en prefers-color-scheme del sistema
  useEffect(() => {
    if (mode !== 'SYSTEM') return;

    const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
    const handler = (e: MediaQueryListEvent) => {
      const next = e.matches ? darkTheme : lightTheme;
      setTheme(next);
      document.documentElement.dataset.theme = next === darkTheme ? 'dark' : 'light';
      document.documentElement.style.colorScheme = next === darkTheme ? 'dark' : 'light';
    };

    mediaQuery.addEventListener('change', handler);
    return () => mediaQuery.removeEventListener('change', handler);
  }, [mode]);

  const setMode = useCallback((newMode: ThemeMode) => {
    setModeState(newMode);
  }, []);

  return (
    <ThemeContext.Provider value={{ theme, mode, setMode }}>
      {children}
    </ThemeContext.Provider>
  );
}
