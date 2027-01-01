"use client";

import { useState, useEffect } from 'react';
import { PLAYER_TAGS } from '@/lib/tags-config';
import { cn } from '@/lib/utils';
import { TooltipProvider, Tooltip, TooltipTrigger, TooltipContent } from '@/components/ui/tooltip';
import { Dialog, DialogClose, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { useLanguage } from '@/components/language-provider';
import { getTagAppearance, PrestigeTag } from './prestige-tag';

interface PlayerTagProps {
  tagId: string;
  className?: string;
  isUnlocked?: boolean;
  currentValue?: number;
  /** Display goal for event milestones granted independently of the stats engine. */
  progressTarget?: number;
  progressLabel?: string;
  currentTier?: number;
  equipment?: { active: boolean; onToggle: () => void; disabled: boolean; full: boolean };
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
        <circle cx={size/2} cy={size/2} r={radius} fill="transparent" stroke="currentColor" strokeWidth={strokeWidth} className="text-foreground/15" />
        <circle cx={size/2} cy={size/2} r={radius} fill="transparent" stroke="currentColor" strokeWidth={strokeWidth} strokeDasharray={circumference} strokeDashoffset={offset} className="text-green-500 transition-all duration-500 ease-out" />
      </svg>
      <span className="absolute text-[10px] font-bold">{safeCurrent}</span>
    </div>
  );
};

export function PlayerTag({ tagId, className, isUnlocked = true, currentValue, currentTier = 1, progressTarget: goal, progressLabel, equipment }: PlayerTagProps) {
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

  const appearance = getTagAppearance(tag, currentTier);
  const label = t(tag.nameKey);
  const tagName = appearance.rank ? `${label} ${appearance.rank}` : label;
  const accessibleName = isUnlocked ? tagName : tagName + ', ' + t('tags.locked');

  const nextTier = tag.tiers?.find(tier => tier.level === (isUnlocked ? currentTier + 1 : 1));
  const progressTarget = tag.tiers ? nextTier?.targetValue : !isUnlocked ? goal ?? tag.targetValue : undefined;
  // When a progress ring is present, describe the same milestone that it measures.
  const upcoming = currentValue !== undefined && isUnlocked ? nextTier : undefined;
  const describedTier = upcoming ?? tag.tiers?.find(tier => tier.level === currentTier);
  // A manual grant uses a flag. Its description can contain an unrelated depth or level.
  const baseDescription = t(tag.descriptionKey);
  const displayDescription = describedTier
    ? baseDescription.replace(/\d+/, String(describedTier.targetValue))
    : baseDescription;

  const TagComponent = tag.component;

  const triggerClass = "inline-flex max-w-full items-center rounded-lg bg-transparent p-0 outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2";
  const triggerElement = TagComponent ? (
    <TagComponent className={className} unlocked={isUnlocked} />
  ) : (
    <PrestigeTag tagId={tagId} {...appearance} label={label} unlocked={isUnlocked} className={className} />
  );

  const contentBody = (
    <div className="flex items-center gap-4 p-2.5 bg-muted/60 border border-border/50 rounded-lg">
      <div className="flex-1">
        {upcoming && (
          <p className="mb-1 text-xs font-semibold text-muted-foreground">
            {t('tags.nextTier')} {getTagAppearance(tag, upcoming.level).rank}
          </p>
        )}
        <p className="text-sm font-medium text-foreground/90">{displayDescription}</p>
      </div>
      {currentValue !== undefined && progressTarget !== undefined && progressTarget > 1 && (
        <div className="flex-shrink-0 flex flex-col items-center">
          <ProgressRing current={currentValue} target={progressTarget} />
          <span className="mt-1 max-w-24 text-center text-[10px] text-muted-foreground">
            {progressLabel ?? `${currentValue} / ${progressTarget}`}
          </span>
        </div>
      )}
    </div>
  );

  if (mounted && isMobile) {
    return (
      <Dialog>
        <DialogTrigger render={<button aria-label={accessibleName} className={triggerClass} />}>
          {triggerElement}
        </DialogTrigger>
        <DialogContent className="grid-cols-1 sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle className="sr-only">{accessibleName}</DialogTitle>
            <div aria-hidden="true" className="flex justify-center pt-5 [--tag-size:clamp(13px,4vw,17px)]">
              {triggerElement}
            </div>
          </DialogHeader>
          {contentBody}
          {equipment && isUnlocked && (
            equipment.full && !equipment.active ? (
              <p className="text-center text-sm text-muted-foreground">{t('tags.full')}</p>
            ) : (
              <DialogClose
                disabled={equipment.disabled}
                onClick={equipment.onToggle}
                className="min-h-11 rounded-xl bg-primary text-sm font-medium text-primary-foreground disabled:opacity-50"
              >
                {t(equipment.active ? 'tags.unequip' : 'tags.equip')}
              </DialogClose>
            )
          )}
        </DialogContent>
      </Dialog>
    );
  }

  return (
    <TooltipProvider>
      <Tooltip>
        <TooltipTrigger
          aria-label={accessibleName}
          aria-pressed={equipment?.active}
          onClick={equipment?.onToggle}
          className={cn(triggerClass, equipment && !equipment.disabled ? 'cursor-pointer' : 'cursor-help')}
        >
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
