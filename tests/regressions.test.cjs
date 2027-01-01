const { test } = require('node:test')
const assert = require('node:assert/strict')
const { readFileSync } = require('node:fs')
const path = require('node:path')
const ts = require('typescript')

// Only load the project's TypeScript modules. Substitute database boundaries in memory.
function loader(stubs = {}) {
  const cache = new Map()
  function load(name, base = path.join(__dirname, '..', 'lib')) {
    if (Object.hasOwn(stubs, name)) return stubs[name]
    if (name === '@/components/game-icons') return {}
    if (name.startsWith('@/')) return load('./' + name.slice(2), path.join(__dirname, '..'))
    if (!name.startsWith('.')) return require(name)
    const filename = require.resolve(path.resolve(base, name + '.ts'))
    if (cache.has(filename)) return cache.get(filename)
    const exports = {}
    cache.set(filename, exports)
    const js = ts.transpileModule(readFileSync(filename, 'utf8'), {
      compilerOptions: { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.CommonJS },
    }).outputText
    new Function('exports', 'require', js)(exports, child => load(child, path.dirname(filename)))
    return exports
  }
  return load
}

const load = loader()
const water = load('./watersort')
const { settleRound, clockAt, resultFor, advanceRound, RECONNECT_MS } = load('./pvp')
const { resumeSession, initialMistakes, trackMistakes } = load('./game-session')
const { roundSeed } = load('./round-seed')

for (const level of ['Easy', 'Medium', 'Hard', 'Extreme']) {
  test('Water Sort ' + level + ' solves 300 seeds using legal maximal pours', () => {
    for (let seed = 1; seed <= 300; seed++) {
      let s = seed
      const random = () => (s = (Math.imul(s, 1664525) + 1013904223) >>> 0) / 4294967296
      const { state, solution } = water.buildWaterSort(level, random)
      const { tubes, capacity } = state
      assert.ok(solution.length)
      assert.equal(water.checkWaterSortWin(tubes, capacity), false, 'already won: ' + seed)
      for (const { from, to } of solution) {
        assert.ok(water.canPour(tubes[from], tubes[to], capacity), 'invalid step in seed ' + seed)
        const { newSource, newDest } = water.pour(tubes[from], tubes[to], capacity)
        tubes[from] = newSource
        tubes[to] = newDest
      }
      assert.ok(water.checkWaterSortWin(tubes, capacity), 'unsolved: ' + seed)
    }
  })
}

test('Water Sort restores empty slots after an offline Firebase RTDB round trip', async () => {
  const fb = require('firebase/app')
  const db = require('firebase/database')
  const app = fb.initializeApp({ projectId: 'demo-test', databaseURL: 'https://demo-test.firebaseio.com' })
  const local = db.getDatabase(app)
  db.goOffline(local)
  const ref = db.ref(local, 'tubes')
  const tubes = [['A','B'], [], ['B','A'], [], ['C','C'], [], []]
  let stop
  try {
    const saved = await new Promise(resolve => {
      stop = db.onValue(ref, snap => { if (snap.exists()) resolve(snap.val()) })
      void db.set(ref, { tubes, tubeCount: tubes.length, capacity: 2 }).catch(() => {})
    })
    assert.deepEqual(water.restoreTubes(saved), tubes)
    assert.deepEqual(water.restoreTubes({ tubes: [['A','B'], ['B','A']], capacity: 2 }), [['A','B'], ['B','A'], [], []])
  } finally {
    stop?.()
    await fb.deleteApp(app)
  }
})

function room(format = 3) {
  return {
    metadata: { hostId: 'a', status: 'playing', timeLimit: 60, difficulty: 'Easy' },
    players: { a: { online: true }, b: { online: true } },
    state: {
      startedAt: 10000, seed: { gameType: 'flip', timeLimit: 60 },
      roundScores: { currentRound: 1, format, scores: { a: 0, b: 0 }, gamesSequence: ['flip','fog-labyrinth','fold'] },
    },
  }
}

test('A brief disconnect is reversible. The final result is shared and can only settle once', () => {
  const r = room()
  r.players.b = { online: false, disconnectedAt: 20000 }
  const deadline = 20000 + RECONNECT_MS
  assert.equal(settleRound(r, 1, 'a', 'disconnect', deadline - 1), undefined)
  const rejoined = structuredClone(r)
  rejoined.players.b.online = true
  assert.equal(settleRound(rejoined, 1, 'a', 'disconnect', deadline), undefined)
  const final = settleRound(r, 1, 'a', 'disconnect', deadline)
  assert.equal(final.metadata.status, 'finished')
  assert.equal(resultFor(final.state.winnerId, 'a'), 'victory')
  assert.equal(resultFor(structuredClone(final).state.winnerId, 'b'), 'defeat')
  assert.equal(settleRound(final, 1, 'a', 'disconnect', deadline + 1), undefined)
})

test('Restoring an expired game settles a draw. Unlimited time uses actual elapsed seconds', () => {
  const r = room(1)
  assert.equal(clockAt(r.state, 11000).countdown, 2)
  assert.equal(settleRound(r, 1, 'b', 'solved', 12000), undefined)
  assert.equal(settleRound(r, 1, 'b', 'timeout', 72999), undefined)
  assert.equal(settleRound(r, 1, 'a', 'timeout', 73000).metadata.status, 'draw')
  assert.equal(settleRound(r, 1, 'b', 'solved', 74000).state.result.reason, 'timeout')
  r.state.seed.timeLimit = 0
  assert.equal(clockAt(r.state, 93000).elapsed, 80)
  assert.equal(clockAt(r.state, 93000).secondsLeft, Infinity)
  assert.equal(settleRound(r, 1, 'a', 'timeout', 93000), undefined)
})

test('A reloaded series resumes with both votes, the correct board and no duplicate score', () => {
  const r = room()
  assert.equal(settleRound(r, 1, 'third', 'solved', 35000), undefined)
  const saved = structuredClone(settleRound(r, 1, 'a', 'solved', 35000))
  assert.equal(settleRound(saved, 1, 'b', 'solved', 35000), undefined)
  assert.equal(clockAt(saved.state, 56000).elapsed, 22)
  const seed = roundSeed('fog-labyrinth', 'Easy', 60)
  assert.equal(seed.gameType, 'fog-labyrinth')
  saved.players.a.readyForNext = true
  assert.equal(advanceRound(saved, 1, seed, 66000), undefined)
  saved.players.b.readyForNext = true
  const next = advanceRound(saved, 1, seed, 67000)
  assert.equal(next.state.roundScores.currentRound, 2)
  assert.equal(next.state.result, undefined)
  assert.equal(next.players.a.readyForNext, false)
  assert.equal(settleRound(next, 1, 'a', 'solved', 88000), undefined)
  const end = settleRound(next, 2, 'a', 'solved', 88000)
  assert.equal(end.metadata.status, 'finished')
  assert.deepEqual(end.state.roundScores.scores, { a: 2, b: 0 })
})

test('All 20 PvP seeds keep their identity and time limit', () => {
  for (const game of ["minesweeper","sudoku","water-sort","shikaku","kakuro","queens","pipes","binairo","bridges","futoshiki","light-up","shift-maze","tents-and-trees","fog-labyrinth","glyph-match","flip","fold","twiddle","grid-shift","untangle"]) {
    const seed = roundSeed(game, 'Easy', 90)
    assert.equal(seed.gameType, game)
    assert.equal(seed.timeLimit, 90)
  }
})

test('Solo excludes lost, finished, cross-game and retired saves. Empty rectangles are restored', () => {
  const mine = { gameType: 'minesweeper', difficulty: 'Easy', updatedAt: 1, currentState: { hitMine: false } }
  const invalid = {
    lost: { ...mine, currentState: { hitMine: true } },
    stale: { ...mine, currentState: { gameType: 'flip' } },
    done: { ...mine, isCompleted: true },
    retired: { ...mine, isSpooky: true },
  }
  assert.equal(resumeSession(invalid, 'minesweeper', 'Easy'), undefined)
  assert.equal(resumeSession({ ...invalid, mine }, 'minesweeper', 'Easy').id, 'mine')
  const fresh = { ...mine, gameType: 'shikaku', currentState: { grid: [[1]] } }
  assert.deepEqual(resumeSession({ fresh }, 'shikaku', 'Easy').currentState.rectangles, [])
})

function profile() {
  const data = { unlockedTags: ['existing'], stats: { flawless_streak: 9 } }
  let revision = 0
  const firestore = {
    doc: () => 'user',
    increment: delta => ({ delta }),
    arrayUnion: (...tags) => ({ tags }),
    async runTransaction(_, operation) {
      // Retry on write conflicts, as Firestore does when a document changed after get().
      while (true) {
        const before = revision
        const snapshot = structuredClone(data)
        let write
        const result = await operation({
          get: async () => ({ data: () => snapshot }),
          set: (_, fields, options) => { assert.equal(options.merge, true); write = fields },
        })
        if (revision !== before) continue
        if (write) {
          revision++
          for (const [key, value] of Object.entries(write)) {
            if (value.delta !== undefined) data[key] = (data[key] ?? 0) + value.delta
            else if (value.tags) data[key] = [...new Set([...data[key], ...value.tags])]
            else data[key] = value
          }
        }
        return result
      }
    },
  }
  const read = loader({
    'firebase/firestore': firestore, '@/lib/firebase': {},
    '../tags-config': { PLAYER_TAGS: {
      flawless: { id: 'flawless', conditionType: 'flawless_streak', targetValue: 10 },
      starter: { id: 'starter', conditionType: 'total_games', targetValue: 1 },
    } },
  })
  return { data, ...read('./services/user-stats') }
}

const win = { gameId: 'sudoku', mode: 'solo', resultId: '1', difficulty: 'Easy', isWin: true, timeSpent: 67 }
test('Concurrent saves merge history, tags and XP. Repeated result IDs are ignored', async () => {
  const { recordMatchResult, updateOceanProgress, data } = profile()
  await Promise.all([
    recordMatchResult('me', win), recordMatchResult('me', { ...win, resultId: '2', mode: 'pvp' }),
    recordMatchResult('me', win), updateOceanProgress('me', 5),
  ])
  assert.equal(data.totalMatches, 2)
  assert.equal(data.stats.total_games, 2)
  assert.equal(data.logicXP, 60)
  assert.equal(data.totalPvpMatches, 1)
  assert.equal(data.pvpWins, 1)
  assert.deepEqual(data.recentMatches.map(r => r.id).sort(), ['1', '2'])
  assert.deepEqual(data.unlockedTags.sort(), ['existing', 'starter', 'tsunami'])
})

test('Late event writes never reduce a record or remove rewards', async () => {
  const { updateOceanProgress, updateEndlessProgress, updateHexaHiveProgress, data } = profile()
  for (const [update, max] of [[updateOceanProgress,10], [updateEndlessProgress,30], [updateHexaHiveProgress,30]]) {
    await Promise.all([update('me', max), update('me', 1)])
    assert.equal(await update('me', 2), max)
  }
  assert.deepEqual(data.unlockedTags.sort(), ['existing','tsunami','leviatan','kraken','abyss_king','worker_bee','nectar','monarch'].sort())
})

test('Flawless 9/10 requires a measured error-free win', async () => {
  const clean = trackMistakes(initialMistakes('sudoku'), { gameType: 'sudoku', solution: [[1]], board: [[1]] })
  const wrong = trackMistakes(clean, { gameType: 'sudoku', solution: [[1]], board: [[2]] })
  assert.equal(wrong, 1)
  assert.equal(initialMistakes('flip'), undefined)
  for (const [errorsMade, isWin, qualifies] of [[clean,true,true],[wrong,true,false],[undefined,true,false],[0,false,false]]) {
    const { recordMatchResult, data } = profile()
    await recordMatchResult('me', { ...win, errorsMade, isWin })
    assert.equal(data.stats.flawless_streak, qualifies ? 10 : 0)
    assert.equal(data.unlockedTags.includes('flawless'), qualifies)
  }
})

// Run hook effects with controlled subscription and I/O boundaries. Re-render from
// the same hook slots after delivery, then check the public return values.
function engineFixture(t, mode, { guest, offline } = {}) {
  const hooks = [], effects = [], subscriptions = new Set(), writes = [], results = []
  const paths = new Map()
  let cursor = 0, mounted = false, serial = 0
  const react = {
    useState(initial) {
      const index = cursor++
      if (!mounted) hooks[index] = initial
      return [hooks[index], value => { hooks[index] = typeof value === 'function' ? value(hooks[index]) : value }]
    },
    useEffect(fn) { if (!mounted) effects.push(fn) },
    useRef(initial) {
      const index = cursor++
      return hooks[index] ??= { current: initial }
    },
    useCallback(fn) { return fn },
  }
  const snap = value => ({ val: () => value, exists: () => value != null })
  const emit = (path, value) => {
    paths.set(path, value)
    for (const entry of subscriptions) if (entry.path === path) entry.onData(snap(value))
  }
  const database = {
    ref: (_, path) => path,
    async get() {
      if (offline) throw Error('read failed')
      return snap(null)
    },
    onValue(path, onData, onError) {
      const entry = { path, onData, onError }
      subscriptions.add(entry)
      return () => subscriptions.delete(entry)
    },
    onDisconnect: () => ({ update: async () => {}, cancel: async () => {}, set: async () => {} }),
    async runTransaction(path, apply) {
      const next = apply(paths.get(path))
      if (next) emit(path, next)
      return { committed: !!next }
    },
    serverTimestamp: () => Date.now(),
    push: () => ({ key: String(++serial) }),
    async set(path, value) { writes.push({ path, value }) },
    async update(path, value) { writes.push({ path, value }) },
  }
  const read = loader({
    react, 'firebase/database': database, '@/lib/firebase': {},
    'next/navigation': { useRouter: () => ({}) },
    '@/components/auth-provider': { useAuth: () => ({ isLoading: false, user: guest ? null : { uid: 'a' } }) },
    '@/lib/services/save-result': {
      saveResult: async (_, match) => results.push(match),
      saveWithRetry: write => write(),
    },
    '@/lib/round-seed': { roundSeed },
    '@/lib/game-session': load('./game-session'),
    'firebase/firestore': { doc: () => ({}), getDoc: async () => ({ exists: () => false }) },
    '@/lib/tags-config': {},
  })
  const user = read('../hooks/useGameEngine')
  const lobby = read('../hooks/useLobby')
  const presence = read('../hooks/usePresence')
  const oldDoc = global.document, oldWindow = global.window
  global.document = global.window = new EventTarget()
  const render = () => {
    cursor = 0
    presence.usePresence(guest ? undefined : 'a')
    return mode === 'lobby' ? lobby.useLobby('TESTQA') :
      user.useGameEngine({ mode, matchId: 'TESTQA', gameType: 'minesweeper' })
  }
  const initial = render()
  mounted = true
  const [unmountPresence, ...cleanups] = effects.map(fn => fn())
  const unmount = () => { for (const fn of cleanups.splice(0)) fn?.() }
  t.after(() => {
    unmount()
    unmountPresence?.()
    global.window = oldWindow
    global.document = oldDoc
  })
  return { render, initial, subscriptions, emit, unmount, results, writes }
}

const tick = () => new Promise(resolve => setImmediate(resolve))
for (const mode of ['solo', 'lobby', 'pvp']) {
  test(mode + ' exits loading on read failure and keeps the global presence subscription', async t => {
    const { subscriptions, render, unmount } = engineFixture(t, mode, { offline: true })
    if (mode === 'pvp') {
      const entry = [...subscriptions].find(entry => entry.path === 'rooms/TESTQA')
      entry.onError(Error('unavailable'))
    }
    await tick()
    assert.equal(render().isLoading, false)
    assert.ok(render().error)
    unmount()
    assert.deepEqual([...subscriptions].map(s => s.path), ['.info/connected'])
  })
}

test('A guest joining PvP gets a sign-in prompt without subscribing to the room', t => {
  const { initial, subscriptions } = engineFixture(t, 'pvp', { guest: true })
  assert.equal(initial.isLoading, false)
  assert.match(initial.error, /sign in/i)
  assert.equal(subscriptions.size, 0)
})

test('Solo commits a mine loss once and never flushes it to a subsequent session', async t => {
  const { render, writes, results, unmount } = engineFixture(t, 'solo')
  await tick()
  const engine = render()
  const mine = { gameType: 'minesweeper', hitMine: false }
  await engine.createSession(mine)
  engine.updateState({ ...mine, hitMine: true }, 4)
  await Promise.all([engine.markComplete(4, false), engine.markComplete(4, false)])
  await engine.createSession(mine)
  engine.updateState(mine, 2)
  unmount()
  assert.equal(results.length, 1)
  assert.equal(results[0].isWin, false)
  const finish = writes.find(w => w.value.isCompleted)
  assert.equal(finish.path.key, '1')
  assert.equal(finish.value.outcome, 'lost')
  assert.equal(finish.value.personalBest, undefined)
  assert.equal(writes.at(-1).path.key, '2')
  assert.equal(writes.at(-1).value.currentState.hitMine, false)
})

test('PvP settles immediately after loading past the deadline, even without new events', async t => {
  const { emit, render } = engineFixture(t, 'pvp')
  const expired = room(1)
  expired.state.startedAt = Date.now() - 90000
  emit('.info/connected', true)
  emit('rooms/TESTQA', expired)
  await tick()
  assert.equal(render().secondsLeft, 0)
  assert.equal(render().matchResult, 'draw')
})

test('PvP replays a saved result once and recovers readiness on reload', async t => {
  const { emit, render, results } = engineFixture(t, 'pvp')
  const saved = settleRound(room(), 1, 'b', 'solved', 19000)
  saved.players.a.readyForNext = true
  emit('.info/connected', true)
  emit('rooms/TESTQA', saved)
  emit('rooms/TESTQA', structuredClone(saved))
  await tick()
  assert.equal(render().roundResult, 'defeat')
  assert.equal(render().roundScores.readyForNext.a, true)
  assert.equal(results.length, 1)
  assert.equal(results[0].timeSpent, 6)
  assert.equal(results[0].isWin, false)
})

const inventory = loader({ '@/components/events/ocean/ocean-tags': {} })
const { inventoryItems, selectTags, RARITIES } = inventory('./tag-inventory')
const { getAllTags } = inventory('./tags-config')
const inventoryFor = stats => inventoryItems(getAllTags(), stats, key => key)

test('Inventory hides unearned secrets before counting, grouping, searching and pagination', () => {
  const items = inventoryFor({ unlockedTags: ['kraken', 'kraken'], stats: { manual_grant: 999 } })
  assert.equal(items.filter(item => item.tag.id === 'kraken').length, 1)
  assert.deepEqual(items.filter(item => item.tag.isSecret).map(item => item.tag.id), ['kraken'])
  assert.equal(selectTags(items, 'pioneer', 'all', 'az', 'en').length, 0)
  const grouped = RARITIES.flatMap(rarity => items.filter(item => item.tag.rarity === rarity))
  assert.equal(grouped.length, items.length)
  assert.equal(new Set(grouped.map(item => item.tag.id)).size, items.length)
})

test('Inventory uses actual Bee, bot, Christmas and tier progress and preserves awarded tags', () => {
  const data = { hexa_hive_progress: 20, bot_nemo_wins: 4, christmas_sleigh: 7,
    unlockedTags: ['flawless'], stats: { fold_wins: 52, flawless_streak: 0 } }
  const items = inventoryFor(data)
  const entry = id => items.find(item => item.tag.id === id)
  assert.equal(entry('nectar').unlocked, true)
  assert.equal(entry('monarch').unlocked, false)
  assert.equal(entry('monarch').value, 20)
  assert.equal(entry('snowman').unlocked, true)
  assert.equal(entry('flawless').unlocked, true)
  assert.equal(entry('paper_crane').tier, 2)
  assert.equal(entry('paper_crane').goal, 100)
  const locked = selectTags(items, '', 'locked', 'progress', 'en')
  assert.equal(locked[0].tag.id, 'first_contact')
  assert.ok(locked.every(item => !item.unlocked))
  const owned = selectTags(items, '', 'owned', 'rarity', 'en')
  assert.equal(owned.length + locked.length, items.length)
  assert.ok(owned.every(item => item.unlocked))
})

test('Inventory searches Vietnamese names without accents and sorts by the translated label', () => {
  const names = ['Ong Thợ', 'Đấu sĩ', 'Anh hùng']
  const items = names.map((name, index) => ({ name, unlocked: index === 1 }))
  const find = (term, order) => selectTags(items, term, 'all', order, 'vi').map(item => item.name)
  assert.deepEqual(find('  DAU si ', 'az'), ['Đấu sĩ'])
  assert.deepEqual(find('ong tho', 'az'), ['Ong Thợ'])
  assert.deepEqual(find('', 'az'), ['Anh hùng', 'Đấu sĩ', 'Ong Thợ'])
  assert.deepEqual(find('', 'za'), ['Ong Thợ', 'Đấu sĩ', 'Anh hùng'])
  assert.equal(find('', 'rarity')[0], 'Đấu sĩ')
  assert.deepEqual(items.map(item => item.name), names)
})

const { calculateCompletion } = inventory('./services/achievement-service')
const { GAMES } = inventory('./games')
function finish(data, params = {}) {
  const match = { ...win, ...params }
  const { newStats, newlyUnlockedTags } = calculateCompletion(match, data)
  data.stats = newStats
  data.unlockedTags = [...(data.unlockedTags ?? []), ...newlyUnlockedTags]
  if (match.mode === 'pvp') {
    data.totalPvpMatches = (data.totalPvpMatches ?? 0) + 1
    data.pvpWins = (data.pvpWins ?? 0) + Number(match.isWin)
  }
  return newlyUnlockedTags
}

test('Total wins, fast wins and main game coverage advance independently', () => {
  const data = {}
  const fast = { timeElapsed: 60 }
  assert.deepEqual(finish(data, fast), ['first_solve'])
  for (let i = 1; i < 9; i++) finish(data, fast)
  assert.ok(!data.unlockedTags.includes('polymath'))
  assert.ok(finish(data, { timeElapsed: 61 }).includes('polymath'))
  assert.ok(finish(data, fast).includes('quick_thinker'))
  assert.equal(data.stats.unique_games_won, 1)
  assert.ok(!data.unlockedTags.includes('explorer'))
  for (let i = 10; i < 49; i++) finish(data, fast)
  assert.ok(!data.unlockedTags.includes('lightning_reflex'))
  assert.ok(finish(data, fast).includes('lightning_reflex'))
  assert.equal(data.stats.fast_wins, 50)

  const collection = { stats: { played_event_mid_autumn: 1, unique_games_won: 1, all_games_played: 1 } }
  const coverage = { 5: 'curious_mind', 10: 'explorer', 15: 'all_rounder', 20: 'grand_tour' }
  for (const [i, game] of GAMES.entries()) {
    const earned = finish(collection, { gameId: game.id })
    assert.equal(collection.stats.unique_games_won, i + 1)
    assert.deepEqual(earned.filter(id => Object.values(coverage).includes(id)), coverage[i+1] ? [coverage[i+1]] : [])
    assert.equal(inventoryFor(collection).find(item => item.tag.id === 'grand_tour').unlocked, i+1 === 20)
  }
})

test('PvP cumulative milestones survive losses, and Comeback needs a win after at least five losses', () => {
  const pvp = { mode: 'pvp' }
  const loss = { ...pvp, isWin: false }
  const data = {}
  for (let i = 0; i < 4; i++) finish(data, loss)
  assert.ok(finish(data, pvp).includes('arena_rookie'))
  assert.ok(!data.unlockedTags.includes('comeback'))
  for (let i = 0; i < 6; i++) finish(data, loss)
  finish(data)
  assert.ok(!data.unlockedTags.includes('comeback'))
  assert.equal(inventoryFor(data).find(item => item.tag.id === 'comeback').value, 5)
  assert.ok(finish(data, pvp).includes('comeback'))
  for (let count = 3; count <= 50; count++) {
    finish(data, loss)
    const earned = finish(data, pvp)
    assert.equal(earned.includes('duelist'), count === 20)
    assert.equal(earned.includes('gladiator'), count === 50)
  }
  const tag = inventoryFor({ unlockedTags: ['gladiator'] }).find(item => item.tag.id === 'gladiator')
  assert.equal(tag.unlocked, true)
  assert.equal(tag.tag.rarity, 'epic')
})

test('Mine Magnet counts only Minesweeper losses and survives subsequent wins', () => {
  const data = {}
  const mine = { gameId: 'minesweeper' }
  finish(data, { ...mine, isWin: false })
  finish(data, mine)
  for (let i = 0; i < 19; i++) finish(data, { ...mine, isWin: false })
  finish(data, { isWin: false })
  assert.ok(!data.unlockedTags.includes('mine_magnet'))
  assert.ok(finish(data, { ...mine, isWin: false, mode: 'pvp' }).includes('mine_magnet'))
  finish(data, mine)
  assert.equal(data.stats.minesweeper_loss_streak, 0)
  assert.equal(inventoryFor(data).find(item => item.tag.id === 'mine_magnet').unlocked, true)
})

test('Rate tags use strict boundaries and the current result, preserving a qualifying old record', () => {
  for (const [totalPvpMatches, pvpWins, common, epic] of [
    [50,50,false,false], [51,26,true,false], [51,36,true,true],
    [60,30,false,false], [60,42,true,false], [60,43,true,true],
  ]) {
    const items = inventoryFor({ totalPvpMatches, pvpWins })
    assert.equal(items.find(item => item.tag.id === 'upper_hand').unlocked, common)
    assert.equal(items.find(item => item.tag.id === 'dominator').unlocked, epic)
  }
  const data = { totalPvpMatches: 50, pvpWins: 35 }
  const earned = finish(data, { mode: 'pvp' })
  assert.ok(earned.includes('dominator') && earned.includes('upper_hand'))
  assert.ok(!finish(data, { mode: 'pvp', isWin: false }).includes('dominator'))
  const legacy = { totalPvpMatches: 51, pvpWins: 36 }
  assert.ok(finish(legacy, { mode: 'pvp', isWin: false }).includes('dominator'))
  assert.equal(inventoryFor(legacy).find(item => item.tag.id === 'dominator').unlocked, true)
})
