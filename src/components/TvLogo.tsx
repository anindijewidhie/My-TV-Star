import React from 'react';

export type SisterGameVariant = 'mytvstar' | 'mypartyworld';

interface TvLogoProps {
  className?: string;
  size?: 'sm' | 'md' | 'lg' | 'xl' | 'giant';
  variant?: SisterGameVariant;
  layout?: 'badge' | 'lockup' | 'stacked';
  showLabel?: boolean;
  onDark?: boolean;
}

/**
 * Twin Sister-Game Franchise Emblem & Wordmark
 * My TV Star closely mirrors My Party World: identical glossy rounded-squircle crest,
 * shared Tangerine -> Magenta -> Cerulean outer gradient, same 4-point celebration star
 * with twin confetti dots, equal 4-color bottom bar, and identical Fredoka wordmark style.
 */
export const TvLogo: React.FC<TvLogoProps> = ({
  className = '',
  size = 'md',
  variant = 'mytvstar',
  layout = 'badge',
  showLabel = false,
  onDark = false,
}) => {
  const isParty = variant === 'mypartyworld';

  const sizeClasses = {
    sm: 'w-8 h-8',
    md: 'w-10 h-10',
    lg: 'w-14 h-14',
    xl: 'w-20 h-20',
    giant: 'w-44 h-44 sm:w-56 sm:h-56 lg:w-64 lg:h-64',
  }[size];

  const wordmarkSize = {
    sm: 'text-base sm:text-lg',
    md: 'text-xl sm:text-2xl',
    lg: 'text-2xl sm:text-3xl',
    xl: 'text-3xl sm:text-4xl',
    giant: 'text-4xl sm:text-6xl',
  }[size];

  const kickerSize = {
    sm: 'text-[9px]',
    md: 'text-[10px]',
    lg: 'text-[11px]',
    xl: 'text-xs',
    giant: 'text-sm',
  }[size];

  const gradId = isParty ? 'mpw-twin-grad' : 'mtvs-twin-grad';
  const innerGradId = isParty ? 'mpw-twin-inner' : 'mtvs-twin-inner';
  const ribbonClipId = `${gradId}-ribbon`;

  const crestSvg = (
    <div className={`relative ${sizeClasses} shrink-0 flex items-center justify-center`}>
      <svg
        viewBox="0 0 100 100"
        className="w-full h-full drop-shadow-[0_4px_10px_rgba(13,13,18,0.22)]"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
      >
        <defs>
          {/* Identical outer crest gradient across both sister games */}
          <linearGradient id={gradId} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#FF8000" />
            <stop offset="50%" stopColor="#FF00FF" />
            <stop offset="100%" stopColor="#0068D6" />
          </linearGradient>

          {/* Identical deep midnight inner screen gradient */}
          <linearGradient id={innerGradId} x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#261340" />
            <stop offset="100%" stopColor="#0F1836" />
          </linearGradient>

          <clipPath id={ribbonClipId}>
            <rect x="21" y="77" width="58" height="6" rx="3" />
          </clipPath>
        </defs>

        {/* Shared Twin Top Tips */}
        <line x1="34" y1="22" x2="20" y2="7" stroke="#0D0D12" strokeWidth="6" strokeLinecap="round" />
        <line x1="66" y1="22" x2="80" y2="7" stroke="#0D0D12" strokeWidth="6" strokeLinecap="round" />
        <circle
          cx="20"
          cy="7"
          r="5.5"
          fill={isParty ? '#00E038' : '#FF00FF'}
          stroke="#0D0D12"
          strokeWidth="2.5"
        />
        <circle
          cx="80"
          cy="7"
          r="5.5"
          fill={isParty ? '#FF8000' : '#00E038'}
          stroke="#0D0D12"
          strokeWidth="2.5"
        />

        {/* Shared Rounded-Squircle Outer Crest Shell */}
        <rect
          x="8"
          y="19"
          width="84"
          height="74"
          rx="22"
          fill={`url(#${gradId})`}
          stroke="#0D0D12"
          strokeWidth="4.5"
        />

        {/* Shared Crisp White Inner Rim */}
        <rect
          x="14"
          y="25"
          width="72"
          height="62"
          rx="16"
          fill={`url(#${innerGradId})`}
          stroke="#FFFFFF"
          strokeWidth="2.5"
        />

        {/* Shared Equal 4-Color Square Color Theory Bottom Bar */}
        <g clipPath={`url(#${ribbonClipId})`}>
          <rect x="21" y="77" width="14.5" height="6" fill="#FF00FF" />
          <rect x="35.5" y="77" width="14.5" height="6" fill="#FF8000" />
          <rect x="50" y="77" width="14.5" height="6" fill="#00E038" />
          <rect x="64.5" y="77" width="14.5" height="6" fill="#0080FF" />
        </g>

        {/* Shared Iconic 4-Point Celebration Star & Flanking Confetti Dots */}
        <g>
          <path
            d="M50 31 L56.5 44.5 L71 51 L56.5 57.5 L50 71 L43.5 57.5 L29 51 L43.5 44.5 Z"
            fill={isParty ? '#FF8000' : '#FF00FF'}
            stroke="#FFFFFF"
            strokeWidth="2.5"
            strokeLinejoin="round"
          />
          {isParty ? (
            <>
              <circle cx="50" cy="51" r="6" fill="#00E038" stroke="#0D0D12" strokeWidth="2" />
              <circle cx="29" cy="36" r="3.2" fill="#FF00FF" />
              <circle cx="71" cy="36" r="3.2" fill="#0080FF" />
            </>
          ) : (
            <>
              <circle cx="50" cy="51" r="6.5" fill="#FF8000" stroke="#0D0D12" strokeWidth="2" />
              <path d="M48.2 47.7 L53.4 51 L48.2 54.3 Z" fill="#FFFFFF" />
              <circle cx="29" cy="36" r="3.2" fill="#00E038" />
              <circle cx="71" cy="36" r="3.2" fill="#0080FF" />
            </>
          )}
        </g>

        {/* Shared Top Glossy Arc Reflection */}
        <path
          d="M22 33 C36 27, 64 27, 78 33"
          stroke="#FFFFFF"
          strokeOpacity="0.45"
          strokeWidth="3.5"
          strokeLinecap="round"
        />
      </svg>
    </div>
  );

  const wordmark = (
    <div className="flex flex-col leading-none select-none min-w-0">
      <span
        className={`font-brand font-bold uppercase tracking-[0.22em] ${kickerSize} ${
          onDark ? 'text-white/85' : 'text-[#0D0D12]/65 dark:text-white/75'
        }`}
      >
        MY
      </span>
      <span
        className={`font-brand font-bold uppercase tracking-tight leading-[0.9] sister-wordmark-shadow ${wordmarkSize} ${
          onDark ? 'text-white' : 'text-[#0D0D12] dark:text-white'
        }`}
      >
        {isParty ? (
          <>
            PARTY{' '}
            <span className={onDark ? 'text-[#FF9E3D]' : 'text-[#C25600] dark:text-[#FF9E3D]'}>
              WORLD
            </span>
          </>
        ) : (
          <>
            TV{' '}
            <span className={onDark ? 'text-[#FF9E3D]' : 'text-[#C25600] dark:text-[#FF9E3D]'}>
              STAR
            </span>
          </>
        )}
      </span>
    </div>
  );

  if (layout === 'lockup') {
    return (
      <div className={`inline-flex items-center gap-2.5 sm:gap-3 whitespace-nowrap ${className}`}>
        {crestSvg}
        {wordmark}
      </div>
    );
  }

  if (layout === 'stacked' || showLabel) {
    return (
      <div className={`inline-flex flex-col items-center justify-center gap-1.5 text-center ${className}`}>
        {crestSvg}
        <div className="leading-none">
          <span
            className={`font-brand font-bold uppercase tracking-tight ${wordmarkSize} ${
              onDark ? 'text-white' : 'text-[#0D0D12] dark:text-white'
            }`}
          >
            {isParty ? 'MY PARTY ' : 'MY TV '}
            <span className={onDark ? 'text-[#FF9E3D]' : 'text-[#C25600] dark:text-[#FF9E3D]'}>
              {isParty ? 'WORLD' : 'STAR'}
            </span>
          </span>
        </div>
      </div>
    );
  }

  return (
    <div className={`relative inline-flex items-center justify-center select-none ${className}`}>
      {crestSvg}
    </div>
  );
};
