import React from 'react';
import { useTheme } from '../hooks/useTheme';
import { ThemeMode } from '../theme/ThemeContext';
import Icon from './Icon';

interface ThemeToggleProps {
  size?: 'sm' | 'md' | 'lg';
  showLabel?: boolean;
}

const modes: { value: ThemeMode; label: string; icon: 'sun' | 'moon' | 'monitor' }[] = [
  { value: 'LIGHT', label: 'Claro', icon: 'sun' },
  { value: 'DARK', label: 'Oscuro', icon: 'moon' },
  { value: 'SYSTEM', label: 'Sistema', icon: 'monitor' }
];

export default function ThemeToggle({ size = 'md', showLabel = true }: ThemeToggleProps) {
  const { mode, setMode } = useTheme();
  const compact = size === 'sm';
  return (
    <div className={`bf-theme-control bf-theme-control-${size}`} role="group" aria-label="Apariencia">
      {modes.map((item) => (
        <button
          key={item.value}
          type="button"
          className={`bf-theme-option${mode === item.value ? ' is-active' : ''}`}
          onClick={() => setMode(item.value)}
          aria-pressed={mode === item.value}
          aria-label={`Tema ${item.label}`}
          title={`Tema ${item.label}`}
        >
          <Icon name={item.icon} size={compact ? 15 : 17} strokeWidth={1.9} />
          {showLabel && <span>{item.label}</span>}
        </button>
      ))}
    </div>
  );
}
