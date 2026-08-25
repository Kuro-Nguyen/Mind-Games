import { PLAYER_TAGS } from '@/lib/tags-config';
import { cn } from '@/lib/utils';
import { TooltipProvider, Tooltip, TooltipTrigger, TooltipContent } from '@/components/ui/tooltip';
import { useLanguage } from '@/components/language-provider';

interface PlayerTagProps {
  tagId: string;
  className?: string;
}

export function PlayerTag({ tagId, className }: PlayerTagProps) {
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
    case 'mythic':
    case 'event':
      rarityClasses = 'bg-background border-amber-500 text-amber-600 shadow-[0_0_15px_rgba(245,158,11,0.3)]';
      break;
  }

  const tagName = t(tag.nameKey);
  const tagDescription = t(tag.descriptionKey);

  return (
    <TooltipProvider>
      <Tooltip>
        <TooltipTrigger className="cursor-help border-none bg-transparent p-0">
          <div className={cn("inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full border text-xs font-medium cursor-help transition-all", rarityClasses, className)}>
            <span>{tag.icon}</span>
            <span>{tagName}</span>
          </div>
        </TooltipTrigger>
        <TooltipContent>
          <p className="font-semibold">{tagName}</p>
          <p className="text-sm text-muted-foreground">{tagDescription}</p>
        </TooltipContent>
      </Tooltip>
    </TooltipProvider>
  );
}
