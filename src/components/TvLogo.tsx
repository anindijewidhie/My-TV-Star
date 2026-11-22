import React from 'react';

interface TvLogoProps {
  className?: string;
  size?: 'sm' | 'md' | 'lg' | 'xl' | 'giant';
  showLabel?: boolean;
}

export const TvLogo: React.FC<TvLogoProps> = ({
  className = '',
  size = 'md',
  showLabel = false,
}) => {
  const sizeClasses = {
    sm: 'w-8 h-8',
    md: 'w-10 h-10',
    lg: 'w-16 h-16',
    xl: 'w-24 h-24',
    giant: 'w-56 h-56 sm:w-72 sm:h-72 lg:w-80 lg:h-80',
  }[size];

  return (
    <div className={`relative flex flex-col items-center justify-center select-none ${className}`}>
      <div className={`relative ${sizeClasses} flex items-center justify-center`}>
        <svg
          viewBox="0 0 100 100"
          className="w-full h-full drop-shadow-sm"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          {/* Classic 90s CRT Bunny-Ear Antennae in Pentadic Fuchsia & Azure */}
          <line x1="34" y1="22" x2="18" y2="5" stroke="#0D0D12" strokeWidth="5.5" strokeLinecap="round" />
          <line x1="66" y1="22" x2="82" y2="5" stroke="#0D0D12" strokeWidth="5.5" strokeLinecap="round" />
          <circle cx="18" cy="5" r="4" fill="#FF00FF" stroke="#0D0D12" strokeWidth="1.5" />
          <circle cx="82" cy="5" r="4" fill="#2652FF" stroke="#0D0D12" strokeWidth="1.5" />

          {/* TV Outer Retro-Modern Casing in Pentadic Chartreuse */}
          <rect
            x="6"
            y="20"
            width="88"
            height="74"
            rx="14"
            fill="#99FF00"
            stroke="#0D0D12"
            strokeWidth="4"
          />

          {/* TV Screen Outer Bezel */}
          <rect
            x="12"
            y="26"
            width="58"
            height="62"
            rx="9"
            fill="#0D0D12"
            stroke="#0D0D12"
            strokeWidth="2.5"
          />

          {/* TV Screen Display */}
          <rect x="14.5" y="28.5" width="53" height="57" rx="7" fill="#161220" />

          {/* 90s CN Checkerboard + Pentadic Fuchsia Accent Tile strip */}
          <rect x="16" y="79" width="10" height="5" fill="#FFFFFF" />
          <rect x="26" y="79" width="10" height="5" fill="#0D0D12" />
          <rect x="36" y="79" width="10" height="5" fill="#FFFFFF" />
          <rect x="46" y="79" width="10" height="5" fill="#0D0D12" />
          <rect x="56" y="79" width="10" height="5" fill="#FF00FF" />

          {/* Side Channel Dial Panel */}
          <rect x="74" y="26" width="14" height="62" rx="4" fill="#FFFFFF" stroke="#0D0D12" strokeWidth="2.5" />
          <circle cx="81" cy="37" r="4" fill="#FF3300" stroke="#0D0D12" strokeWidth="1.8" />
          <circle cx="81" cy="50" r="4" fill="#00FF99" stroke="#0D0D12" strokeWidth="1.8" />

          {/* Crisp Speaker Grille */}
          <line x1="77" y1="64" x2="85" y2="64" stroke="#0D0D12" strokeWidth="2.2" strokeLinecap="round" />
          <line x1="77" y1="71" x2="85" y2="71" stroke="#0D0D12" strokeWidth="2.2" strokeLinecap="round" />
          <line x1="77" y1="78" x2="85" y2="78" stroke="#0D0D12" strokeWidth="2.2" strokeLinecap="round" />

          {/* Bold 'M' Broadcast Emblem in Pure Fuchsia */}
          <path
            d="M 20,74 L 20,35 L 41,61 L 62,35 L 62,74 L 52,74 L 52,50 L 41,63 L 30,50 L 30,74 Z"
            fill="#FF00FF"
            stroke="#FFFFFF"
            strokeWidth="2"
            strokeLinejoin="round"
          />

          {/* Modern Glass Reflection */}
          <path d="M 16,30 L 62,30 L 16,60 Z" fill="#FFFFFF" fillOpacity="0.14" />
        </svg>
      </div>

      {showLabel && (
        <span className="font-bebas text-2xl tracking-tight mt-1 text-center leading-none">
          MY TV <span className="text-[#C800C8] dark:text-[#FF4DFF]">STAR</span>
        </span>
      )}
    </div>
  );
};
