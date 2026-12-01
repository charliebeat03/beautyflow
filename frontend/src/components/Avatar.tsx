import React from 'react';
import { useTheme } from '../hooks/useTheme';

interface AvatarProps {
  src?: string;
  alt?: string;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  initials?: string;
  onClick?: () => void;
}

const sizeMap = {
  sm: { width: 32, height: 32, fontSize: 12 },
  md: { width: 48, height: 48, fontSize: 14 },
  lg: { width: 64, height: 64, fontSize: 16 },
  xl: { width: 96, height: 96, fontSize: 20 }
};

export default function Avatar({ src, alt, size = 'md', initials, onClick }: AvatarProps) {
  const { theme } = useTheme();
  const dimensions = sizeMap[size];

  const styles: React.CSSProperties = {
    width: dimensions.width,
    height: dimensions.height,
    borderRadius: '50%',
    backgroundColor: theme.colors.secondary,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontSize: dimensions.fontSize,
    fontWeight: 600,
    color: theme.colors.textPrimary,
    cursor: onClick ? 'pointer' : 'default',
    border: `2px solid ${theme.colors.border}`,
    overflow: 'hidden',
    transition: `all ${theme.transition}`
  };

  if (src) {
    return (
      <img className={onClick ? 'avatar-clickable' : undefined}
        src={src}
        alt={alt}
        onClick={onClick}
        style={{
          ...styles,
          objectFit: 'cover'
        }}
      />
    );
  }

  return (
    <div className={onClick ? 'avatar-clickable' : undefined} onClick={onClick} style={styles}>
      {initials}
    </div>
  );
}
