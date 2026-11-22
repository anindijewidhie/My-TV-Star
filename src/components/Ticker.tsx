import React from 'react';

interface TickerProps {
  borderStyle: string;
}

export const Ticker: React.FC<TickerProps> = ({ borderStyle }) => {
  return (
    <div
      className={`h-9 border-b-[3px] flex items-center overflow-hidden z-[60] bg-[#0D0D12] text-white ${borderStyle}`}
    >
      <div className="whitespace-nowrap flex items-center gap-12 animate-marquee">
        {Array.from({ length: 6 }).map((_, i) => (
          <span
            key={i}
            className="font-mono text-[11px] font-bold uppercase tracking-[0.16em] flex items-center gap-6"
          >
            <span className="text-[#FF00FF]">MYTVSTAR.ID</span>
            <span aria-hidden="true">·</span>
            <span className="text-[#FF3300]">90s–2000s CARTOON STUDIO NETWORK</span>
            <span aria-hidden="true">·</span>
            <span className="text-[#99FF00]">$5.00 REWARD EVERY 10 MINS</span>
            <span aria-hidden="true">·</span>
            <span className="text-[#00FF99]">ZEPETO × CN HYBRID CHARACTERS</span>
            <span aria-hidden="true">·</span>
            <span className="text-[#5278FF]">PG-3+ FAMILY SAFE</span>
          </span>
        ))}
      </div>
    </div>
  );
};
