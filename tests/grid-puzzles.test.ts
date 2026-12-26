import { strict as assert } from 'node:assert'
import { test } from 'node:test'
import {
  buildGridPuzzle, foldPairs, GRID_GAMES, gridWon, inspectNetwork, minimumFlips,
  moveGrid, type GridState, type Move,
} from '../lib/grid-puzzles'

function random(seed: number) {
  return () => {
    seed = (Math.imul(1664525, seed) + 1013904223) >>> 0
    return seed / (2**32)
  }
}

// The top row and left column are changed by only one axis each.
// Their shortest paths together certify a lower bound on the full board.
function foldDepth(start: GridState) {
  if (start.gameType !== 'fold') throw Error('expected paper')
  function distance(strip: number[], goal: number[]) {
    const q = [{ strip, steps: 0 }]
    const seen = new Set([strip.join('')])
    for (const item of q) {
      if (item.strip.join('') === goal.join('')) return item.steps
      for (let i=1; i<strip.length; i++) {
        const head = item.strip.slice(0,i)
        const next = head.concat([...head].reverse(), item.strip.slice(2*i)).slice(0,strip.length)
        const key = next.join('')
        if (seen.has(key)) continue
        seen.add(key)
        q.push({ strip: next, steps: item.steps+1 })
      }
    }
    return Infinity
  }
  const left = (b: number[]) => b.filter((_,i) => i%start.n === 0)
  return distance(left(start.board), left(start.goal)) +
    distance(start.board.slice(0,start.n), start.goal.slice(0,start.n))
}

const levels = ['Easy', 'Medium', 'Hard', 'Extreme']
for (const id of GRID_GAMES) for (const [rank, difficulty] of levels.entries()) {
  test(id+' · '+difficulty+' generates new solvable boards and survives a room round trip', () => {
    const starts = new Set<string>()
    for (let seed=1; seed<=32; seed++) {
      const { state, solution } = buildGridPuzzle(id, difficulty, random(seed))
      const roomSeed = JSON.stringify({ ...state, timeLimit: 180 })
      const host: GridState = JSON.parse(roomSeed)
      const guest: GridState = JSON.parse(roomSeed)
      assert.equal(host.gameType,id)
      assert.equal(host.n, {
        fold:[4,4,6,8], flip:[3,4,5,6], twiddle:[3,3,4,5], 'grid-shift':[4,4,5,6], untangle:[3,3,4,5],
      }[id][rank])
      assert.ok(!gridWon(host))
      assert.ok(!('solution' in host))
      starts.add(JSON.stringify(state))
      assert.deepEqual(buildGridPuzzle(id,difficulty.toLowerCase(),random(seed)).state,state)

      let play = host
      for (const move of solution) {
        const next = moveGrid(play,move)
        assert.notEqual(next,play)
        assert.equal(next.steps,play.steps+1)
        play = next
      }
      assert.ok(gridWon(play))
      assert.deepEqual(host,guest)
      assert.deepEqual(play.initial,guest.board)
      assert.equal(JSON.stringify(guest),roomSeed)
      if (id==='fold') assert.equal(foldDepth(host),[2,3,5,7][rank])
      if (id==='flip') assert.equal(minimumFlips(host.board,host.n),[3,5,8,13][rank])
      if (host.gameType==='untangle') {
        const slots=Array.from({length:host.n**2},(_,i)=>i)
        assert.equal(slots.length-host.board.length,[3,2,2,1][rank])
        for (const slot of slots) for (let node=0;node<host.board.length;node++) {
          const next: GridState = moveGrid(host,{kind:'untangle',node,slot})
          if (host.board.includes(slot)) assert.equal(next,host)
          assert.ok(!gridWon(next),'no single-move finishes')
        }
      }
    }
    assert.ok(starts.size>=8)
  })
}

test('fold prints only overlapping strips, including both third seams',()=>{
  assert.deepEqual(foldPairs(4,'column',2).slice(0,1),[[0,3]])
  assert.deepEqual(foldPairs(4,'row',3),[[8,12],[9,13],[10,14],[11,15]])
  assert.deepEqual(foldPairs(4,'column',3),[[2,3],[6,7],[10,11],[14,15]])
})

test('rotations and wrap-around shifts have inverse moves',()=>{
  const grid = buildGridPuzzle('grid-shift','Easy').state
  const start = {...grid,board:[1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16]}
  const shift: Move={kind:'grid-shift',axis:'row',index:0,turn:1}
  const after = moveGrid(start,shift)
  assert.deepEqual(after.board.slice(0,4),[4,1,2,3])
  assert.deepEqual(moveGrid(after,{...shift,turn:-1}).board,start.board)
  const twiddle=buildGridPuzzle('twiddle','Hard').state
  const turn: Move={kind:'twiddle',pivot:5,turn:1}
  assert.deepEqual(moveGrid(moveGrid(twiddle,turn),{...turn,turn:-1}).board,twiddle.board)
})

test('a knot lying on a foreign wire prevents a network win',()=>{
  const grid=buildGridPuzzle('untangle','Easy').state
  if (grid.gameType!=='untangle') throw Error('wrong type')
  const state={...grid,board:[0,2,1],edges:[[0,1] as [number,number]]}
  assert.equal(inspectNetwork(state).knots.size,1)
  assert.ok(!gridWon(state))
  assert.equal(moveGrid(state,{kind:'untangle',node:2,slot:-1}),state)
  assert.ok(gridWon(moveGrid(state,{kind:'untangle',node:2,slot:4})))
})

test('repetitive random input cannot produce a solved starting board',()=>{
  for (const id of GRID_GAMES) for (const d of levels) {
    for (const value of [0,.25,.5,.75,.999]) {
      const {state,solution}=buildGridPuzzle(id,d,()=>value)
      assert.ok(!gridWon(state),id+' '+d)
      assert.ok(gridWon(solution.reduce<GridState>((b,m)=>moveGrid(b,m),state)))
    }
  }
})
