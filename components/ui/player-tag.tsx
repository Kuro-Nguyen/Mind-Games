"use client";

import { useState, useEffect } from 'react';
import { PLAYER_TAGS } from '@/lib/tags-config';
import { cn } from '@/lib/utils';
import { TooltipProvider, Tooltip, TooltipTrigger, TooltipContent } from '@/components/ui/tooltip';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { useLanguage } from '@/components/language-provider';
import { Sparkles, Waves } from 'lucide-react';
import { PrestigeTag } from './prestige-tag';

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

const COGNITIVE_TIER_1_STYLES: Record<string, string> = {
  'tactician': 'bg-transparent border-2 border-slate-700 text-slate-800 dark:text-slate-300',
  'speed_demon': 'bg-transparent border-2 border-orange-600 text-orange-600 dark:text-orange-400',
  'visionary': 'bg-transparent border-2 border-emerald-600 text-emerald-700 dark:text-emerald-400',
  'navigator': 'bg-transparent border-2 border-purple-600 text-purple-700 dark:text-purple-400',
  'algorithm': 'bg-transparent border-2 border-cyan-600 text-cyan-700 dark:text-cyan-400',
  'databank': 'bg-transparent border-2 border-zinc-500 text-zinc-700 dark:text-zinc-300'
};

export function PlayerTag({ tagId, className, isUnlocked = true, currentValue, currentTier = 1 }: PlayerTagProps) {
  const { t } = useLanguage();
  const [isMobile, setIsMobile] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    const mql = window.matchMedia('(max-width: 768px)');
    setIsMobile(mql.matches);
    
    const onChange = (e: MediaQueryListEvent) => setIsMobile(e.matches);
    mql.addEventListener('change', onChange);
    return () => mql.removeEventListener('change', onChange);
  }, []);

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

  if (currentTier === 1 && COGNITIVE_TIER_1_STYLES[tagId]) {
    rarityClasses = COGNITIVE_TIER_1_STYLES[tagId];
  }

  const label = t(tag.nameKey);
  const tagName = label + (currentTier === 2 ? ' II' : currentTier === 3 ? ' III' : '');

  const currentTierDef = tag.tiers?.find(t => t.level === currentTier);
  // A manual grant uses a flag. Its description can contain an unrelated depth or level.
  const baseDescription = t(tag.descriptionKey);
  const displayDescription = currentTierDef
    ? baseDescription.replace(/\d+/, String(currentTierDef.targetValue))
    : baseDescription;

  const TagComponent = tag.component;

  const nextTier = tag.tiers?.find(tier => tier.level === (isUnlocked ? currentTier + 1 : 1));
  const progressTarget = tag.tiers ? nextTier?.targetValue : !isUnlocked ? tag.targetValue : undefined;

  const finish = tag.rarity === 'mythic' ? 'mythic' : currentTier >= 3 ? 'gold' : currentTier === 2 ? 'silver' : null;
  const triggerClass = "inline-flex max-w-full items-center rounded-lg bg-transparent p-0 outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2";
  const triggerElement = TagComponent ? (
    <TagComponent className={className} unlocked={isUnlocked} />
  ) : finish ? (
    <PrestigeTag tagId={tagId} finish={finish} label={label} unlocked={isUnlocked} className={className} />
  ) : (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border px-2 py-0.5 text-xs font-medium overflow-hidden",
        !tag.className && rarityClasses,
        tag.id === 'tsunami' && "bg-gradient-to-r from-cyan-600 to-blue-700 text-white shadow-[0_0_10px_rgba(8,145,178,0.5)] border-none",
        tag.className,
        className
      )}
    >
      <span>{tag.icon === 'Sparkles' ? <Sparkles className="size-3" /> : tag.icon === 'Waves' ? <Waves className="size-3" /> : tag.icon}</span>
      <span>{tagName}</span>
    </span>
  );

  const contentBody = (
    <div className="flex items-center gap-4 p-2.5 bg-muted/60 border border-border/50 rounded-lg">
      <div className="flex-1">
        <p className="text-sm font-medium text-foreground/90">{displayDescription}</p>
      </div>
      {currentValue !== undefined && progressTarget !== undefined && progressTarget > 1 && (
        <div className="flex-shrink-0 flex flex-col items-center">
          <ProgressRing current={currentValue} target={progressTarget} />
          <span className="text-[9px] text-muted-foreground mt-1">
            {currentValue} / {progressTarget}
          </span>
        </div>
      )}
    </div>
  );

  if (mounted && isMobile) {
    return (
      <Dialog>
        <DialogTrigger render={<button className={triggerClass} />}>
          {triggerElement}
        </DialogTrigger>
        <DialogContent className="grid-cols-1 sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle className={finish ? 'sr-only' : 'pr-6'}>{tagName}</DialogTitle>
            {finish && (
              <div aria-hidden="true" className="flex justify-center pt-5 [--tag-size:clamp(13px,4vw,17px)]">
                {triggerElement}
              </div>
            )}
          </DialogHeader>
          {contentBody}
        </DialogContent>
      </Dialog>
    );
  }

  return (
    <TooltipProvider>
      <Tooltip>
        <TooltipTrigger className={cn(triggerClass, "cursor-help")}>
          {triggerElement}
        </TooltipTrigger>
        <TooltipContent sideOffset={9} className="flex-col items-stretch gap-2 rounded-xl border bg-popover p-3 text-popover-foreground shadow-lg [&>[data-side]]:hidden">
          <p className="text-sm font-semibold">{tagName}</p>
          {contentBody}
        </TooltipContent>
      </Tooltip>
    </TooltipProvider>
  );
}
