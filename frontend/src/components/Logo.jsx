import React from 'react';

/**
 * FITTRACK PRO Logo Component
 * Renders the official logo image with proper sizing.
 *
 * Props:
 *   size    - 'sm' | 'md' | 'lg'  (default: 'md')
 *   className - extra Tailwind classes
 */
const sizeMap = {
  sm: 'h-9',
  md: 'h-12',
  lg: 'h-14',
};

export default function Logo({ size = 'md', className = '' }) {
  const heightClass = sizeMap[size] ?? sizeMap.md;
  return (
    <img
      src="/images/logo.png"
      alt="FITTRACK PRO Logo"
      draggable={false}
      loading="eager"
      className={`${heightClass} w-auto object-contain transition-opacity hover:opacity-90 ${className}`}
    />
  );
}
