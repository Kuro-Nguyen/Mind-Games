// ── Glyph Match — data structures & board generator ───────────────────────

export type GlyphShape = 'circle' | 'square' | 'triangle'
export type GlyphColor = 'red' | 'yellow' | 'green' | 'blue'

export interface Glyph {
  shape: GlyphShape
  color: GlyphColor
}

export interface Card {
  id: number
  glyphs: Glyph[]
  isMatched: boolean
  isFlipped: boolean
  specialType?: 'trick' | 'treat'
}

export interface GlyphMatchState {
  gameType: 'glyph-match'
  cards: Card[]
  cols: number
  rows: number
  difficulty: string
  timeLimit?: number
}

const SHAPES: GlyphShape[] = ['circle', 'square', 'triangle']
const COLORS: GlyphColor[] = ['red', 'yellow', 'green', 'blue']

/** Fisher-Yates in-place shuffle. */
function shuffle<T>(arr: T[]): T[] {
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[arr[i], arr[j]] = [arr[j], arr[i]]
  }
  return arr
}

/** Pick a random element from an array. */
function pick<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)]
}

/**
 * Generate a random array of `count` Glyphs.
 * No strict uniqueness guarantee — pairs are simply mirrored.
 */
function randomGlyphs(count: number): Glyph[] {
  return Array.from({ length: count }, () => ({
    shape: pick(SHAPES),
    color: pick(COLORS),
  }))
}

/**
 * Generate a Glyph Match board seeded by difficulty.
 *
 * | Difficulty | Grid  | Cards | Pairs | Glyphs/card |
 * |------------|-------|-------|-------|-------------|
 * | Easy       | 4 × 4 |  16   |   8   |    1 – 2    |
 * | Medium     | 5 × 4 |  20   |  10   |    2 – 3    |
 * | Hard       | 6 × 4 |  24   |  12   |    2 – 4    |
 * | Extreme    | 6 × 5 |  30   |  15   |      4      |
 */
export function generateGlyphMatchBoard(difficulty: string, isSpooky?: boolean): GlyphMatchState {
  let cols: number
  let rows: number
  let glyphsPerCard: number | [number, number] // fixed count or [min, max]

  switch (difficulty) {
    case 'Medium':
      cols = 5; rows = 4; glyphsPerCard = [2, 3]; break
    case 'Hard':
      cols = 6; rows = 4; glyphsPerCard = [2, 4]; break
    case 'Extreme':
      cols = 6; rows = 5; glyphsPerCard = 4; break
    default: // Easy
      cols = 4; rows = 4; glyphsPerCard = [1, 2]; break
  }

  const totalCards = cols * rows
  const pairs = totalCards / 2

  const cards: Card[] = []
  let id = 0

  for (let p = 0; p < pairs; p++) {
    const count =
      typeof glyphsPerCard === 'number'
        ? glyphsPerCard
        : Math.floor(
            Math.random() * (glyphsPerCard[1] - glyphsPerCard[0] + 1)
          ) + glyphsPerCard[0]

    const glyphs = randomGlyphs(count)

    // Push two identical cards (a pair), shuffling the visual order of their glyphs
    if (isSpooky && p === 0) {
      cards.push({ id: id++, glyphs: [], isMatched: false, isFlipped: false, specialType: 'trick' })
      cards.push({ id: id++, glyphs: [], isMatched: false, isFlipped: false, specialType: 'treat' })
    } else {
      cards.push({ id: id++, glyphs: shuffle([...glyphs]), isMatched: false, isFlipped: false })
      cards.push({ id: id++, glyphs: shuffle([...glyphs]), isMatched: false, isFlipped: false })
    }
  }

  shuffle(cards)

  return {
    gameType: 'glyph-match',
    cards,
    cols,
    rows,
    difficulty,
  }
}

/**
 * Deep-compare two Glyph arrays for equality
 * (same length, same shapes+colors at every index after sorting).
 */
export function glyphsMatch(a: Glyph[], b: Glyph[]): boolean {
  if (a.length !== b.length) return false
  
  const counts = new Map<string, number>()
  for (const g of a) {
    const key = `${g.shape}:${g.color}`
    counts.set(key, (counts.get(key) || 0) + 1)
  }
  
  for (const g of b) {
    const key = `${g.shape}:${g.color}`
    const current = counts.get(key)
    if (!current) return false
    counts.set(key, current - 1)
  }
  
  return true
}

/** Returns true when every card has been matched. */
export function checkGlyphMatchWin(state: GlyphMatchState): boolean {
  return state.cards.every((c) => c.isMatched || c.specialType === 'trick' || c.specialType === 'treat')
}
