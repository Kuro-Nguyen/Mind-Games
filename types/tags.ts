export type TagRarity = 'common' | 'elite' | 'epic' | 'mythic' | 'event';

export interface PlayerTag {
  id: string;
  nameKey: string;
  descriptionKey: string;
  rarity: TagRarity;
  fixedFinish?: 'bronze' | 'silver' | 'gold';
  icon: string; // Emoji or SVG icon identifier
  conditionType?: string; // Used later by the engine to check unlock conditions
  targetValue?: number; // The threshold needed to unlock
  tiers?: { level: number; targetValue: number }[];
  isSecret?: boolean;
  component?: any;
  className?: string;
  isSpooky?: boolean;
}
