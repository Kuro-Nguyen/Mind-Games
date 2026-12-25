import { levels } from './levels'
import type { Track } from './progress'
import { chimneyPuzzle, shortest, sleighPuzzle, type IceState, type Stage } from './puzzles'

export type Floor = { stage: Stage, par: number }

// Keep a floor stable on refresh, even when the player changes devices.
function randomFor(floor: number) {
  let seed = (floor ^ Math.floor(floor / 2 ** 32)) >>> 0
  return (limit: number) => {
    seed = (seed + 0x6d2b79f5) | 0
    let x = Math.imul(seed ^ (seed >>> 15), seed | 1)
    x ^= x + Math.imul(x ^ (x >>> 7), x | 61)
    return Math.floor(((x ^ (x >>> 14)) >>> 0) * limit / 2 ** 32)
  }
}

// Separate from the campaign. Start with a known solvable traffic pattern,
// shuffle the ice by legal slides, then try extra obstructions in free spaces.
const lakes = [
  '......./EEEDDII/SSA..H./JJA..HF/.GBMMCF/.GBKNCO/LLLKN.O',
  '..U.JTTN/Q.U.JA.N/Q.USSA.E/KMMMBCCE/KDOOB.LL/RD.GGGII/RD..HFFF/RPP.H...',
  '.LLLOUQ./EEEFOUQ./N..FBBDD/NSSFT..H/I...T..H/IGGJJCCC/AAAK..MP/RR.K..MP',
  'PABBBCCC/PADDE.../PA.GEHHF/.SSGEK.F/QIJJJK.F/QI...K.U/QLLMMNNU/TTTOORRR',
  'DDDAGGG/H..AM../HJJAM.E/H.SSM.E/LLK.FFE/O.KNNPP/OCCBBII',
  '...DTA../CCCDTA../PP.DUUEE/B.SSM..G/B.LLM..G/FHHIIJJJ/F..KRR.Q/NNNKOO.Q',
  'III..L./M.DKKL./M.DAEEE/MSSAGC./FHHAGC./F..NOO./JJJNBBB',
  '.AAAL.../CCCDL.../B..DEEFF/BSSDO.../N.JJO.QQ/NGGHHIII/TTTPUUUR/MMMPKKKR',
  'F..HOKK/F..HO.N/J.GGG.N/J..CSSB/DDDC..B/L..IIIB/LMMEEAA',
  '.LCCCHH/.LEGGGM/JJE...M/OOEDDBI/PSSK.BI/P.AK.B./..ANNFF',
  '...EA..B/DDDEARRB/CNNEFFGG/C.SSO.../H.UUO.TT/HIIQQJJJ/MMMK...L/...KPPPL',
  'F..H..M/F.NH..M/J.NCGGG/JSSCO../KDDDO.B/K..IIIB/LLEEAAB',
  '...MALLL/PPPMA..G/UTBBADDG/UT.SSCR./UTFFFCRQ/NHE..IRQ/NHE..IOO/NHEJJKKK',
  '...D.A../CCCD.ATT/B..DEEFF/B.SSN..G/U.MMNOOG/UHHIIJJJ/U..KPP.L/QQQKRR.L',
  'JJJ..M./N.ELLM./N.EAFFF/NSSAHDB/GIIAHDB/G..O..B/KKKOCCC',
  '...BPK../QQQBPKNN/A..BCCDD/A.SSM.../L.IIM.UU/LRREEFFF/GGGOTTTH/JJJO...H',
]

function pack(blocks: IceState, width: number) {
  const grid = Array.from({ length: width }, () => Array<string>(width).fill('.'))
  for (const b of blocks) {
    for (let i = 0; i < b.length; i++) {
      grid[b.y + (b.vertical ? i : 0)][b.x + (b.vertical ? 0 : i)] = b.id
    }
  }
  return grid.map(row => row.join(''))
}

function iceFloor(n: number): Floor {
  const random = randomFor(n)
  // Keep the four introductory patterns out of the later rotation.
  const index = n <= lakes.length ? n - 1 : 4 + (n - 5) % (lakes.length - 4)
  const start = lakes[index].split('/')
  if (random(2)) start.reverse()
  const game = sleighPuzzle(start)
  const min = index < 10 ? 19 + index : 24
  let state = game.start
  const slides = 4 + random(8)
  for (let i = 0; i < slides; i++) {
    const choices = game.moves(state)
    state = game.apply(state, choices[random(choices.length)])!
  }
  const base = pack(state, start.length)
  const spaces = []
  for (let y = 0; y < base.length; y++) for (let x = 0; x < base.length; x++) {
    if (base[y][x] !== '.') continue
    if (base[y + 1]?.[x] === '.') spaces.push({ x, y, vertical: true })
    if (base[y][x + 1] === '.' && !base[y].includes('S')) spaces.push({ x, y, vertical: false })
  }
  for (let i = 0; i < 3 && spaces.length; i++) {
    const [spot] = spaces.splice(random(spaces.length), 1)
    const stage = pack([...state, { ...spot, id: 'Z', length: 2 }], base.length)
    const par = shortest(sleighPuzzle(stage))?.length
    if (par && par >= min) return { stage, par }
  }
  const par = shortest(sleighPuzzle(base))!.length
  if (par >= min) return { stage: base, par }
  return { stage: start, par: shortest(game)!.length }
}

function roofFloor(n: number): Floor {
  const random = randomFor(n)
  const width = 9 + random(3), height = 7 + random(2)
  const stars = n < 5 ? 3 : 4
  const target = 23 + Math.min(n, 10)
  let best: Floor | undefined
  for (let attempt = 0; attempt < 28; attempt++) {
    const grid = Array.from({ length: height }, () =>
      Array.from({ length: width }, (): string => random(100) < 18 ? '.' : '#'))
    const tiles = []
    for (let y = 0; y < height; y++) for (let x = 0; x < width; x++) {
      if (grid[y][x] === '.') continue
      const neighbors = [grid[y][x-1], grid[y][x+1], grid[y-1]?.[x], grid[y+1]?.[x]]
      if (neighbors.filter(c => c === '#').length < 2) grid[y][x] = '.'
      else tiles.push({ x, y })
    }
    const left = tiles.filter(t => t.x < 2)
    const right = tiles.filter(t => t.x >= width - 2)
    if (!left.length || !right.length || tiles.length < width * height / 2) continue
    const start = left[random(left.length)], end = right[random(right.length)]
    grid[start.y][start.x] = 'S'
    grid[end.y][end.x] = 'C'
    const free = tiles.filter(t => t !== start && t !== end)
    for (let i = 0; i < stars + 5; i++) {
      const [{ x, y }] = free.splice(random(free.length), 1)
      grid[y][x] = i < stars ? '*' : '~'
    }
    const stage = grid.map(row => row.join(''))
    const par = shortest(chimneyPuzzle(stage))?.length
    if (!par) continue
    if (par >= target) return { stage, par }
    if (!best || par > best.par) best = { stage, par }
  }
  if (best && best.par >= 22) return best
  // Bounded work on slow devices. Mirroring preserves the solution length.
  const last = levels.chimney[levels.chimney.length - 1]
  const stage = last.stage.map(row => [...row].reverse().join(''))
  if (random(2)) stage.reverse()
  return { stage, par: last.par }
}

export function generateFloor(track: Track, n: number): Floor {
  if (!Number.isSafeInteger(n) || n < 1) throw new Error('Invalid floor')
  return track === 'sleigh' ? iceFloor(n) : roofFloor(n)
}
