// Clean, abstract geometric icons for each logic puzzle.
// Each icon uses currentColor so it inherits the card's accent color.

type IconProps = {
  className?: string
}

export function MinesweeperIcon({ className }: IconProps) {
  return (
    <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
      <rect x="4" y="4" width="7" height="7" rx="1.5" stroke="currentColor" strokeWidth="1.6" />
      <rect x="4" y="13" width="7" height="7" rx="1.5" stroke="currentColor" strokeWidth="1.6" />
      <rect x="13" y="4" width="7" height="7" rx="1.5" fill="currentColor" opacity="0.18" stroke="currentColor" strokeWidth="1.6" />
      <rect x="13" y="13" width="7" height="7" rx="1.5" stroke="currentColor" strokeWidth="1.6" />
      <circle cx="23" cy="22" r="5" stroke="currentColor" strokeWidth="1.6" />
      <path d="M23 18.5v7M19.5 22h7M20.6 19.6l4.8 4.8M25.4 19.6l-4.8 4.8" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" />
    </svg>
  )
}

export function Minesweeper3DIcon({ className }: IconProps) {
  return (
    <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
      <path d="M16 4l10 5.5v11L16 26 6 20.5v-11L16 4Z" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" />
      <path d="M16 4v22M6 9.5l10 5.5 10-5.5" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" />
      <path d="M16 15l10-5.5v11L16 26V15Z" fill="currentColor" opacity="0.16" />
    </svg>
  )
}

export function SudokuIcon({ className }: IconProps) {
  return (
    <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
      <rect x="5" y="5" width="22" height="22" rx="2" stroke="currentColor" strokeWidth="1.6" />
      <path d="M12.3 5v22M19.6 5v22M5 12.3h22M5 19.6h22" stroke="currentColor" strokeWidth="1.2" opacity="0.7" />
      <rect x="6.5" y="6.5" width="4.3" height="4.3" rx="0.8" fill="currentColor" opacity="0.22" />
      <rect x="21.1" y="21.1" width="4.3" height="4.3" rx="0.8" fill="currentColor" opacity="0.22" />
      <rect x="13.85" y="13.85" width="4.3" height="4.3" rx="0.8" fill="currentColor" opacity="0.22" />
    </svg>
  )
}

export function WaterSortIcon({ className }: IconProps) {
  return (
    <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
      <path d="M9 5v18a3 3 0 0 0 3 3h0a3 3 0 0 0 3-3V5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
      <path d="M17 5v18a3 3 0 0 0 3 3h0a3 3 0 0 0 3-3V5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
      <path d="M9 15h6v8a3 3 0 0 1-3 3 3 3 0 0 1-3-3v-8Z" fill="currentColor" opacity="0.24" />
      <path d="M17 18h6v5a3 3 0 0 1-3 3 3 3 0 0 1-3-3v-5Z" fill="currentColor" opacity="0.4" />
      <path d="M7 5h10M15 5h10" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
    </svg>
  )
}

export function ShikakuIcon({ className }: IconProps) {
  return (
    <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
      <rect x="5" y="5" width="22" height="22" rx="2" stroke="currentColor" strokeWidth="1.6" />
      <path d="M5 14h9V5M14 14h13M14 14v13M20 27v-6h7" stroke="currentColor" strokeWidth="1.4" />
      <rect x="5" y="5" width="9" height="9" fill="currentColor" opacity="0.16" />
      <rect x="20" y="21" width="7" height="6" fill="currentColor" opacity="0.16" />
    </svg>
  )
}

export function KakuroIcon({ className }: IconProps) {
  return (
    <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
      <rect x="5" y="5" width="22" height="22" rx="2" stroke="currentColor" strokeWidth="1.6" />
      <path d="M5 5l7 7M5 12.5h7V5" stroke="currentColor" strokeWidth="1.4" />
      <path d="M12 5l15 0M5 12.5v14.5" stroke="currentColor" strokeWidth="1.2" opacity="0.7" />
      <path d="M12 12.5h15M19.5 12.5v14.5" stroke="currentColor" strokeWidth="1.2" opacity="0.7" />
      <path d="M6.5 6.5l4 4" stroke="currentColor" strokeWidth="1.1" opacity="0.6" />
      <rect x="12" y="5" width="7.5" height="7.5" fill="currentColor" opacity="0.18" />
    </svg>
  )
}

export function QueensIcon({ className }: IconProps) {
  return (
    <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
      <rect x="5" y="5" width="22" height="22" rx="2" stroke="currentColor" strokeWidth="1.6" />
      <path d="M12 5v22M20 5v22M5 12h22M5 20h22" stroke="currentColor" strokeWidth="1.2" opacity="0.3" />
      <path d="M9.5 22h13l1-8-4 3-3.5-5-3.5 5-4-3 1 8Z" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" />
      <path d="M9.5 22h13" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
      <circle cx="16" cy="11.5" r="1.5" fill="currentColor" opacity="0.4" />
    </svg>
  )
}

export function PipesIcon({ className }: IconProps) {
  return (
    <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
      <rect x="5" y="5" width="22" height="22" rx="2" stroke="currentColor" strokeWidth="1.6" />
      <path d="M10 5v6a4 4 0 0 0 4 4h8" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
      <path d="M22 15v6a4 4 0 0 1-4 4h-8" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeOpacity="0.5" />
      <circle cx="10" cy="8" r="2" fill="currentColor" />
      <circle cx="14" cy="24" r="2" fill="currentColor" />
    </svg>
  )
}

export function BinairoIcon({ className }: IconProps) {
  return (
    <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
      <rect x="5" y="5" width="22" height="22" rx="2" stroke="currentColor" strokeWidth="1.6" />
      <rect x="9" y="9" width="6" height="6" rx="1.5" stroke="currentColor" strokeWidth="1.6" />
      <rect x="17" y="17" width="6" height="6" rx="1.5" fill="currentColor" opacity="0.3" stroke="currentColor" strokeWidth="1.6" />
      <path d="M15 12h6M12 15v6" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" strokeDasharray="2 3" />
      <path d="M19 12l2 -2M19 12l2 2" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M12 19l-2 2M12 19l2 2" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

export function BridgesIcon({ className }: IconProps) {
  return (
    <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
      {/* Islands (circles) */}
      <circle cx="8" cy="8" r="3.5" stroke="currentColor" strokeWidth="1.6" />
      <circle cx="24" cy="8" r="3.5" stroke="currentColor" strokeWidth="1.6" />
      <circle cx="8" cy="24" r="3.5" stroke="currentColor" strokeWidth="1.6" />
      <circle cx="24" cy="24" r="3.5" stroke="currentColor" strokeWidth="1.6" />
      <circle cx="16" cy="16" r="3.5" fill="currentColor" opacity="0.18" stroke="currentColor" strokeWidth="1.6" />
      {/* Bridge lines */}
      <line x1="11.5" y1="8" x2="20.5" y2="8" stroke="currentColor" strokeWidth="1.4" />
      <line x1="8" y1="11.5" x2="8" y2="20.5" stroke="currentColor" strokeWidth="1.4" />
      <line x1="11.5" y1="16" x2="20.5" y2="16" stroke="currentColor" strokeWidth="1.4" opacity="0.5" />
      <line x1="16" y1="19.5" x2="16" y2="20.5" stroke="currentColor" strokeWidth="1.4" opacity="0.5" />
      <line x1="24" y1="11.5" x2="24" y2="20.5" stroke="currentColor" strokeWidth="1.4" />
      {/* Double bridge */}
      <line x1="11.5" y1="23" x2="20.5" y2="23" stroke="currentColor" strokeWidth="1.2" />
      <line x1="11.5" y1="25" x2="20.5" y2="25" stroke="currentColor" strokeWidth="1.2" />
    </svg>
  )
}

export function FutoshikiIcon({ className }: IconProps) {
  return (
    <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
      <rect x="5" y="5" width="22" height="22" rx="2" stroke="currentColor" strokeWidth="1.6" />
      {/* Grid lines */}
      <path d="M5 16h22M16 5v22" stroke="currentColor" strokeWidth="1.2" opacity="0.5" />
      {/* Cells with numbers */}
      <text x="10.5" y="12.5" textAnchor="middle" dominantBaseline="central" fill="currentColor" fontSize="7" fontWeight="bold">3</text>
      <text x="21.5" y="23" textAnchor="middle" dominantBaseline="central" fill="currentColor" fontSize="7" fontWeight="bold">1</text>
      {/* Inequality signs */}
      <path d="M14 10l2 1.5-2 1.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" opacity="0.7" />
      <path d="M12.5 18l-1.5 2 1.5 2" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" opacity="0.7" />
      {/* Hint cell fill */}
      <rect x="5" y="5" width="11" height="11" fill="currentColor" opacity="0.08" />
    </svg>
  )
}

export function LightUpIcon({ className }: IconProps) {
  return (
    <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
      {/* Grid outline */}
      <rect x="5" y="5" width="22" height="22" rx="2" stroke="currentColor" strokeWidth="1.6" />
      {/* Bulb glow circle */}
      <circle cx="16" cy="14" r="4.5" fill="currentColor" opacity="0.22" stroke="currentColor" strokeWidth="1.4" />
      {/* Bulb base */}
      <path d="M13.5 18.5h5M14 20.5h4" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
      {/* Light rays */}
      <line x1="16" y1="6" x2="16" y2="8.5" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" opacity="0.6" />
      <line x1="22" y1="8" x2="20.2" y2="9.8" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" opacity="0.6" />
      <line x1="24" y1="14" x2="21.5" y2="14" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" opacity="0.6" />
      <line x1="10" y1="8" x2="11.8" y2="9.8" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" opacity="0.6" />
      <line x1="8" y1="14" x2="10.5" y2="14" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" opacity="0.6" />
      {/* Illuminated cells (horizontal/vertical) */}
      <rect x="5" y="13" width="8.5" height="2" rx="0.5" fill="currentColor" opacity="0.10" />
      <rect x="18.5" y="13" width="8.5" height="2" rx="0.5" fill="currentColor" opacity="0.10" />
      <rect x="15" y="5" width="2" height="7" rx="0.5" fill="currentColor" opacity="0.10" />
      <rect x="15" y="19.5" width="2" height="7.5" rx="0.5" fill="currentColor" opacity="0.10" />
    </svg>
  )
}

export function LITSIcon({ className }: IconProps) {
  return (
    <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
      <rect x="5" y="5" width="22" height="22" rx="2" stroke="currentColor" strokeWidth="1.6" />
      {/* Region dividers */}
      <path d="M5 16h11V5M16 16h11M16 16v11" stroke="currentColor" strokeWidth="1.4" />
      <path d="M11 5v11" stroke="currentColor" strokeWidth="1.2" opacity="0.4" />
      <path d="M22 16v11" stroke="currentColor" strokeWidth="1.2" opacity="0.4" />
      {/* Shaded tetromino cells (L-shape) */}
      <rect x="6" y="6" width="4.5" height="4.5" rx="0.8" fill="currentColor" opacity="0.28" />
      <rect x="6" y="11" width="4.5" height="4.5" rx="0.8" fill="currentColor" opacity="0.28" />
      <rect x="11" y="11" width="4.5" height="4.5" rx="0.8" fill="currentColor" opacity="0.28" />
      {/* Shaded tetromino (I-shape) */}
      <rect x="17" y="17" width="4.5" height="4.5" rx="0.8" fill="currentColor" opacity="0.28" />
      <rect x="22" y="17" width="4.5" height="4.5" rx="0.8" fill="currentColor" opacity="0.28" />
      {/* T-shape hint */}
      <rect x="17" y="6" width="4.5" height="4.5" rx="0.8" fill="currentColor" opacity="0.15" />
      <rect x="22" y="6" width="4.5" height="4.5" rx="0.8" fill="currentColor" opacity="0.15" />
      <rect x="22" y="11" width="4.5" height="4.5" rx="0.8" fill="currentColor" opacity="0.15" />
    </svg>
  )
}

export function ShiftMazeIcon({ className }: IconProps) {
  return (
    <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
      <rect x="5" y="5" width="22" height="22" rx="2" stroke="currentColor" strokeWidth="1.6" />
      {/* Pipe path */}
      <path d="M5 16h6v-6h10v6h6" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" opacity="0.85" />
      <path d="M11 22v-6" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" opacity="0.85" />
      {/* Shift arrows */}
      <path d="M15 2l1 -1l1 1M16 1v3" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M15 30l1 1l1 -1M16 31v-3" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M2 15l-1 1l1 1M1 16h3" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M30 15l1 1l-1 1M31 16h-3" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round" />
      {/* Start/End nodes */}
      <circle cx="5" cy="16" r="2.5" fill="currentColor" opacity="0.4" />
      <rect x="25.5" y="14.5" width="3" height="3" fill="currentColor" opacity="0.4" />
    </svg>
  )
}
export function TentsAndTreesIcon({ className }: IconProps) {
  return (
    <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
      <rect x="5" y="5" width="22" height="22" rx="2" stroke="currentColor" strokeWidth="1.6" />
      {/* Trees */}
      <path d="M12 10l-3 5h6z" fill="currentColor" opacity="0.6" />
      <path d="M11 15h2v3h-2z" fill="currentColor" opacity="0.6" />
      
      <path d="M22 17l-3 5h6z" fill="currentColor" opacity="0.6" />
      <path d="M21 22h2v3h-2z" fill="currentColor" opacity="0.6" />
      
      {/* Tents */}
      <path d="M18 10l-3 5h6z" stroke="currentColor" strokeWidth="1.2" strokeLinejoin="round" />
      <path d="M15 15l1.5-2.5 1.5 2.5" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round" />
      
      <path d="M14 17l-3 5h6z" stroke="currentColor" strokeWidth="1.2" strokeLinejoin="round" />
      <path d="M11 22l1.5-2.5 1.5 2.5" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round" />
      
      {/* Grid subtle hints */}
      <path d="M5 16h22M16 5v22" stroke="currentColor" strokeWidth="1" opacity="0.15" />
    </svg>
  )
}

export function FogLabyrinthIcon({ className }: IconProps) {
  return (
    <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
      <rect x="5" y="5" width="22" height="22" rx="2" stroke="currentColor" strokeWidth="1.6" />
      <path d="M5 11h6v6M11 11v-6M27 16h-6v6M21 27v-5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" opacity="0.8" />
      <rect x="13" y="13" width="6" height="6" fill="currentColor" opacity="0.2" />
      <circle cx="16" cy="16" r="1.5" fill="currentColor" />
      <path d="M5 22h7v5" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" opacity="0.4" />
      <path d="M22 5v7h5" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" opacity="0.4" />
    </svg>
  )
}

export function GlyphMatchIcon({ className }: IconProps) {
  return (
    <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
      {/* Card back suggestion — outer frame */}
      <rect x="3" y="5" width="26" height="22" rx="2.5" stroke="currentColor" strokeWidth="1.6" />
      {/* Circle glyph */}
      <circle cx="10" cy="16" r="3.5" stroke="currentColor" strokeWidth="1.6" />
      {/* Square glyph */}
      <rect x="13.5" y="12.5" width="7" height="7" rx="1" stroke="currentColor" strokeWidth="1.6" />
      {/* Triangle glyph */}
      <path d="M25 20l-3-7-3 7h6z" stroke="currentColor" strokeWidth="1.4" strokeLinejoin="round" fill="currentColor" opacity="0.22" />
      {/* Divider lines */}
      <line x1="13" y1="8" x2="13" y2="24" stroke="currentColor" strokeWidth="0.9" opacity="0.3" />
      <line x1="21" y1="8" x2="21" y2="24" stroke="currentColor" strokeWidth="0.9" opacity="0.3" />
    </svg>
  )
}

