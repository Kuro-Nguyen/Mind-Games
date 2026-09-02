import { PLAYER_TAGS } from '@/lib/tags-config';
import { cn } from '@/lib/utils';
import { TooltipProvider, Tooltip, TooltipTrigger, TooltipContent } from '@/components/ui/tooltip';
import { useLanguage } from '@/components/language-provider';
import { Sparkles, Waves, Anchor } from 'lucide-react';

interface PlayerTagProps {
  tagId: string;
  className?: string;
  isUnlocked?: boolean;
  currentValue?: number;
  currentTier?: number;
}

const ProgressRing = ({ current, target, size = 40, strokeWidth = 4 }: { current: number, target: number, size?: number, strokeWidth?: number }) => {
  const radius = (size - strokeWidth) / 2;
  const circumference = radius * 2 * Math.PI;
  const safeCurrent = Math.min(current, target);
  const percent = target > 0 ? (safeCurrent / target) * 100 : 0;
  const offset = circumference - (percent / 100) * circumference;

  return (
    <div className="relative flex items-center justify-center" style={{ width: size, height: size }}>
      <svg className="transform -rotate-90 w-full h-full">
        <circle cx={size/2} cy={size/2} r={radius} fill="transparent" stroke="currentColor" strokeWidth={strokeWidth} className="text-muted/20" />
        <circle cx={size/2} cy={size/2} r={radius} fill="transparent" stroke="currentColor" strokeWidth={strokeWidth} strokeDasharray={circumference} strokeDashoffset={offset} className="text-green-500 transition-all duration-500 ease-out" />
      </svg>
      <span className="absolute text-[10px] font-bold">{safeCurrent}</span>
    </div>
  );
};

const TIER_2_STYLES: Record<string, string> = {
  'architect': 'bg-background text-blue-400 border-2 border-dashed border-blue-400 shadow-[0_0_12px_rgba(96,165,250,0.6)]',
  'hacker': 'bg-background text-green-500 border-2 border-green-500 shadow-[0_0_15px_rgba(34,197,94,0.6)] animate-pulse',
  'chemistry': 'bg-background text-lime-400 border-2 border-lime-400 shadow-[0_0_15px_rgba(163,230,53,0.6)]',
  'survivor': 'bg-background text-orange-500 border-2 border-orange-500 shadow-[0_0_15px_rgba(249,115,22,0.6)] animate-pulse',
  'deminer': 'bg-background text-red-600 border-2 border-red-600 shadow-[0_0_20px_rgba(220,38,38,0.7)] animate-[pulse_1.5s_ease-in-out_infinite]',
  'cryptographer': 'bg-background text-yellow-500 border-2 border-yellow-500 shadow-[0_0_15px_rgba(234,179,8,0.6)]',
  'plumber': 'bg-background text-slate-400 border-2 border-slate-400 shadow-[0_0_12px_rgba(148,163,184,0.6)]',
  'sudoku_mind': 'bg-background text-indigo-500 border-2 border-indigo-500 shadow-[0_0_15px_rgba(99,102,241,0.6)]',
  'mathematician': 'bg-background text-cyan-500 border-2 border-cyan-500 shadow-[0_0_15px_rgba(6,182,212,0.6)]',
  'equilibrium': 'bg-background text-fuchsia-500 border-2 border-fuchsia-500 shadow-[0_0_15px_rgba(217,70,239,0.6)]',
  'nobility': 'bg-background text-rose-400 border-2 border-rose-400 shadow-[0_0_15px_rgba(251,113,133,0.6)]',
  'scout_troop': 'bg-background text-emerald-500 border-2 border-emerald-500 shadow-[0_0_15px_rgba(16,185,129,0.6)]'
};

export function PlayerTag({ tagId, className, isUnlocked = true, currentValue = 0, currentTier = 1 }: PlayerTagProps) {
  const { t } = useLanguage();
  const tag = PLAYER_TAGS[tagId];
  if (!tag) return null;

  let rarityClasses = '';
  switch (tag.rarity) {
    case 'common':
      rarityClasses = 'bg-secondary/50 border-border text-muted-foreground';
      break;
    case 'elite':
      rarityClasses = 'bg-background border-purple-500/50 text-purple-500 shadow-[0_0_10px_rgba(168,85,247,0.2)]';
      break;
    case 'epic':
      rarityClasses = 'bg-background border-cyan-500/50 text-cyan-500 shadow-[0_0_10px_rgba(6,182,212,0.2)]';
      break;
    case 'mythic':
    case 'event':
      rarityClasses = 'bg-background border-amber-500 text-amber-600 shadow-[0_0_15px_rgba(245,158,11,0.3)]';
      break;
  }

  if (currentTier >= 2 && TIER_2_STYLES[tagId]) {
    rarityClasses = TIER_2_STYLES[tagId];
  }

  const getRomanNumeral = (t: number) => t === 2 ? ' II' : t === 3 ? ' III' : '';
  const tagName = `${t(tag.nameKey)}${getRomanNumeral(currentTier)}`;
  
  const currentTierDef = tag.tiers?.find(t => t.level === currentTier);
  const activeTarget = currentTierDef ? currentTierDef.targetValue : tag.targetValue;

  const baseDescription = t(tag.descriptionKey);
  const displayDescription = activeTarget ? baseDescription.replace(/\d+/, activeTarget.toString()) : baseDescription;

  const TagComponent = tag.component;

  return (
    <TooltipProvider>
      <Tooltip>
        <TooltipTrigger className="cursor-help border-none bg-transparent p-0">
          {TagComponent ? (
            <TagComponent />
          ) : tag.id === 'leviatan' ? (
            <span className={cn("relative inline-flex items-center gap-1.5 overflow-hidden rounded-full border-2 border-cyan-500/80 bg-dragon-scales px-4 py-1 font-black shadow-[0_0_20px_rgba(6,182,212,0.6)] group transition-all", className)}>
              <span className="absolute inset-0 bg-gradient-to-b from-transparent to-slate-950/90 z-0"></span>
              <span className="absolute inset-0 z-10 w-1/2 bg-gradient-to-r from-transparent via-cyan-300/40 to-transparent animate-led-sweep blur-[2px]"></span>
              <span className="relative z-20 text-cyan-200 drop-shadow-[0_0_8px_rgba(34,211,238,1)] flex items-center justify-center">
                <Anchor className="w-4 h-4" />
              </span>
              <span className="relative z-20 uppercase tracking-widest text-transparent bg-clip-text bg-gradient-to-b from-white via-cyan-200 to-cyan-600 drop-shadow-[0_2px_4px_rgba(0,0,0,1)] text-xs">
                {tagName}
              </span>
            </span>
          ) : (
            <div 
              className={cn(
                "relative inline-flex items-center rounded-full border text-xs font-medium cursor-help transition-all overflow-hidden",
                currentTier >= 3 && !tag.className 
                  ? "border-2 border-yellow-400 shadow-[0_0_20px_rgba(250,204,21,0.7)] text-white px-3 py-1" 
                  : "px-2 py-0.5",
                currentTier < 3 && !tag.className && rarityClasses,
                tag.id === 'pioneer' && currentTier < 3 && "animate-pulse bg-gradient-to-br from-slate-900 via-blue-950 to-indigo-950 text-blue-100 shadow-[0_0_15px_rgba(30,58,138,0.7)] border border-blue-500/40",
                tag.id === 'tsunami' && currentTier < 3 && "bg-gradient-to-r from-cyan-600 to-blue-700 text-white shadow-[0_0_10px_rgba(8,145,178,0.5)] border-none",
                tag.className,
                className
              )}
            >
              {currentTier >= 3 && !tag.className && (
                <>
                  <div 
                    className="absolute inset-0 bg-cover bg-center opacity-80"
                    style={{ backgroundImage: `url('/tagbg/${tagId}-bg.png')` }}
                  />
                  <div className="absolute inset-0 bg-gradient-to-r from-black/80 via-black/40 to-transparent" />
                </>
              )}
              <div className={cn("relative z-10 flex items-center", currentTier >= 3 && !tag.className ? "gap-2 drop-shadow-[0_2px_4px_rgba(0,0,0,0.8)] font-bold" : "gap-1.5")}>
                <span>{tag.icon === 'Sparkles' ? <Sparkles className="w-3 h-3" /> : tag.icon === 'Waves' ? <Waves className="w-3 h-3" /> : tag.icon}</span>
                <span>{tagName}</span>
              </div>
            </div>
          )}
        </TooltipTrigger>
        <TooltipContent>
          <p className="font-semibold">{tagName}</p>
          <div className="flex items-center gap-4 mt-3 p-2.5 bg-muted/60 border border-border/50 rounded-lg">
            <div className="flex-1">
              <p className="text-sm font-medium text-foreground/90">{displayDescription}</p>
            </div>
            {!isUnlocked && activeTarget && activeTarget > 1 && (
              <div className="flex-shrink-0 flex flex-col items-center">
                <ProgressRing current={currentValue} target={activeTarget} />
                <span className="text-[9px] text-muted-foreground mt-1">
                  {currentValue} / {activeTarget}
                </span>
              </div>
            )}
          </div>
        </TooltipContent>
      </Tooltip>
    </TooltipProvider>
  );
}
