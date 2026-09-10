import assert from 'node:assert/strict'
import { describe, it } from 'node:test'

// @ts-expect-error Node's native TypeScript loader requires explicit .ts extensions.
import { checkBinairoWin, getBinairoConflicts, type BinairoState } from '../../lib/binairo.ts'
// @ts-expect-error Node's native TypeScript loader requires explicit .ts extensions.
import { checkFutoshikiWin, getFutoshikiConflicts, type FutoshikiState } from '../../lib/futoshiki.ts'
import {
  applyIllumination,
  checkLightUpWin,
  computeIllumination,
  getLightUpConflicts,
  type LightUpCell,
  type LightUpState,
// @ts-expect-error Node's native TypeScript loader requires explicit .ts extensions.
} from '../../lib/light-up.ts'
// @ts-expect-error Node's native TypeScript loader requires explicit .ts extensions.
import { checkQueensWin, getQueensConflicts, type QueensState } from '../../lib/queens.ts'
// @ts-expect-error Node's native TypeScript loader requires explicit .ts extensions.
import { checkShiftMazeWin, shiftGrid, type ShiftMazeCell, type ShiftMazeState } from '../../lib/shift-maze.ts'
// @ts-expect-error Node's native TypeScript loader requires explicit .ts extensions.
import { checkTentsWin, getTentsConflicts, type TentsState } from '../../lib/tents-and-trees.ts'

const binairoState = (values: Array<Array<0 | 1 | null>>): BinairoState => ({
  grid: values.map((row) => row.map((value) => ({ value, isInitial: false }))),
  hClues: values.map((row) => Array(row.length - 1).fill(null)),
  vClues: Array.from({ length: values.length - 1 }, () => Array(values[0].length).fill(null)),
  width: values[0].length,
  height: values.length,
})

describe('Binairo validation', () => {
  const validValues: Array<Array<0 | 1>> = [
    [0, 0, 1, 1],
    [0, 1, 0, 1],
    [1, 0, 1, 0],
    [1, 1, 0, 0],
  ]

  it('accepts a complete balanced board with no triples', () => {
    assert.equal(checkBinairoWin(binairoState(validValues)), true)
  })

  it('rejects incomplete boards', () => {
    const state = binairoState(validValues)
    state.grid[0][0].value = null

    assert.equal(checkBinairoWin(state), false)
  })

  it('flags horizontal and vertical triples and over-balanced lines', () => {
    const horizontal = binairoState(validValues)
    horizontal.grid[0] = [0, 0, 0, 1].map((value) => ({ value: value as 0 | 1, isInitial: false }))
    const horizontalConflicts = getBinairoConflicts(horizontal)
    for (const key of ['0,0', '0,1', '0,2', '0,3']) assert.ok(horizontalConflicts.has(key))

    const vertical = binairoState(validValues)
    vertical.grid[0][0].value = 1
    assert.ok(getBinairoConflicts(vertical).has('2,0'))
  })

  it('flags both cells when a same/different clue is violated', () => {
    const state = binairoState(validValues)
    state.hClues[0][0] = 'diff'
    state.vClues[0][0] = 'diff'

    assert.deepEqual([...getBinairoConflicts(state)].sort(), ['0,0', '0,1', '1,0'])
    assert.equal(checkBinairoWin(state), false)
  })
})

const futoshikiState = (values: Array<Array<number | null>>): FutoshikiState => ({
  grid: values.map((row) => row.map((value) => ({ value, isGiven: false }))),
  inequalities: [
    { r1: 0, c1: 0, r2: 0, c2: 1, type: '<' },
    { r1: 1, c1: 0, r2: 1, c2: 1, type: '<' },
  ],
  size: 3,
  gameType: 'futoshiki',
})

describe('Futoshiki validation', () => {
  const valid = [
    [1, 2, 3],
    [2, 3, 1],
    [3, 1, 2],
  ]

  it('accepts a complete Latin square satisfying every inequality', () => {
    assert.equal(checkFutoshikiWin(futoshikiState(valid)), true)
    assert.equal(getFutoshikiConflicts(futoshikiState(valid)).size, 0)
  })

  it('rejects incomplete boards and reports row and column duplicates', () => {
    const incomplete = futoshikiState(valid)
    incomplete.grid[2][2].value = null
    assert.equal(checkFutoshikiWin(incomplete), false)

    const duplicate = futoshikiState(valid)
    duplicate.grid[0][0].value = 2
    const conflicts = getFutoshikiConflicts(duplicate)
    assert.ok(conflicts.has('0,0'))
    assert.ok(conflicts.has('0,1'))
    assert.ok(conflicts.has('1,0'))
  })

  it('reports both endpoints of a violated inequality', () => {
    const state = futoshikiState(valid)
    state.inequalities = [{ r1: 0, c1: 0, r2: 0, c2: 1, type: '>' }]

    assert.deepEqual([...getFutoshikiConflicts(state)].sort(), ['0,0', '0,1'])
    assert.equal(checkFutoshikiWin(state), false)
  })
})

const queensState = (): QueensState => {
  const positions = [1, 3, 0, 2]
  return {
    grid: positions.map((queenCol, row) =>
      Array.from({ length: 4 }, (_, col) => ({
        regionId: col,
        hasQueen: col === queenCol,
        isCrossed: false,
      })),
    ),
    width: 4,
    height: 4,
  }
}

describe('Queens validation', () => {
  it('accepts exactly one non-touching queen per row, column, and region', () => {
    assert.equal(checkQueensWin(queensState()), true)
    assert.equal(getQueensConflicts(queensState()).size, 0)
  })

  it('rejects an incomplete placement even when it has no conflicts', () => {
    const state = queensState()
    state.grid[0][1].hasQueen = false

    assert.equal(getQueensConflicts(state).size, 0)
    assert.equal(checkQueensWin(state), false)
  })

  it('reports both queens for row, column, region, and touching conflicts', () => {
    const state = queensState()
    state.grid[0][1].hasQueen = false
    state.grid[0][3].hasQueen = true

    const conflicts = getQueensConflicts(state)
    assert.ok(conflicts.has('0,3'))
    assert.ok(conflicts.has('1,3'))
    assert.equal(checkQueensWin(state), false)
  })
})

const lightCell = (overrides: Partial<LightUpCell> = {}): LightUpCell => ({
  type: 'white',
  clue: -1,
  hasBulb: false,
  hasX: false,
  isIlluminated: false,
  ...overrides,
})

describe('Light Up validation', () => {
  it('illuminates in straight lines and stops at black cells', () => {
    const grid = [[
      lightCell({ hasBulb: true }),
      lightCell(),
      lightCell({ type: 'black' }),
      lightCell(),
    ]]

    assert.deepEqual([...computeIllumination(grid, 1, 4)].sort(), ['0,0', '0,1'])
  })

  it('reports visible bulb pairs and numbered-wall violations', () => {
    const state: LightUpState = {
      grid: [[
        lightCell({ hasBulb: true }),
        lightCell({ hasBulb: true }),
        lightCell({ type: 'black', clue: 0 }),
      ]],
      rows: 1,
      cols: 3,
      gameType: 'light-up',
    }

    assert.deepEqual([...getLightUpConflicts(state)].sort(), ['0,0', '0,1', '0,2'])
  })

  it('requires every white cell to be lit and conflict-free', () => {
    const state: LightUpState = {
      grid: [[lightCell({ hasBulb: true })]],
      rows: 1,
      cols: 1,
      gameType: 'light-up',
    }
    assert.equal(checkLightUpWin(state), true)

    state.grid[0][0].hasBulb = false
    assert.equal(checkLightUpWin(state), false)
  })

  it('recomputes illumination on a copy without trusting stale flags', () => {
    const state: LightUpState = {
      grid: [[lightCell({ hasBulb: true }), lightCell({ isIlluminated: false })]],
      rows: 1,
      cols: 2,
      gameType: 'light-up',
    }

    const next = applyIllumination(state)
    assert.equal(next.grid[0][1].isIlluminated, true)
    assert.equal(state.grid[0][1].isIlluminated, false)
    assert.notEqual(next.grid[0][1], state.grid[0][1])
  })
})

const mazeCell = (id: string, overrides: Partial<ShiftMazeCell> = {}): ShiftMazeCell => ({
  id,
  top: false,
  right: false,
  bottom: false,
  left: false,
  ...overrides,
})

describe('Shift Maze rules', () => {
  it('wraps movable row cells while keeping start/end anchors fixed', () => {
    const state: ShiftMazeState = {
      grid: [[
        mazeCell('start', { isStart: true }),
        mazeCell('a'),
        mazeCell('end', { isEnd: true }),
        mazeCell('b'),
      ]],
      rows: 1,
      cols: 4,
      gameType: 'shift-maze',
    }

    const shifted = shiftGrid(state, 'row', 0, 1)
    assert.deepEqual(shifted.grid[0].map((cell) => cell.id), ['start', 'b', 'end', 'a'])
    assert.deepEqual(state.grid[0].map((cell) => cell.id), ['start', 'a', 'end', 'b'])
  })

  it('requires reciprocal connections from the start to every end', () => {
    const connected: ShiftMazeState = {
      grid: [[
        mazeCell('start', { isStart: true, right: true }),
        mazeCell('middle', { left: true, right: true, isEnd: true }),
        mazeCell('end', { left: true, isEnd: true }),
      ]],
      rows: 1,
      cols: 3,
      gameType: 'shift-maze',
    }
    assert.equal(checkShiftMazeWin(connected), true)

    connected.grid[0][2].left = false
    assert.equal(checkShiftMazeWin(connected), false)
  })

  it('rejects boards without a start or an end', () => {
    const state: ShiftMazeState = {
      grid: [[mazeCell('only')]],
      rows: 1,
      cols: 1,
      gameType: 'shift-maze',
    }
    assert.equal(checkShiftMazeWin(state), false)
  })
})

describe('Tents and Trees validation', () => {
  const validState = (): TentsState => ({
    grid: [
      ['tree', 'tent'],
      ['grass', 'grass'],
    ],
    rows: 2,
    cols: 2,
    rowClues: [1, 0],
    colClues: [0, 1],
    gameType: 'tents-and-trees',
  })

  it('accepts a one-to-one orthogonal tree/tent matching with exact clues', () => {
    assert.equal(checkTentsWin(validState()), true)
  })

  it('reports overfilled rows, columns, and every tent in a touching pair', () => {
    const state = validState()
    state.grid[1][0] = 'tent'

    assert.deepEqual(getTentsConflicts(state), {
      overRows: [1],
      overCols: [0],
      touchingTents: [{ r: 0, c: 1 }, { r: 1, c: 0 }],
    })
    assert.equal(checkTentsWin(state), false)
  })

  it('rejects exact clue counts when a tent cannot be paired to a tree', () => {
    const state = validState()
    state.grid[0][0] = 'grass'
    state.grid[1][0] = 'tree'

    assert.equal(getTentsConflicts(state).touchingTents.length, 0)
    assert.equal(checkTentsWin(state), false)
  })

  it('handles malformed state defensively', () => {
    assert.deepEqual(getTentsConflicts(null as unknown as TentsState), {
      overRows: [],
      overCols: [],
      touchingTents: [],
    })
    assert.equal(checkTentsWin(null as unknown as TentsState), false)
  })
})
