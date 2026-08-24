import type { ComponentType } from 'react'
import {
  MinesweeperIcon,
  Minesweeper3DIcon,
  SudokuIcon,
  WaterSortIcon,
  ShikakuIcon,
  KakuroIcon,
  QueensIcon,
  PipesIcon,
  BinairoIcon,
  BridgesIcon,
  FutoshikiIcon,
  LightUpIcon,
  ShiftMazeIcon,
  TentsAndTreesIcon,
  FogLabyrinthIcon,
  GlyphMatchIcon,
} from '@/components/game-icons'

export type AccentKey = 'cyan' | 'emerald' | 'violet' | 'amber' | 'rose'

export const DIFFICULTIES = ['Easy', 'Medium', 'Hard', 'Extreme'] as const
export type Difficulty = (typeof DIFFICULTIES)[number]

export type Game = {
  id: string
  title: string
  tagline: string
  icon: ComponentType<{ className?: string }>
  accent: AccentKey
}
export const GAMES: Game[] = [
  {
    id: 'minesweeper',
    title: 'Minesweeper',
    tagline: 'Deduce the safe path through the minefield.',
    icon: MinesweeperIcon,
    accent: 'cyan',
  },
  {
    id: 'sudoku',
    title: 'Classic Sudoku',
    tagline: 'Fill the grid, one to nine, no repeats.',
    icon: SudokuIcon,
    accent: 'emerald',
  },
  {
    id: 'water-sort',
    title: 'Water Sort',
    tagline: 'Pour and separate until every tube is pure.',
    icon: WaterSortIcon,
    accent: 'amber',
  },
  {
    id: 'shikaku',
    title: 'Shikaku',
    tagline: 'Carve the grid into perfect rectangles.',
    icon: ShikakuIcon,
    accent: 'rose',
  },
  {
    id: 'kakuro',
    title: 'Kakuro',
    tagline: 'Cross-sum logic for the number-minded.',
    icon: KakuroIcon,
    accent: 'cyan',
  },
  {
    id: 'queens',
    title: 'Queens',
    tagline: 'Place your queens so no one can attack.',
    icon: QueensIcon,
    accent: 'emerald',
  },
  {
    id: 'pipes',
    title: 'Pipes',
    tagline: 'Connect the system to let the flow run free.',
    icon: PipesIcon,
    accent: 'amber',
  },
  {
    id: 'binairo',
    title: 'Binairo',
    tagline: 'Slide blocks to their target destinations.',
    icon: BinairoIcon,
    accent: 'violet',
  },
  {
    id: 'bridges',
    title: 'Bridges',
    tagline: 'Link the islands into one network.',
    icon: BridgesIcon,
    accent: 'cyan',
  },
  {
    id: 'futoshiki',
    title: 'Futoshiki',
    tagline: 'Fill the grid under inequality constraints.',
    icon: FutoshikiIcon,
    accent: 'rose',
  },

  {
    id: 'light-up',
    title: 'Light Up',
    tagline: 'Illuminate every cell without crossing the beams.',
    icon: LightUpIcon,
    accent: 'amber',
  },
  {
    id: 'shift-maze',
    title: 'Shift Maze',
    tagline: 'Slide rows and columns to connect the path.',
    icon: ShiftMazeIcon,
    accent: 'cyan',
  },
  {
    id: 'tents-and-trees',
    title: 'Tents & Trees',
    tagline: 'Camp in the wild without touching other tents.',
    icon: TentsAndTreesIcon,
    accent: 'emerald',
  },
  {
    id: 'fog-labyrinth',
    title: 'Fog Labyrinth',
    tagline: 'Navigate the maze through the fog of war.',
    icon: FogLabyrinthIcon,
    accent: 'violet',
  },
  {
    id: 'glyph-match',
    title: 'Glyph Match',
    tagline: 'Flip cards and pair matching glyph combinations.',
    icon: GlyphMatchIcon,
    accent: 'rose',
  },
]

// Tailwind-friendly class maps keyed by accent so classes are statically present.
export const ACCENT_TEXT: Record<AccentKey, string> = {
  cyan: 'text-neon-cyan',
  emerald: 'text-neon-emerald',
  violet: 'text-neon-violet',
  amber: 'text-neon-amber',
  rose: 'text-neon-rose',
}

export const ACCENT_BG_SOFT: Record<AccentKey, string> = {
  cyan: 'bg-neon-cyan/10',
  emerald: 'bg-neon-emerald/10',
  violet: 'bg-neon-violet/10',
  amber: 'bg-neon-amber/10',
  rose: 'bg-neon-rose/10',
}

export const ACCENT_RING: Record<AccentKey, string> = {
  cyan: 'group-hover:border-neon-cyan/50',
  emerald: 'group-hover:border-neon-emerald/50',
  violet: 'group-hover:border-neon-violet/50',
  amber: 'group-hover:border-neon-amber/50',
  rose: 'group-hover:border-neon-rose/50',
}

export const ACCENT_GLOW: Record<AccentKey, string> = {
  cyan: 'group-hover:shadow-[0_0_40px_-8px_var(--neon-cyan)]',
  emerald: 'group-hover:shadow-[0_0_40px_-8px_var(--neon-emerald)]',
  violet: 'group-hover:shadow-[0_0_40px_-8px_var(--neon-violet)]',
  amber: 'group-hover:shadow-[0_0_40px_-8px_var(--neon-amber)]',
  rose: 'group-hover:shadow-[0_0_40px_-8px_var(--neon-rose)]',
}
