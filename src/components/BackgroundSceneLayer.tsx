import React, { useId } from 'react';
import { adjustHex } from '../utils/colorUtils';

interface BackgroundSceneLayerProps {
  styleName?: string;
  primaryHex: string;
  secondaryHex: string;
  className?: string;
}

export const BackgroundSceneLayer: React.FC<BackgroundSceneLayerProps> = ({
  styleName = 'Townsville UPA Starburst',
  primaryHex,
  secondaryHex,
  className = '',
}) => {
  const uid = useId().replace(/:/g, '');
  const style = styleName || 'Townsville UPA Starburst';
  const brightHex = adjustHex(primaryHex, 34);
  const darkHex = adjustHex(primaryHex, -46);

  return (
    <div
      className={`absolute inset-0 pointer-events-none overflow-hidden ${className}`}
      style={{
        background:
          style === 'Solid Studio Clean'
            ? `linear-gradient(160deg, ${brightHex} 0%, ${primaryHex} 58%, ${darkHex} 100%)`
            : `radial-gradient(circle at 50% 35%, ${brightHex} 0%, ${primaryHex} 55%, ${darkHex} 100%)`,
      }}
    >
      <svg
        viewBox="0 0 220 330"
        className="w-full h-full"
        preserveAspectRatio="xMidYMid slice"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <pattern
            id={`halftone-${uid}`}
            width="16"
            height="16"
            patternUnits="userSpaceOnUse"
          >
            <circle cx="4" cy="4" r="2.8" fill={secondaryHex} opacity="0.34" />
            <circle cx="12" cy="12" r="2.8" fill="#FFFFFF" opacity="0.24" />
          </pattern>
          <pattern
            id={`checker-${uid}`}
            width="28"
            height="28"
            patternUnits="userSpaceOnUse"
          >
            <rect width="14" height="14" fill={secondaryHex} opacity="0.36" />
            <rect x="14" y="14" width="14" height="14" fill={secondaryHex} opacity="0.36" />
          </pattern>
          <linearGradient id={`sunset-${uid}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={primaryHex} />
            <stop offset="62%" stopColor={secondaryHex} />
            <stop offset="100%" stopColor="#0D0D12" />
          </linearGradient>
        </defs>

        {style === 'Townsville City Skyline' && (
          <g>
            <circle cx="168" cy="64" r="28" fill={secondaryHex} opacity="0.88" stroke="#0D0D12" strokeWidth="2.5" />
            <path
              d="M0,330 L0,210 L26,210 L26,162 L58,162 L58,200 L82,200 L82,126 L124,126 L124,186 L146,186 L146,146 L184,146 L184,202 L220,202 L220,330 Z"
              fill="#0D0D12"
              opacity="0.72"
            />
            {[92, 108, 154, 168, 36].map((wx, idx) => (
              <g key={wx} fill={secondaryHex} opacity="0.8">
                <rect x={wx} y={145 + (idx % 3) * 18} width="6" height="8" rx="1" />
                <rect x={wx} y={168 + (idx % 2) * 16} width="6" height="8" rx="1" />
                <rect x={wx + 8} y={190} width="6" height="8" rx="1" />
              </g>
            ))}
          </g>
        )}

        {style === 'Powerpuff Heart & Sparkles' && (
          <g>
            <path
              d="M110,270 C40,218 14,164 14,116 C14,76 46,48 80,48 C96,48 106,58 110,68 C114,58 124,48 140,48 C174,48 206,76 206,116 C206,164 180,218 110,270 Z"
              fill={secondaryHex}
              opacity="0.34"
              stroke="#FFFFFF"
              strokeWidth="3"
            />
            {[
              [34, 52, 12],
              [184, 58, 10],
              [38, 258, 11],
              [182, 248, 13],
            ].map(([sx, sy, sr], idx) => (
              <polygon
                key={idx}
                points={`${sx},${sy - sr} ${sx + sr * 0.28},${sy - sr * 0.28} ${sx + sr},${sy} ${sx + sr * 0.28},${sy + sr * 0.28} ${sx},${sy + sr} ${sx - sr * 0.28},${sy + sr * 0.28} ${sx - sr},${sy} ${sx - sr * 0.28},${sy - sr * 0.28}`}
                fill="#FFFFFF"
                opacity="0.72"
              />
            ))}
          </g>
        )}

        {style === 'Dexter Secret Laboratory' && (
          <g>
            <g stroke={secondaryHex} strokeWidth="1.5" opacity="0.35">
              {[40, 80, 120, 160, 200].map((x) => (
                <line key={x} x1={x} y1="0" x2={x} y2="330" />
              ))}
              {[55, 110, 165, 220, 275].map((y) => (
                <line key={y} x1="0" y1={y} x2="220" y2={y} />
              ))}
            </g>
            <rect x="18" y="218" width="44" height="72" rx="6" fill="#0D0D12" opacity="0.65" stroke={secondaryHex} strokeWidth="2.5" />
            <circle cx="40" cy="242" r="12" fill={secondaryHex} opacity="0.7" />
            <rect x="162" y="205" width="40" height="85" rx="6" fill="#0D0D12" opacity="0.65" stroke="#2EE652" strokeWidth="2.5" />
            <path d="M168,256 Q182,240 196,256 L196,282 L168,282 Z" fill="#2EE652" opacity="0.75" />
            <circle cx="182" cy="230" r="4" fill="#FFFFFF" opacity="0.8" />
          </g>
        )}

        {style === 'Prime-Time TV Studio Set' && (
          <g>
            {/* Spotlights */}
            <polygon points="34,0 0,0 78,295 140,295" fill={secondaryHex} opacity="0.2" />
            <polygon points="186,0 220,0 142,295 80,295" fill="#FFFFFF" opacity="0.18" />
            {/* Studio Stage Floor */}
            <ellipse cx="110" cy="306" rx="108" ry="26" fill={secondaryHex} opacity="0.45" stroke="#0D0D12" strokeWidth="2.5" />
            <path d="M0,0 Q26,80 18,330 L0,330 Z" fill="#0D0D12" opacity="0.48" />
            <path d="M220,0 Q194,80 202,330 L220,330 Z" fill="#0D0D12" opacity="0.48" />
          </g>
        )}

        {style === 'Halftone Pop-Art Comic' && (
          <g>
            <rect width="220" height="330" fill={`url(#halftone-${uid})`} />
            <polygon points="110,160 0,30 0,70" fill={secondaryHex} opacity="0.4" />
            <polygon points="110,160 220,25 220,65" fill="#FFFFFF" opacity="0.32" />
            <polygon points="110,160 0,255 0,295" fill="#FFFFFF" opacity="0.28" />
            <polygon points="110,160 220,255 220,295" fill={secondaryHex} opacity="0.4" />
          </g>
        )}

        {style === 'Cyberpunk Neon Grid' && (
          <g>
            <circle cx="110" cy="148" r="64" fill={secondaryHex} opacity="0.75" />
            <g fill={primaryHex} opacity="0.7">
              <rect x="40" y="154" width="140" height="5" />
              <rect x="40" y="166" width="140" height="6" />
              <rect x="40" y="180" width="140" height="8" />
            </g>
            <rect x="0" y="206" width="220" height="124" fill="#090A14" opacity="0.82" />
            <g stroke={secondaryHex} strokeWidth="1.8" opacity="0.75">
              {[-60, 0, 55, 110, 165, 220, 280].map((gx) => (
                <line key={gx} x1="110" y1="206" x2={gx} y2="330" />
              ))}
              {[222, 242, 268, 298].map((gy) => (
                <line key={gy} x1="0" y1={gy} x2="220" y2={gy} />
              ))}
            </g>
          </g>
        )}

        {style === 'Hollywood Red Carpet' && (
          <g>
            <polygon points="56,220 164,220 220,330 0,330" fill={secondaryHex} opacity="0.82" stroke="#0D0D12" strokeWidth="2.5" />
            <line x1="20" y1="220" x2="20" y2="275" stroke="#FFD400" strokeWidth="4" />
            <circle cx="20" cy="218" r="5" fill="#FFD400" stroke="#0D0D12" strokeWidth="2" />
            <line x1="200" y1="220" x2="200" y2="275" stroke="#FFD400" strokeWidth="4" />
            <circle cx="200" cy="218" r="5" fill="#FFD400" stroke="#0D0D12" strokeWidth="2" />
            <path d="M20,224 Q110,248 200,224" fill="none" stroke="#FFD400" strokeWidth="3.5" />
            {[
              [42, 62],
              [178, 72],
              [62, 134],
            ].map(([fx, fy], idx) => (
              <circle key={idx} cx={fx} cy={fy} r="10" fill="#FFFFFF" opacity="0.4" />
            ))}
          </g>
        )}

        {style === 'Outer Space Cosmic Nebula' && (
          <g>
            <circle cx="48" cy="76" r="24" fill={secondaryHex} opacity="0.82" stroke="#0D0D12" strokeWidth="2.5" />
            <ellipse cx="48" cy="76" rx="38" ry="8" transform="rotate(-18 48 76)" fill="none" stroke="#FFFFFF" strokeWidth="3" opacity="0.85" />
            <circle cx="176" cy="112" r="14" fill="#FFFFFF" opacity="0.32" />
            {[
              [26, 26],
              [136, 44],
              [190, 56],
              [28, 186],
              [188, 224],
              [82, 34],
              [158, 276],
            ].map(([sx, sy], i) => (
              <circle key={i} cx={sx} cy={sy} r={i % 2 === 0 ? 2.5 : 1.8} fill="#FFFFFF" opacity="0.85" />
            ))}
          </g>
        )}

        {style === 'Tropical Sunset Beach' && (
          <g>
            <rect width="220" height="330" fill={`url(#sunset-${uid})`} />
            <circle cx="110" cy="166" r="54" fill="#FFD400" opacity="0.85" />
            <rect x="0" y="218" width="220" height="46" fill="#00B8FF" opacity="0.55" />
            <path d="M0,260 Q110,246 220,264 L220,330 L0,330 Z" fill="#FDE68A" opacity="0.85" />
            <path d="M18,270 Q28,160 12,92" fill="none" stroke="#0D0D12" strokeWidth="6" strokeLinecap="round" />
            <path d="M12,92 Q-8,78 -14,104 M12,92 Q36,74 44,98 M12,92 Q32,108 38,128" fill="none" stroke="#0D0D12" strokeWidth="4" strokeLinecap="round" />
          </g>
        )}

        {style === 'Snowy Alpine Peaks' && (
          <g>
            <polygon points="-10,275 56,120 122,275" fill={secondaryHex} opacity="0.72" stroke="#0D0D12" strokeWidth="2.5" />
            <polygon points="36,166 56,120 76,166 64,158 56,168 48,158" fill="#FFFFFF" />
            <polygon points="88,275 162,102 232,275" fill={adjustHex(secondaryHex, -22)} opacity="0.78" stroke="#0D0D12" strokeWidth="2.5" />
            <polygon points="136,162 162,102 188,162 174,152 162,164 149,152" fill="#FFFFFF" />
            {[
              [28, 52],
              [92, 74],
              [142, 42],
              [194, 76],
              [44, 210],
              [184, 202],
            ].map(([fx, fy], i) => (
              <circle key={i} cx={fx} cy={fy} r="3" fill="#FFFFFF" opacity="0.85" />
            ))}
          </g>
        )}

        {style === 'Sakura Cherry Blossom' && (
          <g>
            <circle cx="110" cy="140" r="68" fill={secondaryHex} opacity="0.45" />
            <path d="M0,44 Q64,62 108,36" fill="none" stroke="#4A2C2A" strokeWidth="6" strokeLinecap="round" />
            {[
              [48, 54],
              [82, 44],
              [154, 72],
              [34, 152],
              [182, 198],
              [62, 248],
            ].map(([px, py], i) => (
              <ellipse
                key={i}
                cx={px}
                cy={py}
                rx="6"
                ry="3.6"
                transform={`rotate(${i * 35} ${px} ${py})`}
                fill="#FFFFFF"
                opacity="0.82"
              />
            ))}
          </g>
        )}

        {style === 'Retro 90s Memphis Geometry' && (
          <g>
            <polygon points="24,42 52,26 48,58" fill={secondaryHex} opacity="0.75" stroke="#0D0D12" strokeWidth="2.5" />
            <circle cx="178" cy="54" r="18" fill="none" stroke="#FFFFFF" strokeWidth="5" opacity="0.65" />
            <path d="M16,170 L32,158 L44,174 L60,162" fill="none" stroke={secondaryHex} strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" opacity="0.8" />
            <path d="M156,220 L172,208 L184,224 L200,212" fill="none" stroke="#FFFFFF" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" opacity="0.7" />
            <rect x="26" y="254" width="22" height="22" transform="rotate(20 37 265)" fill={secondaryHex} opacity="0.65" stroke="#0D0D12" strokeWidth="2.5" />
          </g>
        )}

        {style === 'Haunted Spooky Manor' && (
          <g>
            <circle cx="164" cy="68" r="34" fill={secondaryHex} opacity="0.88" />
            <path d="M0,330 L0,224 L42,224 L42,172 L66,136 L90,172 L90,224 L140,224 L140,180 L176,144 L212,180 L212,224 L220,224 L220,330 Z" fill="#0D0D12" opacity="0.72" />
            <rect x="60" y="182" width="12" height="16" rx="6" fill={secondaryHex} opacity="0.85" />
            <rect x="170" y="192" width="12" height="16" rx="6" fill={secondaryHex} opacity="0.85" />
          </g>
        )}

        {style === 'Classic Checkerboard Stage' && (
          <rect width="220" height="330" fill={`url(#checker-${uid})`} />
        )}

        {style === 'Townsville UPA Starburst' && (
          <g opacity="0.24">
            <polygon points="110,120 0,0 55,0" fill={secondaryHex} />
            <polygon points="110,120 165,0 220,0" fill="#FFFFFF" />
            <polygon points="110,120 220,90 220,150" fill={secondaryHex} />
            <polygon points="110,120 0,90 0,150" fill="#FFFFFF" />
            <polygon points="110,120 15,330 75,330" fill={secondaryHex} />
            <polygon points="110,120 145,330 205,330" fill="#FFFFFF" />
          </g>
        )}
      </svg>
    </div>
  );
};
