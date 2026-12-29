import { strict as assert } from 'node:assert'
import { test } from 'node:test'
import { bots, botIds, type Settings, initialScore, scoreRound } from '../lib/bots/roster'
import { emptyStats, addMatch, type BotStats, type MatchRecord } from '../lib/bots/record'
import { prepareRound, generateBoard, timeline, plan, type Board } from '../lib/bots/round'
import { checkQueensWin } from '../lib/queens'
import { buildGridPuzzle, GRID_GAMES, gridWon, moveGrid } from '../lib/grid-puzzles'
import { gridTimeline, planGrid } from '../lib/bots/grid'

const settings: Settings = { bot: 'nemo', game: 'queens', difficulty: 'Easy', limit: 600, format: 1 }

test('BO1, BO3, BO5 and ties', () => {
  assert.equal(scoreRound(initialScore, 'draw', 1).match, 'draw')
  const first = scoreRound(initialScore, 'win', 3)
  assert.equal(first.match, null)
  const second = scoreRound(first.score, 'win', 3)
  assert.equal(second.match, 'win')
  assert.equal(scoreRound(second.score, 'loss', 5).match, null)
  assert.equal(scoreRound(second.score, 'win', 5).match, 'win')
  assert.equal(scoreRound({ player: 0, bot: 2, rounds: 2 }, 'loss', 5).match, 'loss')
  assert.equal(scoreRound({ player: 1, bot: 1, rounds: 2 }, 'draw', 3).match, 'draw')
})

test('five match wins on the same game for each tag, independent of format and other bots', () => {
  const unlocks = ['first_contact', 'machine_breaker', 'cyber_hunter', 'singularity']
  let stats: BotStats = emptyStats
  for (const [index, bot] of botIds.entries()) {
    for (let i = 0; i < 8; i++) {
      const result = i === 0 ? 'loss' : i === 1 ? 'draw' : 'win'
      const record: MatchRecord = {
        ...settings, bot, result, id: bot + i, seconds: 10, date: i,
        score: result === 'win' ? { player: 2, bot: 0, rounds: 2 } : scoreRound(initialScore, result, 1).score,
        format: result === 'win' ? 3 : 1,
      }
      const updated = addMatch(stats, record)
      assert.equal(updated.earned, i === 6 ? unlocks[index] : null)
      stats = updated.stats
      assert.equal(stats.wins[bot], Math.max(0, i - 1))
      assert.equal(addMatch(stats, record).stats, stats)
    }
  }
  assert.equal(stats.played, 32)
  assert.equal(stats.history.length, 20)
  assert.deepEqual(emptyStats.wins, {})
})

test('verified moves do not modify the starting board', () => {
  const board = generateBoard(settings)
  if (board.gameType !== 'queens') throw Error()
  const copy = structuredClone(board)
  const moves = plan(board, bots.rachael)
  assert.deepEqual(board, copy)
  for (const { target } of moves) copy.grid[Math.floor(target / copy.width)][target % copy.width].hasQueen = true
  assert.ok(checkQueensWin(copy))
})

test('both players start at the safe reveal and mines add five seconds', () => {
  const board = generateBoard({ ...settings, game: 'minesweeper' })
  if (board.gameType !== 'minesweeper') throw Error()
  assert.ok(board.board[0][0].isRevealed)
  const ticks = timeline(board, [{ action: 'mine', target: 3, progress: 0 }, { action: 'play', target: 4, progress: 1 }], bots.micky)
  assert.equal(ticks[2].at - ticks[1].at, 5000)
  assert.equal(ticks[2].count, ticks[1].count)
})

const games = [
  'minesweeper', 'sudoku', 'water-sort', 'shikaku', 'kakuro', 'queens', 'pipes', 'binairo',
  'bridges', 'futoshiki', 'light-up', 'shift-maze', 'tents-and-trees', 'fog-labyrinth', 'glyph-match',
  ...GRID_GAMES,
] satisfies Board['gameType'][]

for (const game of games) {
  test(game + ' · all four opponents at all puzzle levels', () => {
    for (const difficulty of ['Easy', 'Medium', 'Hard', 'Extreme'] as const) {
      for (const bot of botIds) {
        const { board, ticks } = prepareRound({ ...settings, game, difficulty, bot })
        assert.equal(board.gameType, game)
        assert.equal(ticks[0].percent, 0)
        assert.equal(ticks.at(-1)?.percent, 100)
        assert.ok(ticks.at(-1)!.count > 0)
        for (let i = 1; i < ticks.length; i++) {
          assert.ok(ticks[i].at > ticks[i - 1].at)
          assert.ok(ticks[i].percent >= ticks[i - 1].percent)
          assert.ok(!('target' in ticks[i]))
        }
      }
    }
  })
}

for (const game of GRID_GAMES) {
  test(game + ' · legal bot solutions, tempo and privacy on identical positions', () => {
    let seed = 1741
    const random = () => ((seed = (1664525 * seed + 1013904223) >>> 0) / 4294967296)
    const previous = botIds.map(() => 0)
    for (const difficulty of ['Easy', 'Medium', 'Hard', 'Extreme'] as const) {
      const { state, solution } = buildGridPuzzle(game, difficulty, random)
      const before = structuredClone(state)
      let slower = Infinity
      for (const [index, id] of botIds.entries()) {
        const bot = bots[id]
        const path = planGrid(state, bot, solution)
        let position = state
        for (const move of path) {
          assert.equal(gridWon(position), false)
          const after = moveGrid(position, move)
          assert.notEqual(position, after)
          position = after
        }
        assert.ok(gridWon(position))
        assert.deepEqual(state, before)
        const ticks = gridTimeline(state, path, bot, difficulty, () => .5)
        const finish = ticks.at(-1)!
        assert.equal(finish.count, position.steps)
        assert.equal(finish.percent, 100)
        assert.ok(ticks.slice(0, -1).every(t => t.percent < 100))
        assert.ok(finish.at < slower, id + ' should be faster than the previous bot')
        assert.ok(finish.at > previous[index], difficulty + ' should require more time')
        previous[index] = finish.at
        slower = finish.at
        const revisions = gridTimeline(state, path, bot, difficulty, () => 0)
        assert.ok(revisions.some(t => t.action === 'revise'))
        assert.ok(revisions.at(-1)!.at > finish.at)
        for (const tick of revisions) {
          assert.deepEqual(Object.keys(tick).sort(), ['action', 'at', 'count', 'percent'])
        }
      }
    }
  })
}

test('grid races require a real finish and never include the private route', () => {
  const { board } = prepareRound({ ...settings, game: 'fold' })
  if (board.gameType !== 'fold') throw Error()
  assert.deepEqual(board.board, board.initial)
  assert.ok(!('solution' in board))
  assert.throws(() => gridTimeline(board, [], bots.nemo, 'Easy'))
  assert.throws(() => gridTimeline(board, [{ kind: 'fold', axis: 'row', crease: 0 }], bots.nemo, 'Easy'))
})
