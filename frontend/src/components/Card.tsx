import React from 'react';
import { useTheme } from '../hooks/useTheme';

interface CardProps {
  children: React.ReactNode;
  onClick?: () => void;
  hoverable?: boolean;
  padding?: number;
  variant?: 'elevated' | 'outlined' | 'filled';
  style?: React.CSSProperties;
  className?: string;
}

export default function Card({
  children,
  onClick,
  hoverable = true,
  padding = 16,
  variant = 'elevated',
  style,
  className
}: CardProps) {
  const { theme } = useTheme();

  const baseStyles: React.CSSProperties = {
    borderRadius: 12,
    padding,
    transition: `all ${theme.transition}`,
    cursor: onClick ? 'pointer' : 'default'
  };

  const variantStyles: Record<string, React.CSSProperties> = {
    elevated: {
      ...baseStyles,
      backgroundColor: theme.colors.card,
      boxShadow: variant === 'elevated' 
        ? (theme.colors.background === '#FFF8FC'
          ? '0 2px 8px rgba(0, 0, 0, 0.1)'
          : '0 2px 8px rgba(0, 0, 0, 0.3)')
        : '0 2px 8px rgba(0, 0, 0, 0.1)',
      border: 'none'
    },
    outlined: {
      ...baseStyles,
      backgroundColor: 'transparent',
      border: `1px solid ${theme.colors.border}`,
      boxShadow: 'none'
    },
    filled: {
      ...baseStyles,
      backgroundColor: theme.colors.background,
      border: `1px solid ${theme.colors.border}`,
      boxShadow: 'none'
    }
  };

  const hoverClass = hoverable ? 'card-hoverable' : '';

  return (
    <div
      onClick={onClick}
      className={[className, hoverClass].filter(Boolean).join(' ')}
      style={{
        ...variantStyles[variant],
        ...style
      }}
    >
      {children}
    </div>
  );
}
