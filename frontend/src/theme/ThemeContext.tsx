import React, { createContext, useCallback, useEffect, useState } from 'react';
import { lightTheme, darkTheme, Theme } from './tokens';

export type ThemeMode = 'LIGHT' | 'DARK' | 'SYSTEM';
interface ThemeContextType { theme: Theme; mode: ThemeMode; setMode: (mode: ThemeMode) => void; }
export const ThemeContext = createContext<ThemeContextType | undefined>(undefined);
interface ThemeProviderProps { children: React.ReactNode; defaultMode?: ThemeMode; }

function readMode(fallback: ThemeMode): ThemeMode {
  if (typeof window === 'undefined') return fallback;
  try {
    const saved = window.localStorage.getItem('beautyflow-theme-mode');
    return saved === 'LIGHT' || saved === 'DARK' || saved === 'SYSTEM' ? saved : fallback;
  } catch {
    return fallback;
  }
}
function resolve(mode: ThemeMode): Theme {
  if (mode === 'LIGHT') return lightTheme;
  if (mode === 'DARK') return darkTheme;
  return window.matchMedia?.('(prefers-color-scheme: dark)').matches ? darkTheme : lightTheme;
}
function applyDocumentTheme(theme: Theme) {
  if (typeof document === 'undefined') return;
  const dark = theme === darkTheme;
  document.documentElement.classList.add('bf-theme-transitioning');
  document.documentElement.dataset.theme = dark ? 'dark' : 'light';
  document.documentElement.style.colorScheme = dark ? 'dark' : 'light';
  const meta = document.querySelector<HTMLMetaElement>('meta[name="theme-color"]');
  meta?.setAttribute('content', dark ? '#171319' : '#fbf8f6');
  window.setTimeout(() => document.documentElement.classList.remove('bf-theme-transitioning'), 520);
}

export function ThemeProvider({ children, defaultMode = 'SYSTEM' }: ThemeProviderProps) {
  const [mode, setModeState] = useState<ThemeMode>(() => readMode(defaultMode));
  const [theme, setTheme] = useState<Theme>(() => resolve(readMode(defaultMode)));

  useEffect(() => {
    const next = resolve(mode);
    setTheme(next);
    applyDocumentTheme(next);
    try { window.localStorage.setItem('beautyflow-theme-mode', mode); } catch { /* El tema sigue funcionando aunque el almacenamiento esté bloqueado. */ }
  }, [mode]);

  useEffect(() => {
    if (mode !== 'SYSTEM') return;
    const media = window.matchMedia('(prefers-color-scheme: dark)');
    const update = () => {
      const next = media.matches ? darkTheme : lightTheme;
      setTheme(next);
      applyDocumentTheme(next);
    };
    media.addEventListener('change', update);
    return () => media.removeEventListener('change', update);
  }, [mode]);

  const setMode = useCallback((next: ThemeMode) => setModeState(next), []);
  return <ThemeContext.Provider value={{ theme, mode, setMode }}>{children}</ThemeContext.Provider>;
}
