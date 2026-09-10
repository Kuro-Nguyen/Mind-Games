import assert from 'node:assert/strict'
import { describe, it } from 'node:test'

// @ts-expect-error Node's native TypeScript loader requires explicit .ts extensions.
import { checkGlyphMatchWin, generateGlyphMatchBoard, glyphsMatch } from '../../lib/glyph-match.ts'
import {
  checkPipesWin,
  getCurrentConnections,
  getPipesConflicts,
  rotatePipe,
  type PipeCell,
  type PipesState,
// @ts-expect-error Node's native TypeScript loader requires explicit .ts extensions.
} from '../../lib/pipes.ts'
// @ts-expect-error Node's native TypeScript loader requires explicit .ts extensions.
import { generatePuzzle, validateRectangles, type Rectangle } from '../../lib/shikaku.ts'
// @ts-expect-error Node's native TypeScript loader requires explicit .ts extensions.
import { canPour, checkWaterSortWin, generateWaterSort, pour } from '../../lib/watersort.ts'

const pipe = (id: string, sides: Partial<Record<'top' | 'right' | 'bottom' | 'left', boolean>> = {}): PipeCell => ({
  id,
  baseTop: sides.top ?? false,
  baseRight: sides.right ?? false,
  baseBottom: sides.bottom ?? false,
  baseLeft: sides.left ?? false,
  rotation: 0,
})

describe('Water Sort rules', () => {
  it('allows only a non-empty source onto space with a matching top color', () => {
    assert.equal(canPour([], [], 4), false)
    assert.equal(canPour(['red'], [], 4), true)
    assert.equal(canPour(['red'], ['red'], 4), true)
    assert.equal(canPour(['red'], ['blue'], 4), false)
    assert.equal(canPour(['red'], ['red', 'red', 'red', 'red'], 4), false)
  })

  it('moves the complete contiguous top group up to destination capacity', () => {
    const source = ['blue', 'red', 'red']
    const destination = ['red', 'red', 'red']

    assert.deepEqual(pour(source, destination, 4), {
      newSource: ['blue', 'red'],
      newDest: ['red', 'red', 'red', 'red'],
    })
    assert.deepEqual(source, ['blue', 'red', 'red'])
    assert.deepEqual(destination, ['red', 'red', 'red'])
  })

  it('recognizes only empty or full single-color tubes as solved', () => {
    assert.equal(checkWaterSortWin([['red', 'red'], [], ['blue', 'blue']], 2), true)
    assert.equal(checkWaterSortWin([['red'], [], ['blue', 'blue']], 2), false)
    assert.equal(checkWaterSortWin([['red', 'blue'], []], 2), false)
  })

  it('generates the configured inventory without losing any colors', () => {
    const state = generateWaterSort('easy')
    const counts = new Map<string, number>()
    for (const color of state.tubes.flat()) counts.set(color, (counts.get(color) ?? 0) + 1)

    assert.equal(state.capacity, 4)
    assert.equal(state.tubes.length, 5)
    assert.deepEqual([...counts.values()].sort(), [4, 4, 4])
    assert.ok(state.tubes.every((tube) => tube.length <= state.capacity))
  })
})

describe('Pipes rules', () => {
  it('rotates connections clockwise and normalizes negative and full rotations', () => {
    const cell = pipe('corner', { top: true, right: true })

    assert.deepEqual(getCurrentConnections(cell), { top: true, right: true, bottom: false, left: false })
    assert.deepEqual(getCurrentConnections({ ...cell, rotation: 90 }), { top: false, right: true, bottom: true, left: false })
    assert.deepEqual(getCurrentConnections({ ...cell, rotation: -90 }), { top: true, right: false, bottom: false, left: true })
    assert.deepEqual(getCurrentConnections({ ...cell, rotation: 360 }), getCurrentConnections(cell))
  })

  it('returns a rotated copy instead of mutating the cell', () => {
    const cell = pipe('end', { top: true })
    const rotated = rotatePipe(cell)

    assert.equal(cell.rotation, 0)
    assert.equal(rotated.rotation, 90)
    assert.notEqual(rotated, cell)
  })

  it('accepts one fully connected network and rejects open or disconnected networks', () => {
    const connected: PipesState = {
      grid: [[pipe('left', { right: true }), pipe('right', { left: true })]],
      width: 2,
      height: 1,
    }
    assert.equal(checkPipesWin(connected), true)

    connected.grid[0][1] = pipe('right')
    assert.equal(checkPipesWin(connected), false)

    const disconnected: PipesState = {
      grid: [[pipe('a'), pipe('b')]],
      width: 2,
      height: 1,
    }
    assert.equal(checkPipesWin(disconnected), false)
  })

  it('identifies the precise boundary and neighbor-facing open ends', () => {
    const state: PipesState = {
      grid: [[pipe('a', { top: true, right: true }), pipe('b')]],
      width: 2,
      height: 1,
    }

    assert.deepEqual([...getPipesConflicts(state)].sort(), ['0,0-right', '0,0-top'])
  })
})

describe('Shikaku validation', () => {
  const grid = [
    [2, 0],
    [0, 2],
  ]
  const valid: Rectangle[] = [
    { id: 'top', startRow: 0, startCol: 0, endRow: 0, endCol: 1, clueRow: 0, clueCol: 0, area: 2 },
    { id: 'bottom', startRow: 1, startCol: 0, endRow: 1, endCol: 1, clueRow: 1, clueCol: 1, area: 2 },
  ]

  it('accepts a non-overlapping full cover with one matching clue per rectangle', () => {
    assert.equal(validateRectangles(grid, valid), true)
  })

  it('rejects incomplete, overlapping, out-of-bounds, wrong-area, and multi-clue covers', () => {
    assert.equal(validateRectangles(grid, valid.slice(0, 1)), false, 'incomplete')
    assert.equal(validateRectangles(grid, [valid[0], { ...valid[1], startRow: 0 }]), false, 'overlap')
    assert.equal(validateRectangles(grid, [{ ...valid[0], startCol: -1 }, valid[1]]), false, 'out of bounds')
    assert.equal(validateRectangles([[3, 0], [0, 2]], valid), false, 'wrong area')
    assert.equal(validateRectangles([[1, 1], [0, 2]], valid), false, 'multiple clues')
  })

  it('generates a solution that validates against its clue grid', () => {
    const generated = generatePuzzle(5)

    assert.equal(generated.grid.length, 5)
    assert.equal(validateRectangles(generated.grid, generated.solutionRects), true)
  })
})

describe('Glyph Match rules', () => {
  it('matches glyph multisets independent of order while respecting duplicate counts', () => {
    const a = [
      { shape: 'circle' as const, color: 'red' as const },
      { shape: 'square' as const, color: 'blue' as const },
      { shape: 'circle' as const, color: 'red' as const },
    ]
    const reordered = [a[2], a[0], a[1]]

    assert.equal(glyphsMatch(a, reordered), true)
    assert.equal(glyphsMatch(a, reordered.slice(1)), false)
    assert.equal(glyphsMatch(a, [a[0], a[1], a[1]]), false)
  })

  it('requires every card to be matched', () => {
    const state = generateGlyphMatchBoard('Easy')
    assert.equal(checkGlyphMatchWin(state), false)
    assert.equal(checkGlyphMatchWin({ ...state, cards: state.cards.map((card) => ({ ...card, isMatched: true })) }), true)
  })

  it('generates exact pairs with valid dimensions and initial state', () => {
    const state = generateGlyphMatchBoard('Hard')

    assert.equal(state.cols, 6)
    assert.equal(state.rows, 4)
    assert.equal(state.cards.length, 24)
    assert.ok(state.cards.every((card) => !card.isMatched && !card.isFlipped))
    assert.equal(new Set(state.cards.map((card) => card.id)).size, state.cards.length)

    const unmatched = [...state.cards]
    while (unmatched.length > 0) {
      const card = unmatched.pop()!
      const pairIndex = unmatched.findIndex((candidate) => glyphsMatch(card.glyphs, candidate.glyphs))
      assert.notEqual(pairIndex, -1, `missing pair for card ${card.id}`)
      unmatched.splice(pairIndex, 1)
    }
  })
})
