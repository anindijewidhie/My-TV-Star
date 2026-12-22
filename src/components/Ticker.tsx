import React from 'react';
import { FourColorBar } from './FourColorBar';

interface TickerProps {
  borderStyle: string;
}

export const Ticker: React.FC<TickerProps> = ({ borderStyle }) => {
  return (
    <div className={`z-[60] bg-[#0D0D12] text-white ${borderStyle}`}>
      <div className="h-9 flex items-center overflow-hidden">
        <div className="whitespace-nowrap flex items-center gap-12 animate-marquee">
          {Array.from({ length: 6 }).map((_, i) => (
            <span
              key={i}
              className="font-mono text-[11px] font-bold uppercase tracking-[0.16em] flex items-center gap-6"
            >
              <span className="text-[#FF5CFF]">MYTVSTAR.ID</span>
              <span aria-hidden="true">·</span>
              <span className="text-[#FF9E3D]">SISTER GAME OF MY PARTY WORLD</span>
              <span aria-hidden="true">·</span>
              <span className="text-[#2EE652]">519 HUMAN PHENOTYPES &amp; ALL COLORS</span>
              <span aria-hidden="true">·</span>
              <span className="text-[#4DA6FF]">$5.00 REWARD EVERY 10 MINS</span>
              <span aria-hidden="true">·</span>
              <span className="text-[#FF5CFF]">PG-3+ FAMILY SAFE</span>
            </span>
          ))}
        </div>
      </div>
      <FourColorBar heightClass="h-1.5" />
    </div>
  );
};
