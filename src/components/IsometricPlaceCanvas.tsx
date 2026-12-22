import React, { useId, useMemo, useState } from 'react';
import { CustomPlaceData, PlaceItem, PlaceItemKind, StarProfile } from '../types';
import { adjustHex } from '../utils/colorUtils';
import { AvatarVisual } from './AvatarVisual';

interface IsometricPlaceCanvasProps {
  data: CustomPlaceData;
  interactive?: boolean;
  compact?: boolean;
  selectedItemId?: string | null;
  selectedPlacementKind?: PlaceItemKind | null;
  onTileClick?: (gx: number, gy: number) => void;
  onItemClick?: (item: PlaceItem) => void;
  showGridLines?: boolean;
  previewStar?: StarProfile | null;
  className?: string;
}

const SQUARE_COLORS = ['#FF00FF', '#FF8000', '#00E038', '#0080FF'];

function seededUnit(seed: number): number {
  const x = Math.sin(seed * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
}

function isoDiamondPoints(cx: number, cy: number, hw: number, hh: number): string {
  return `${cx},${cy - hh} ${cx + hw},${cy} ${cx},${cy + hh} ${cx - hw},${cy}`;
}

function renderIsoBox(
  cx: number,
  cy: number,
  hw: number,
  hh: number,
  height: number,
  color: string,
  stroke = '#0D0D12',
  strokeOpacity = 0.24
) {
  const top = adjustHex(color, 26);
  const left = adjustHex(color, -4);
  const right = adjustHex(color, -32);
  const topY = cy - height;
  return (
    <g>
      {/* Left face */}
      <polygon
        points={`${cx - hw},${topY} ${cx},${topY + hh} ${cx},${cy + hh} ${cx - hw},${cy}`}
        fill={left}
        stroke={stroke}
        strokeOpacity={strokeOpacity}
        strokeWidth="0.9"
        strokeLinejoin="round"
      />
      {/* Right face */}
      <polygon
        points={`${cx + hw},${topY} ${cx},${topY + hh} ${cx},${cy + hh} ${cx + hw},${cy}`}
        fill={right}
        stroke={stroke}
        strokeOpacity={strokeOpacity}
        strokeWidth="0.9"
        strokeLinejoin="round"
      />
      {/* Top face */}
      <polygon
        points={isoDiamondPoints(cx, topY, hw, hh)}
        fill={top}
        stroke="#FFFFFF"
        strokeOpacity="0.45"
        strokeWidth="0.8"
        strokeLinejoin="round"
      />
    </g>
  );
}

function renderPlaceItem(
  item: PlaceItem,
  cx: number,
  cy: number,
  tileHW: number,
  tileHH: number,
  isSelected: boolean
) {
  const s = Math.max(0.45, Math.min(2.2, item.scale ?? 1));
  const hw = tileHW * 0.72 * s;
  const hh = tileHH * 0.72 * s;
  const col = item.color || '#FF00FF';
  const darkCol = adjustHex(col, -36);
  const lightCol = adjustHex(col, 34);

  let node: React.ReactNode = null;

  switch (item.kind) {
    case 'stage':
      node = (
        <g>
          {renderIsoBox(cx, cy + 2, hw * 1.38, hh * 1.38, 12 * s, col)}
          {renderIsoBox(cx, cy - 10 * s, hw * 1.05, hh * 1.05, 4 * s, '#1E1B2E')}
          {/* Stage 4-color front trim lights */}
          <circle cx={cx - hw * 0.75} cy={cy - 2 * s} r={2.2 * s} fill="#FF00FF" />
          <circle cx={cx - hw * 0.28} cy={cy + hh * 0.45 - 2 * s} r={2.2 * s} fill="#FF8000" />
          <circle cx={cx + hw * 0.28} cy={cy + hh * 0.45 - 2 * s} r={2.2 * s} fill="#00E038" />
          <circle cx={cx + hw * 0.75} cy={cy - 2 * s} r={2.2 * s} fill="#0080FF" />
          {/* Rear mic stand */}
          <line x1={cx} y1={cy - 14 * s} x2={cx} y2={cy - 34 * s} stroke="#F8FAFC" strokeWidth={1.8 * s} />
          <circle cx={cx} cy={cy - 36 * s} r={3.2 * s} fill="#FFD400" stroke="#0D0D12" strokeWidth="0.9" />
        </g>
      );
      break;
    case 'screen':
      node = (
        <g>
          {renderIsoBox(cx, cy + 2, hw * 0.9, hh * 0.55, 6 * s, '#1E293B')}
          <rect
            x={cx - 24 * s}
            y={cy - 48 * s}
            width={48 * s}
            height={30 * s}
            rx={4 * s}
            fill="#0F172A"
            stroke="#FFFFFF"
            strokeOpacity="0.65"
            strokeWidth={1.5 * s}
          />
          <rect
            x={cx - 20.5 * s}
            y={cy - 44.5 * s}
            width={41 * s}
            height={23 * s}
            rx={2.5 * s}
            fill={col}
            opacity="0.92"
          />
          <polygon
            points={`${cx - 12 * s},${cy - 26 * s} ${cx - 2 * s},${cy - 38 * s} ${cx + 7 * s},${cy - 30 * s} ${cx + 15 * s},${cy - 41 * s} ${cx + 20 * s},${cy - 26 * s}`}
            fill={lightCol}
            opacity="0.65"
          />
          <line x1={cx - 20.5 * s} y1={cy - 21 * s} x2={cx + 20.5 * s} y2={cy - 21 * s} stroke="#00E038" strokeWidth={2.2 * s} />
          <line x1={cx - 14 * s} y1={cy - 18 * s} x2={cx - 14 * s} y2={cy - 3 * s} stroke="#334155" strokeWidth={3.2 * s} />
          <line x1={cx + 14 * s} y1={cy - 18 * s} x2={cx + 14 * s} y2={cy - 3 * s} stroke="#334155" strokeWidth={3.2 * s} />
        </g>
      );
      break;
    case 'camera':
      node = (
        <g>
          <line x1={cx} y1={cy - 18 * s} x2={cx - 11 * s} y2={cy + 3} stroke="#1E293B" strokeWidth={2.2 * s} strokeLinecap="round" />
          <line x1={cx} y1={cy - 18 * s} x2={cx + 11 * s} y2={cy + 3} stroke="#1E293B" strokeWidth={2.2 * s} strokeLinecap="round" />
          <line x1={cx} y1={cy - 18 * s} x2={cx} y2={cy + 6} stroke="#334155" strokeWidth={2.2 * s} strokeLinecap="round" />
          {renderIsoBox(cx, cy - 16 * s, hw * 0.52, hh * 0.52, 11 * s, col)}
          <circle cx={cx + 7 * s} cy={cy - 21 * s} r={4.5 * s} fill="#0F172A" stroke="#00B8FF" strokeWidth={1.4 * s} />
          <circle cx={cx - 6 * s} cy={cy - 27 * s} r={2.2 * s} fill="#EF4444" />
        </g>
      );
      break;
    case 'spotlight':
      node = (
        <g>
          <polygon
            points={`${cx - 3 * s},${cy - 44 * s} ${cx + 3 * s},${cy - 44 * s} ${cx + 22 * s},${cy + 4} ${cx - 22 * s},${cy + 4}`}
            fill={col}
            opacity="0.16"
          />
          <rect x={cx - 2.4 * s} y={cy - 44 * s} width={4.8 * s} height={44 * s} rx={2 * s} fill="#334155" stroke="#0D0D12" strokeWidth="0.7" />
          {renderIsoBox(cx, cy + 2, hw * 0.5, hh * 0.5, 4 * s, '#1E293B')}
          <ellipse cx={cx} cy={cy - 45 * s} rx={8.5 * s} ry={6 * s} fill="#1E293B" stroke="#0D0D12" strokeWidth="0.8" />
          <ellipse cx={cx} cy={cy - 44 * s} rx={6 * s} ry={3.8 * s} fill={lightCol} />
        </g>
      );
      break;
    case 'podium':
      node = (
        <g>
          {renderIsoBox(cx, cy + 2, hw * 0.78, hh * 0.78, 16 * s, col)}
          {renderIsoBox(cx, cy - 14 * s, hw * 0.9, hh * 0.9, 5 * s, adjustHex(col, 24))}
          <polygon
            points={`${cx},${cy - 31 * s} ${cx + 3.2 * s},${cy - 24 * s} ${cx + 10 * s},${cy - 23 * s} ${cx + 5 * s},${cy - 18.5 * s} ${cx + 6.5 * s},${cy - 12 * s} ${cx},${cy - 15.5 * s} ${cx - 6.5 * s},${cy - 12 * s} ${cx - 5 * s},${cy - 18.5 * s} ${cx - 10 * s},${cy - 23 * s} ${cx - 3.2 * s},${cy - 24 * s}`}
            fill="#FFD400"
            stroke="#0D0D12"
            strokeWidth="0.8"
          />
        </g>
      );
      break;
    case 'arch':
      node = (
        <g>
          <path
            d={`M ${cx - 24 * s},${cy + 4} L ${cx - 24 * s},${cy - 28 * s} A ${24 * s},${24 * s} 0 0 1 ${cx + 24 * s},${cy - 28 * s} L ${cx + 24 * s},${cy + 4}`}
            fill="none"
            stroke={darkCol}
            strokeWidth={9 * s}
            strokeLinecap="round"
          />
          <path
            d={`M ${cx - 24 * s},${cy + 4} L ${cx - 24 * s},${cy - 28 * s} A ${24 * s},${24 * s} 0 0 1 ${cx + 24 * s},${cy - 28 * s} L ${cx + 24 * s},${cy + 4}`}
            fill="none"
            stroke={col}
            strokeWidth={6 * s}
            strokeLinecap="round"
          />
          <path
            d={`M ${cx - 24 * s},${cy + 1} L ${cx - 24 * s},${cy - 28 * s} A ${24 * s},${24 * s} 0 0 1 ${cx + 24 * s},${cy - 28 * s} L ${cx + 24 * s},${cy + 1}`}
            fill="none"
            stroke="#FFFFFF"
            strokeOpacity="0.65"
            strokeWidth={2 * s}
            strokeDasharray={`${4 * s} ${4 * s}`}
          />
        </g>
      );
      break;
    case 'ferris':
      node = (
        <g>
          <line x1={cx - 16 * s} y1={cy + 4} x2={cx} y2={cy - 36 * s} stroke="#334155" strokeWidth={3.5 * s} />
          <line x1={cx + 16 * s} y1={cy + 4} x2={cx} y2={cy - 36 * s} stroke="#334155" strokeWidth={3.5 * s} />
          <circle cx={cx} cy={cy - 38 * s} r={24 * s} fill="none" stroke={col} strokeWidth={3.5 * s} />
          <circle cx={cx} cy={cy - 38 * s} r={19 * s} fill="none" stroke="#FFFFFF" strokeOpacity="0.6" strokeWidth={1.2 * s} />
          {[0, 45, 90, 135, 180, 225, 270, 315].map((deg, idx) => {
            const rad = (deg * Math.PI) / 180;
            const gx = cx + Math.cos(rad) * 24 * s;
            const gy = cy - 38 * s + Math.sin(rad) * 24 * s;
            return (
              <g key={deg}>
                <line x1={cx} y1={cy - 38 * s} x2={gx} y2={gy} stroke="#94A3B8" strokeWidth={1.1 * s} />
                <circle
                  cx={gx}
                  cy={gy}
                  r={4.2 * s}
                  fill={SQUARE_COLORS[idx % 4]}
                  stroke="#0D0D12"
                  strokeWidth="0.8"
                />
              </g>
            );
          })}
          <circle cx={cx} cy={cy - 38 * s} r={4.5 * s} fill="#FFD400" stroke="#0D0D12" strokeWidth="0.9" />
        </g>
      );
      break;
    case 'fountain':
      node = (
        <g>
          <ellipse cx={cx} cy={cy} rx={hw * 1.15} ry={hh * 1.15} fill="#CBD5E1" stroke="#334155" strokeWidth="1" />
          <ellipse cx={cx} cy={cy - 3 * s} rx={hw * 0.94} ry={hh * 0.94} fill={col} opacity="0.88" />
          <rect x={cx - 4 * s} y={cy - 18 * s} width={8 * s} height={15 * s} rx={2 * s} fill="#E2E8F0" stroke="#475569" strokeWidth="0.8" />
          <ellipse cx={cx} cy={cy - 18 * s} rx={9 * s} ry={5 * s} fill="#F8FAFC" stroke="#475569" strokeWidth="0.8" />
          <path d={`M ${cx},${cy - 22 * s} Q ${cx - 8 * s},${cy - 28 * s} ${cx - 12 * s},${cy - 6 * s}`} fill="none" stroke="#E0F2FE" strokeWidth={1.8 * s} strokeLinecap="round" />
          <path d={`M ${cx},${cy - 22 * s} Q ${cx + 8 * s},${cy - 28 * s} ${cx + 12 * s},${cy - 6 * s}`} fill="none" stroke="#E0F2FE" strokeWidth={1.8 * s} strokeLinecap="round" />
          <circle cx={cx} cy={cy - 26 * s} r={3 * s} fill="#FFFFFF" opacity="0.9" />
        </g>
      );
      break;
    case 'tree':
      node = (
        <g>
          <rect x={cx - 4.5 * s} y={cy - 20 * s} width={9 * s} height={22 * s} rx={3 * s} fill="#78350F" stroke="#0D0D12" strokeOpacity="0.25" strokeWidth="0.8" />
          <circle cx={cx - 10 * s} cy={cy - 26 * s} r={11.5 * s} fill={darkCol} />
          <circle cx={cx + 10 * s} cy={cy - 25 * s} r={11 * s} fill={adjustHex(col, -16)} />
          <circle cx={cx} cy={cy - 34 * s} r={14.5 * s} fill={col} />
          <circle cx={cx - 5 * s} cy={cy - 39 * s} r={6.5 * s} fill={lightCol} opacity="0.72" />
        </g>
      );
      break;
    case 'palm':
      node = (
        <g>
          <path
            d={`M ${cx},${cy + 2} Q ${cx - 5 * s},${cy - 18 * s} ${cx + 2 * s},${cy - 38 * s}`}
            fill="none"
            stroke="#92400E"
            strokeWidth={6.2 * s}
            strokeLinecap="round"
          />
          {[-140, -100, -55, -15, 25, 165].map((deg) => {
            const rad = (deg * Math.PI) / 180;
            const tx = cx + 2 * s + Math.cos(rad) * 22 * s;
            const ty = cy - 38 * s + Math.sin(rad) * 14 * s;
            return (
              <path
                key={deg}
                d={`M ${cx + 2 * s},${cy - 38 * s} Q ${(cx + tx) / 2},${cy - 48 * s} ${tx},${ty}`}
                fill="none"
                stroke={deg > 0 ? darkCol : col}
                strokeWidth={5.2 * s}
                strokeLinecap="round"
              />
            );
          })}
          <circle cx={cx + 2 * s} cy={cy - 37 * s} r={3.2 * s} fill="#78350F" />
        </g>
      );
      break;
    case 'planter':
      node = (
        <g>
          {renderIsoBox(cx, cy + 2, hw * 0.85, hh * 0.85, 10 * s, '#E2E8F0')}
          <ellipse cx={cx} cy={cy - 10 * s} rx={hw * 0.7} ry={hh * 0.7} fill="#00C853" />
          <circle cx={cx - 7 * s} cy={cy - 13 * s} r={4.2 * s} fill={col} stroke="#FFFFFF" strokeWidth="0.7" />
          <circle cx={cx + 6 * s} cy={cy - 12 * s} r={4 * s} fill="#FFD400" stroke="#FFFFFF" strokeWidth="0.7" />
          <circle cx={cx} cy={cy - 16 * s} r={4.6 * s} fill={lightCol} stroke="#FFFFFF" strokeWidth="0.7" />
        </g>
      );
      break;
    case 'booth':
      node = (
        <g>
          {renderIsoBox(cx, cy + 2, hw * 1.0, hh * 0.9, 14 * s, '#F8FAFC')}
          <rect x={cx - 2 * s} y={cy - 30 * s} width={3 * s} height={18 * s} fill="#475569" />
          <rect x={cx - 17 * s} y={cy - 30 * s} width={3 * s} height={18 * s} fill="#475569" />
          <rect x={cx + 14 * s} y={cy - 30 * s} width={3 * s} height={18 * s} fill="#475569" />
          {renderIsoBox(cx, cy - 28 * s, hw * 1.15, hh * 1.08, 7 * s, col)}
          <polygon
            points={isoDiamondPoints(cx, cy - 35 * s, hw * 1.15, hh * 1.08)}
            fill="none"
            stroke="#FFFFFF"
            strokeOpacity="0.6"
            strokeWidth="1.2"
          />
        </g>
      );
      break;
    case 'sofa':
      node = (
        <g>
          {renderIsoBox(cx, cy + 2, hw * 1.05, hh * 0.72, 10 * s, col)}
          {renderIsoBox(cx - 4 * s, cy - 8 * s, hw * 0.88, hh * 0.35, 11 * s, adjustHex(col, -12))}
        </g>
      );
      break;
    case 'balloons':
      node = (
        <g>
          <line x1={cx} y1={cy + 2} x2={cx - 8 * s} y2={cy - 32 * s} stroke="#CBD5E1" strokeWidth="1" />
          <line x1={cx} y1={cy + 2} x2={cx + 8 * s} y2={cy - 28 * s} stroke="#CBD5E1" strokeWidth="1" />
          <line x1={cx} y1={cy + 2} x2={cx} y2={cy - 40 * s} stroke="#CBD5E1" strokeWidth="1" />
          <circle cx={cx - 8 * s} cy={cy - 34 * s} r={7.5 * s} fill={col} stroke="#FFFFFF" strokeOpacity="0.5" strokeWidth="0.9" />
          <circle cx={cx + 8 * s} cy={cy - 30 * s} r={7.2 * s} fill="#0080FF" stroke="#FFFFFF" strokeOpacity="0.5" strokeWidth="0.9" />
          <circle cx={cx} cy={cy - 42 * s} r={8.2 * s} fill="#FFD400" stroke="#FFFFFF" strokeOpacity="0.5" strokeWidth="0.9" />
          <circle cx={cx - 3 * s} cy={cy - 45 * s} r={2.4 * s} fill="#FFFFFF" opacity="0.65" />
        </g>
      );
      break;
    case 'lamp':
      node = (
        <g>
          {renderIsoBox(cx, cy + 2, hw * 0.35, hh * 0.35, 4 * s, '#1E293B')}
          <rect x={cx - 2 * s} y={cy - 36 * s} width={4 * s} height={36 * s} rx={1.5 * s} fill="#334155" />
          <circle cx={cx} cy={cy - 39 * s} r={10 * s} fill={col} opacity="0.22" />
          <circle cx={cx} cy={cy - 39 * s} r={5.8 * s} fill={col} stroke="#FFFFFF" strokeWidth="1" />
        </g>
      );
      break;
    case 'block':
    default:
      node = renderIsoBox(cx, cy + 2, hw * 0.96, hh * 0.96, 22 * s, col);
      break;
  }

  return (
    <g>
      {/* Grounded diamond cast shadow */}
      <polygon
        points={isoDiamondPoints(cx + 2, cy + 2, hw * 0.96, hh * 0.96)}
        fill="#0D0D12"
        opacity="0.18"
      />
      {isSelected && (
        <polygon
          points={isoDiamondPoints(cx, cy + 1, tileHW * 0.96, tileHH * 0.96)}
          fill={col}
          fillOpacity="0.22"
          stroke="#FFFFFF"
          strokeWidth="2.2"
        />
      )}
      {node}
    </g>
  );
}

export const IsometricPlaceCanvas: React.FC<IsometricPlaceCanvasProps> = ({
  data,
  interactive = false,
  compact = false,
  selectedItemId = null,
  selectedPlacementKind = null,
  onTileClick,
  onItemClick,
  showGridLines = true,
  previewStar = null,
  className = '',
}) => {
  const uid = useId().replace(/:/g, '');
  const [hoverTile, setHoverTile] = useState<{ gx: number; gy: number } | null>(null);

  const gridSize = Math.max(4, Math.min(14, Math.round(data.gridSize || 7)));
  const tileW = 68;
  const tileH = 34;
  const tileHW = tileW / 2;
  const tileHH = tileH / 2;
  const slabDepth = Math.max(16, Math.round(28 - gridSize * 0.6));

  const worldW = gridSize * tileW + 140;
  const worldH = gridSize * tileH + 170;
  const originX = worldW / 2;
  const originY = 104;

  const project = (gx: number, gy: number) => ({
    x: originX + (gx - gy) * tileHW,
    y: originY + (gx + gy) * tileHH,
  });

  const getTileColor = (gx: number, gy: number): string => {
    const base = data.groundColor || '#E2E8F0';
    const accent = data.accent || '#FF00FF';
    const sec = data.secondaryHex || '#0080FF';
    const isAlt = (gx + gy) % 2 === 0;
    switch (data.tilePattern) {
      case 'square4':
        return isAlt
          ? base
          : adjustHex(SQUARE_COLORS[(gx * 3 + gy) % 4], 38);
      case 'checker':
        return isAlt ? base : adjustHex(base, -24);
      case 'runway': {
        const mid = Math.floor(gridSize / 2);
        if (gx === mid || (gridSize % 2 === 0 && gx === mid - 1)) {
          return gy % 2 === 0 ? accent : adjustHex(accent, -16);
        }
        return isAlt ? base : adjustHex(base, -18);
      }
      case 'wood':
        return gx % 2 === 0 ? base : adjustHex(base, -14);
      case 'grid':
        return isAlt ? adjustHex(base, -6) : base;
      case 'grass':
        return isAlt ? '#4ADE80' : '#22C55E';
      case 'sand':
        return isAlt ? '#FDE68A' : '#FCD34D';
      case 'plaza':
        return gx === 0 || gy === 0 || gx === gridSize - 1 || gy === gridSize - 1
          ? adjustHex(sec, 26)
          : isAlt
          ? base
          : adjustHex(base, -10);
      case 'solid':
      default:
        return base;
    }
  };

  const sortedItems = useMemo(() => {
    return [...(data.items || [])].sort((a, b) => {
      const da = a.gx + a.gy;
      const db = b.gx + b.gy;
      if (da !== db) return da - db;
      return a.gx - b.gx;
    });
  }, [data.items]);

  const weatherParticles = useMemo(() => {
    if (compact || !data.weatherFx || data.weatherFx === 'none') return [];
    const count = 24;
    return Array.from({ length: count }, (_, i) => ({
      id: i,
      x: seededUnit(i + 1.1) * worldW,
      y: seededUnit(i + 7.7) * (worldH * 0.78),
      size: 2.5 + seededUnit(i + 13.3) * 4.5,
      color: SQUARE_COLORS[i % 4],
    }));
  }, [compact, data.weatherFx, worldW, worldH]);

  const topPt = { x: originX, y: originY - tileHH };
  const rightPt = { x: originX + gridSize * tileHW, y: originY + (gridSize - 1) * tileHH };
  const bottomPt = { x: originX, y: originY + (gridSize * 2 - 1) * tileHH };
  const leftPt = { x: originX - gridSize * tileHW, y: originY + (gridSize - 1) * tileHH };

  const edgeBase = data.edgeColor || '#334155';
  const leftEdgeFill = adjustHex(edgeBase, 14);
  const rightEdgeFill = adjustHex(edgeBase, -18);

  const isDarkSky =
    data.lightingMood === 'neon' ||
    data.lightingMood === 'starlight' ||
    data.lightingMood === 'twilight';

  return (
    <div
      className={`relative w-full h-full overflow-hidden select-none ${className}`}
      style={{
        background: `linear-gradient(180deg, ${data.skyTopColor || '#38BDF8'} 0%, ${data.skyBottomColor || '#E0F2FE'} 100%)`,
      }}
    >
      <svg
        viewBox={`0 0 ${worldW} ${worldH}`}
        className="w-full h-full block"
        preserveAspectRatio="xMidYMid meet"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <radialGradient id={`sky-glow-${uid}`} cx="50%" cy="35%" r="55%">
            <stop offset="0%" stopColor="#FFFFFF" stopOpacity={isDarkSky ? '0.18' : '0.45'} />
            <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
          </radialGradient>
          <filter id={`iso-soft-${uid}`} x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur stdDeviation="8" />
          </filter>
        </defs>

        {/* Subtle sky atmosphere glow */}
        <rect x="0" y="0" width={worldW} height={worldH} fill={`url(#sky-glow-${uid})`} />
        {isDarkSky &&
          Array.from({ length: compact ? 8 : 22 }, (_, i) => (
            <circle
              key={`star-${i}`}
              cx={seededUnit(i + 2.3) * worldW}
              cy={seededUnit(i + 5.9) * (worldH * 0.42)}
              r={1 + seededUnit(i + 9.1) * 1.6}
              fill="#FFFFFF"
              opacity={0.45 + seededUnit(i + 3.2) * 0.45}
            />
          ))}

        {/* Floating shadow beneath isometric world slab */}
        <polygon
          points={`${topPt.x},${topPt.y + slabDepth + 24} ${rightPt.x + 8},${rightPt.y + slabDepth + 24} ${bottomPt.x},${bottomPt.y + slabDepth + 28} ${leftPt.x - 8},${leftPt.y + slabDepth + 24}`}
          fill="#0D0D12"
          opacity="0.22"
          filter={`url(#iso-soft-${uid})`}
        />

        {/* Extruded left slab wall */}
        <polygon
          points={`${leftPt.x},${leftPt.y} ${bottomPt.x},${bottomPt.y} ${bottomPt.x},${bottomPt.y + slabDepth} ${leftPt.x},${leftPt.y + slabDepth}`}
          fill={leftEdgeFill}
          stroke="#0D0D12"
          strokeOpacity="0.28"
          strokeWidth="1.2"
          strokeLinejoin="round"
        />
        {/* Extruded right slab wall */}
        <polygon
          points={`${rightPt.x},${rightPt.y} ${bottomPt.x},${bottomPt.y} ${bottomPt.x},${bottomPt.y + slabDepth} ${rightPt.x},${rightPt.y + slabDepth}`}
          fill={rightEdgeFill}
          stroke="#0D0D12"
          strokeOpacity="0.32"
          strokeWidth="1.2"
          strokeLinejoin="round"
        />
        {/* Edge-to-edge 4-color Square Color Theory accent trim */}
        <line
          x1={leftPt.x}
          y1={leftPt.y + slabDepth - 4}
          x2={(leftPt.x + bottomPt.x) / 2}
          y2={(leftPt.y + bottomPt.y) / 2 + slabDepth - 4}
          stroke="#FF00FF"
          strokeWidth="4.2"
        />
        <line
          x1={(leftPt.x + bottomPt.x) / 2}
          y1={(leftPt.y + bottomPt.y) / 2 + slabDepth - 4}
          x2={bottomPt.x}
          y2={bottomPt.y + slabDepth - 4}
          stroke="#FF8000"
          strokeWidth="4.2"
        />
        <line
          x1={bottomPt.x}
          y1={bottomPt.y + slabDepth - 4}
          x2={(bottomPt.x + rightPt.x) / 2}
          y2={(bottomPt.y + rightPt.y) / 2 + slabDepth - 4}
          stroke="#00E038"
          strokeWidth="4.2"
        />
        <line
          x1={(bottomPt.x + rightPt.x) / 2}
          y1={(bottomPt.y + rightPt.y) / 2 + slabDepth - 4}
          x2={rightPt.x}
          y2={rightPt.y + slabDepth - 4}
          stroke="#0080FF"
          strokeWidth="4.2"
        />

        {/* Isometric diamond tile grid */}
        <g>
          {Array.from({ length: gridSize }, (_, gx) =>
            Array.from({ length: gridSize }, (_, gy) => {
              const p = project(gx, gy);
              const isHover = interactive && hoverTile?.gx === gx && hoverTile?.gy === gy;
              return (
                <polygon
                  key={`tile-${gx}-${gy}`}
                  points={isoDiamondPoints(p.x, p.y, tileHW, tileHH)}
                  fill={getTileColor(gx, gy)}
                  stroke={
                    isHover
                      ? '#FFFFFF'
                      : data.tilePattern === 'grid'
                      ? data.accent || '#0080FF'
                      : '#0D0D12'
                  }
                  strokeOpacity={
                    isHover ? 0.95 : showGridLines ? (data.tilePattern === 'grid' ? 0.65 : 0.14) : 0
                  }
                  strokeWidth={isHover ? 2.4 : data.tilePattern === 'grid' ? 1.4 : 0.8}
                  className={interactive ? 'cursor-pointer transition-opacity' : undefined}
                  onMouseEnter={interactive ? () => setHoverTile({ gx, gy }) : undefined}
                  onMouseLeave={interactive ? () => setHoverTile(null) : undefined}
                  onClick={
                    interactive && onTileClick
                      ? (e) => {
                          e.stopPropagation();
                          onTileClick(gx, gy);
                        }
                      : undefined
                  }
                />
              );
            })
          )}
        </g>

        {/* Ghost placement hover indicator */}
        {interactive && hoverTile && selectedPlacementKind && (
          <g pointerEvents="none" opacity="0.5">
            {(() => {
              const hp = project(hoverTile.gx, hoverTile.gy);
              return renderPlaceItem(
                {
                  id: 'hover-ghost',
                  kind: selectedPlacementKind,
                  gx: hoverTile.gx,
                  gy: hoverTile.gy,
                  color: data.accent || '#FF00FF',
                  scale: 1,
                },
                hp.x,
                hp.y,
                tileHW,
                tileHH,
                false
              );
            })()}
          </g>
        )}

        {/* Depth-sorted extruded isometric props & structures */}
        <g>
          {sortedItems.map((item) => {
            const clampedX = Math.max(0, Math.min(gridSize - 1, Math.round(item.gx)));
            const clampedY = Math.max(0, Math.min(gridSize - 1, Math.round(item.gy)));
            const p = project(clampedX, clampedY);
            const isSelected = item.id === selectedItemId;
            return (
              <g
                key={item.id}
                className={interactive ? 'cursor-pointer' : undefined}
                onClick={
                  interactive && (onItemClick || onTileClick)
                    ? (e) => {
                        e.stopPropagation();
                        if (onItemClick) onItemClick(item);
                        else if (onTileClick) onTileClick(clampedX, clampedY);
                      }
                    : undefined
                }
              >
                {renderPlaceItem(item, p.x, p.y, tileHW, tileHH, isSelected)}
              </g>
            );
          })}
        </g>

        {/* Weather FX overlay */}
        {weatherParticles.map((pt) => {
          if (data.weatherFx === 'rain') {
            return (
              <line
                key={`fx-${pt.id}`}
                x1={pt.x}
                y1={pt.y}
                x2={pt.x - 4}
                y2={pt.y + 12}
                stroke="#BAE6FD"
                strokeWidth="1.4"
                opacity="0.65"
                pointerEvents="none"
              />
            );
          }
          if (data.weatherFx === 'snow') {
            return (
              <circle
                key={`fx-${pt.id}`}
                cx={pt.x}
                cy={pt.y}
                r={pt.size * 0.55}
                fill="#FFFFFF"
                opacity="0.8"
                pointerEvents="none"
              />
            );
          }
          if (data.weatherFx === 'bubbles') {
            return (
              <circle
                key={`fx-${pt.id}`}
                cx={pt.x}
                cy={pt.y}
                r={pt.size * 1.1}
                fill="#FFFFFF"
                fillOpacity="0.18"
                stroke="#FFFFFF"
                strokeOpacity="0.7"
                strokeWidth="1"
                pointerEvents="none"
              />
            );
          }
          if (data.weatherFx === 'confetti' || data.weatherFx === 'petals') {
            return (
              <rect
                key={`fx-${pt.id}`}
                x={pt.x}
                y={pt.y}
                width={pt.size * 1.15}
                height={pt.size * 0.65}
                rx={data.weatherFx === 'petals' ? 3 : 1}
                fill={data.weatherFx === 'petals' ? '#F9A8D4' : pt.color}
                transform={`rotate(${(pt.id * 37) % 180} ${pt.x} ${pt.y})`}
                opacity="0.82"
                pointerEvents="none"
              />
            );
          }
          return (
            <polygon
              key={`fx-${pt.id}`}
              points={`${pt.x},${pt.y - pt.size} ${pt.x + pt.size * 0.35},${pt.y - pt.size * 0.35} ${pt.x + pt.size},${pt.y} ${pt.x + pt.size * 0.35},${pt.y + pt.size * 0.35} ${pt.x},${pt.y + pt.size} ${pt.x - pt.size * 0.35},${pt.y + pt.size * 0.35} ${pt.x - pt.size},${pt.y} ${pt.x - pt.size * 0.35},${pt.y - pt.size * 0.35}`}
              fill="#FFFFFF"
              opacity="0.8"
              pointerEvents="none"
            />
          );
        })}
      </svg>

      {/* Optional live isometric ZEPETO star preview anchored near center */}
      {previewStar && !compact && (
        <div className="pointer-events-none absolute inset-x-0 bottom-[10%] flex items-end justify-center">
          <div className="w-[140px] h-[200px] sm:w-[168px] sm:h-[240px]">
            <AvatarVisual
              profile={previewStar}
              size="full"
              framing="full"
              transparentBg
              isometric
            />
          </div>
        </div>
      )}
    </div>
  );
};
