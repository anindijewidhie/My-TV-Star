import React from 'react';

interface FourColorBarProps {
  /** Height Tailwind class, e.g. 'h-1.5', 'h-2', 'h-2.5' */
  heightClass?: string;
  className?: string;
}

/**
 * Shared 4-Color Square Color Theory Bar
 * Renders four exact equal-width segments (#FF00FF · #FF8000 · #00E038 · #0080FF)
 * edge-to-edge across every screen size (mobile, tablet, desktop, and ultrawide).
 */
export const FourColorBar: React.FC<FourColorBarProps> = ({
  heightClass = 'h-2',
  className = '',
}) => (
  <div
    className={`w-full ${heightClass} grid grid-cols-4 shrink-0 overflow-hidden ${className}`}
    aria-hidden="true"
  >
    <div className="h-full bg-[#FF00FF]" />
    <div className="h-full bg-[#FF8000]" />
    <div className="h-full bg-[#00E038]" />
    <div className="h-full bg-[#0080FF]" />
  </div>
);
