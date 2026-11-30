import React from 'react';

interface ShapeIconProps {
  type: string;
}

export const ShapeIcon: React.FC<ShapeIconProps> = ({ type }) => {
  switch (type) {
    case 'stickman':
      return (
        <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-blue-600">
          <circle cx="12" cy="5" r="3" />
          <path d="M12 8v8" />
          <path d="m8 11 4-1 4 1" />
          <path d="m9 20 3-4 3 4" />
        </svg>
      );
    case 'ellipse':
      return (
        <svg width="60" height="36" viewBox="0 0 60 36" fill="none" stroke="currentColor" strokeWidth="2" className="text-blue-600">
          <ellipse cx="30" cy="18" rx="26" ry="14" />
        </svg>
      );
    case 'rectangle':
      return (
        <svg width="60" height="36" viewBox="0 0 60 36" fill="none" stroke="currentColor" strokeWidth="2" className="text-blue-600">
          <rect x="5" y="6" width="50" height="24" rx="2" />
        </svg>
      );
    case 'arrow':
      return (
        <svg width="44" height="30" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-blue-600">
          <line x1="4" y1="12" x2="20" y2="12" />
          <polyline points="14 6 20 12 14 18" />
        </svg>
      );
    default:
      return null;
  }
};
