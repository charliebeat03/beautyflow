import React from 'react';
import { useTheme } from '../hooks/useTheme';
import { ThemeMode } from '../theme/ThemeContext';

interface ThemeToggleProps {
  size?: 'sm' | 'md' | 'lg';
  showLabel?: boolean;
}

/**
 * Componente para cambiar entre temas Light, Dark y System
 * 
 * Muestra un toggle o selector para cambiar el tema manualmente
 */
export default function ThemeToggle({ size = 'md', showLabel = true }: ThemeToggleProps) {
  const { theme, mode, setMode } = useTheme();

  const handleModeChange = (newMode: ThemeMode) => {
    setMode(newMode);
  };

  const modeEmoji = {
    LIGHT: '☀️',
    DARK: '🌙',
    SYSTEM: '⚙️'
  };

  const modeLabel = {
    LIGHT: 'Claro',
    DARK: 'Oscuro',
    SYSTEM: 'Sistema'
  };

  const sizeStyles = {
    sm: { fontSize: '14px', padding: '4px 8px', gap: '4px' },
    md: { fontSize: '16px', padding: '8px 12px', gap: '8px' },
    lg: { fontSize: '18px', padding: '12px 16px', gap: '12px' }
  };

  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: sizeStyles[size].gap,
        backgroundColor: theme.colors.card,
        border: `1px solid ${theme.colors.border}`,
        borderRadius: 8,
        padding: sizeStyles[size].padding,
        transition: `all ${theme.transition}`,
        cursor: 'pointer'
      }}
    >
      {(['LIGHT', 'DARK', 'SYSTEM'] as const).map((m) => (
        <button
          key={m}
          onClick={() => handleModeChange(m)}
          style={{
            background: mode === m ? theme.colors.primary : 'transparent',
            color: mode === m ? 'white' : theme.colors.textPrimary,
            border: 'none',
            borderRadius: 6,
            padding: '6px 10px',
            cursor: 'pointer',
            fontSize: sizeStyles[size].fontSize,
            fontWeight: mode === m ? 600 : 400,
            transition: `all ${theme.transition}`,
            display: 'flex',
            alignItems: 'center',
            gap: '4px',
            whiteSpace: 'nowrap'
          }}
          title={`Cambiar a ${modeLabel[m].toLowerCase()}`}
          aria-label={`Tema ${modeLabel[m]}`}
        >
          <span>{modeEmoji[m]}</span>
          {showLabel && <span>{modeLabel[m]}</span>}
        </button>
      ))}
    </div>
  );
}
