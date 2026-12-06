import React from 'react';
import { SkoolzThemeSpec } from '../themes/skoolzThemes';

interface SkoolzCardProps {
  theme: SkoolzThemeSpec;
  children: React.ReactNode;
  className?: string;
  muted?: boolean;
  highlightBorder?: boolean;
  onClick?: () => void;
}

export const SkoolzCard: React.FC<SkoolzCardProps> = ({
  theme,
  children,
  className = '',
  muted = false,
  highlightBorder = false,
  onClick,
}) => {
  const baseStyle: React.CSSProperties = {
    backgroundColor: muted ? theme.surfaceMuted : theme.surface,
    borderColor: highlightBorder ? theme.accent : theme.border,
    color: theme.text,
  };

  if (onClick) {
    return (
      <button
        type="button"
        onClick={onClick}
        style={baseStyle}
        className={`w-full text-left rounded-2xl border p-4 backdrop-blur-md transition-all duration-200 hover:brightness-105 active:scale-[0.99] cursor-pointer shadow-lg ${className}`}
      >
        {children}
      </button>
    );
  }

  return (
    <div
      style={baseStyle}
      className={`rounded-2xl border p-4 backdrop-blur-md shadow-lg ${className}`}
    >
      {children}
    </div>
  );
};
