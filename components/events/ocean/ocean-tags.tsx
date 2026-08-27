import React from 'react';

// 1. KRAKEN TAG (Stable V1)
export const KrakenTag = () => (
  <span className="relative inline-flex items-center gap-1.5 px-4 py-1 rounded-full overflow-hidden bg-[#0a1128] border border-blue-500 animate-[pulse-squeeze_4s_ease-in-out_infinite] shadow-[0_0_15px_rgba(30,58,138,0.5)]">
    <svg className="absolute inset-0 w-full h-full opacity-20 text-blue-600 animate-[tentacle-wiggle_3s_ease-in-out_infinite]" preserveAspectRatio="none" viewBox="0 0 100 100">
      <path fill="currentColor" d="M0,100 Q25,50 50,100 T100,100 V120 H0 Z" />
      <path fill="currentColor" d="M0,110 Q30,60 60,110 T120,110 V130 H0 Z" opacity="0.5"/>
    </svg>
    <span className="absolute inset-0 w-[200%] bg-gradient-to-r from-transparent via-blue-500/30 to-transparent animate-[color-wave-sweep_3s_linear_infinite]" />
    
    <svg className="relative z-10 w-4 h-4 text-cyan-400 drop-shadow-[0_0_5px_cyan]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
      <circle cx="12" cy="12" r="3" fill="currentColor" />
    </svg>
    
    <span className="relative z-10 font-black text-transparent bg-clip-text bg-gradient-to-b from-blue-100 to-blue-400 tracking-widest text-xs drop-shadow-[0_2px_2px_rgba(0,0,0,1)] uppercase">
      Kraken
    </span>
  </span>
);

// 2. ABYSS KING TAG (Stable V1)
export const AbyssKingTag = () => (
  <span className="relative inline-flex items-center gap-1.5 px-4 py-1 rounded-full overflow-hidden bg-slate-950 border-2 border-cyan-400 shadow-[0_0_20px_rgba(34,211,238,0.6)]">
    <span className="absolute inset-y-0 left-0 w-4 bg-cyan-100 animate-[lightning-strike_4s_infinite] blur-[1px]" />
    <span className="absolute inset-0 bg-gradient-to-b from-transparent to-cyan-950/80 z-0" />

    <svg className="relative z-10 w-4 h-4 text-yellow-300 drop-shadow-[0_0_8px_rgba(253,224,71,0.8)]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 2v20" />
      <path d="M5 6v4a7 7 0 0 0 14 0V6" />
      <path d="M5 2l2 4" />
      <path d="M19 2l-2 4" />
      <path d="M12 2l-2 3h4z" fill="currentColor"/>
    </svg>
    
    <span className="relative z-10 font-black text-transparent bg-clip-text bg-gradient-to-b from-white via-cyan-200 to-cyan-500 tracking-widest text-xs drop-shadow-[0_0_8px_rgba(0,0,0,1)] uppercase">
      Abyss King
    </span>
  </span>
);
