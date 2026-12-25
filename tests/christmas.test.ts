import { test } from 'node:test'
import { strict as assert } from 'node:assert'
import { levels } from '../lib/christmas/levels'
import { generateFloor } from '../lib/christmas/endless'
import { canPlay, empty, readProgress, recordClear, rewards, tracks, totals, type Progress } from '../lib/christmas/progress'
import { chimneyPuzzle, shortest, sleighPuzzle, type Puzzle } from '../lib/christmas/puzzles'

function verify<S, M>(game: Puzzle<S,M>, par: number) {
  const moves = shortest(game)
  assert.ok(moves)
  assert.equal(moves.length, par)
  let current = game.start
  for (const move of moves) {
    assert.ok(!game.won(current))
    const next = game.apply(current, move)
    assert.ok(next)
    current = next
  }
  assert.ok(game.won(current))
}

for (const track of tracks) {
  assert.equal(levels[track].length, track === 'sleigh' ? 15 : 10)
  levels[track].forEach(({ stage, par }, i) => test(track + ' ' + (i+1) + ' · par ' + par, () => {
    if (i) assert.ok(levels[track][i-1].par < par)
    assert.ok(stage.every(row => row.length === stage[0].length))
    if (track === 'sleigh') {
      const game = sleighPuzzle(stage)
      assert.equal(stage.length, i < 10 ? 6 : i < 12 ? 7 : 8)
      assert.equal(stage[0].length, stage.length)
      assert.equal(stage.join('').match(/S/g)?.length, 2)
      assert.ok(stage.some(row => row.includes('SS')))
      for (const b of game.start) {
        assert.ok(b.length === 2 || b.length === 3)
        for (let j=0; j<b.length; j++) assert.equal(stage[b.y + (b.vertical ? j : 0)][b.x + (b.vertical ? 0 : j)], b.id)
      }
      verify(game, par)
    } else {
      const game = chimneyPuzzle(stage)
      assert.equal(stage.join('').match(/C/g)?.length, 1)
      assert.equal(stage.join('').match(/S/g)?.length, 1)
      verify(game, par)
    }
  }))
}

test('cannot skip a level or slide through another piece', () => {
  assert.equal(canPlay(empty,'chimney',2), false)
  assert.throws(() => recordClear(empty,'sleigh',2,4))
  const game = sleighPuzzle(levels.sleigh[0].stage)
  assert.equal(game.apply(game.start,{ id: 'S', by: 3 }), null)
})

test('a standing parcel needs the stars and cannot land on glass', () => {
  const game = chimneyPuzzle(['C##S##~*'])
  const left = game.apply(game.start, 'left')!
  const right = game.apply(game.start, 'right')!
  assert.equal(game.attempt(left, 'left'), 'stars')
  assert.equal(game.attempt(right, 'right'), 'thin')
})

const prizes: Record<string, Record<number, string>> = {
  sleigh: { 7: 'snowman', 15: 'rudolph' },
  chimney: { 5: 'gingerbread', 10: 'toymaker_elf' },
}

for (const first of tracks) test('reward milestones, replays and finishing ' + first + ' first', () => {
  let progress: Progress = empty
  for (const track of [first, ...tracks.filter(t => t !== first)]) {
    for (let n=1; n<=totals[track]; n++) {
      assert.equal(canPlay(progress,track,1,true), false)
      const { progress: next, earned } = recordClear(progress,track,n,45)
      const expected = prizes[track][n] ? [prizes[track][n]] : []
      if (track !== first && n === totals[track]) expected.push('christmas_spirit')
      assert.deepEqual(earned, expected)
      const retry = recordClear(next,track,n,39)
      assert.deepEqual(retry.earned, [])
      assert.equal(recordClear(retry.progress,track,n,40).progress[track][n-1],39)
      progress = retry.progress
    }
    assert.equal(canPlay(progress,track,totals[track]+1), false)
    assert.equal(canPlay(progress,track,1,true), true)
    assert.throws(() => recordClear(progress,track,2,32,true))
    for (let n=1; n<=12; n++) {
      const result = recordClear(progress,track,n,35,true)
      assert.deepEqual(result.earned, n === 10 ? [track === 'sleigh' ? 'jack_frost' : 'santa_claus'] : [])
      progress = result.progress
      assert.equal(progress.endless[track], n)
      assert.equal(recordClear(progress,track,1,28,true).progress, progress)
    }
  }
  assert.deepEqual(rewards(progress), ['snowman','rudolph','jack_frost','gingerbread','toymaker_elf','santa_claus','christmas_spirit'])
  assert.deepEqual(readProgress(JSON.parse(JSON.stringify(progress))),progress)
  assert.equal(empty.sleigh.length,0)
})

test('old 20-level save only unlocks Rooftop Endless and still needs five basic levels', () => {
  const old = { sleigh: Array(10).fill(30), chimney: Array(10).fill(32) }
  const progress = readProgress(old)
  assert.deepEqual(rewards(progress),['snowman','gingerbread','toymaker_elf'])
  assert.equal(canPlay(progress,'sleigh',11),true)
  assert.equal(canPlay(progress,'sleigh',1,true),false)
  assert.equal(canPlay(progress,'chimney',1,true),true)
  assert.throws(() => recordClear(progress,'sleigh',1,40,true))
  assert.deepEqual(readProgress({ ...old, endless: { sleigh: 99, chimney: -1 } }),progress)
})

for (const track of tracks) test(track + ' Endless floors are stable, distinct and solvable beyond floor 10', () => {
  const boards = new Set<string>()
  for (const n of [1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,100,1000]) {
    const floor = generateFloor(track, n)
    assert.deepEqual(generateFloor(track,n), floor)
    const { stage, par } = floor
    assert.ok(par >= 19)
    assert.ok(!boards.has(stage.join('/')))
    boards.add(stage.join('/'))
    if (track === 'sleigh') verify(sleighPuzzle(stage), par)
    else verify(chimneyPuzzle(stage), par)
  }
})
