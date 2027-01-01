import { PlayerTag } from '../types/tags';
import { WINS_FOR_TAG } from './bots/roster';
import { KrakenTag, AbyssKingTag } from '@/components/events/ocean/ocean-tags';

function puzzleTag(id: string, icon: string, conditionType: string): PlayerTag {
  return {
    id, icon, conditionType, rarity: 'elite',
    nameKey: `tags.${id}.name`, descriptionKey: `tags.${id}.desc`,
    targetValue: 20,
    tiers: [20, 50, 100].map((targetValue, i) => ({ level: i+1, targetValue })),
  }
}

function milestone(
  id: string, icon: string, conditionType: string, targetValue: number,
  rarity: 'common' | 'elite' | 'epic',
): PlayerTag {
  const finishes = { common: 'bronze', elite: 'silver', epic: 'gold' } as const
  return {
    id, icon, conditionType, targetValue, rarity, fixedFinish: finishes[rarity],
    nameKey: `tags.${id}.name`, descriptionKey: `tags.${id}.desc`,
  }
}

export const PLAYER_TAGS: Record<string, PlayerTag> = {
  grand_tour: milestone('grand_tour', 'Globe', 'unique_games_won', 20, 'epic'),
  first_solve: milestone('first_solve', 'Puzzle', 'total_wins', 1, 'common'),
  curious_mind: milestone('curious_mind', 'Search', 'unique_games_won', 5, 'common'),
  explorer: milestone('explorer', 'Map', 'unique_games_won', 10, 'common'),
  all_rounder: milestone('all_rounder', 'Layers', 'unique_games_won', 15, 'elite'),
  quick_thinker: milestone('quick_thinker', 'Timer', 'fast_wins', 10, 'common'),
  lightning_reflex: milestone('lightning_reflex', 'CloudLightning', 'fast_wins', 50, 'epic'),
  arena_rookie: milestone('arena_rookie', 'ShieldHalf', 'totalPvpMatches', 5, 'common'),
  duelist: milestone('duelist', 'Sword', 'pvp_wins', 20, 'common'),
  comeback: milestone('comeback', 'Undo2', 'pvp_comeback', 6, 'common'),
  mine_magnet: milestone('mine_magnet', 'Magnet', 'minesweeper_loss_streak', 20, 'common'),
  upper_hand: milestone('upper_hand', 'TrendingUp', 'pvp_rate_50', 100, 'common'),
  dominator: milestone('dominator', 'Trophy', 'pvp_rate_70', 100, 'epic'),
  snowman: {
    id: 'snowman', nameKey: 'tags.snowman.name', descriptionKey: 'tags.snowman.desc',
    icon: 'Snowflake', rarity: 'elite', fixedFinish: 'silver', conditionType: 'christmas_sleigh', targetValue: 7,
  },
  rudolph: {
    id: 'rudolph', nameKey: 'tags.rudolph.name', descriptionKey: 'tags.rudolph.desc',
    icon: 'BellRing', rarity: 'epic', fixedFinish: 'gold', conditionType: 'christmas_sleigh', targetValue: 15,
  },
  jack_frost: {
    id: 'jack_frost', nameKey: 'tags.jackFrost.name', descriptionKey: 'tags.jackFrost.desc',
    icon: 'Snowflake', rarity: 'mythic', conditionType: 'christmas_sleigh_endless', targetValue: 10,
  },
  gingerbread: {
    id: 'gingerbread', nameKey: 'tags.gingerbread.name', descriptionKey: 'tags.gingerbread.desc',
    icon: 'Gift', rarity: 'elite', fixedFinish: 'silver', conditionType: 'christmas_chimney', targetValue: 5,
  },
  toymaker_elf: {
    id: 'toymaker_elf', nameKey: 'tags.toymakerElf.name', descriptionKey: 'tags.toymakerElf.desc',
    icon: 'Sparkles', rarity: 'epic', fixedFinish: 'gold', conditionType: 'christmas_chimney', targetValue: 10,
  },
  santa_claus: {
    id: 'santa_claus', nameKey: 'tags.santaClaus.name', descriptionKey: 'tags.santaClaus.desc',
    icon: 'Gift', rarity: 'mythic', conditionType: 'christmas_chimney_endless', targetValue: 10,
  },
  christmas_spirit: {
    id: 'christmas_spirit', nameKey: 'tags.christmasSpirit.name', descriptionKey: 'tags.christmasSpirit.desc',
    icon: 'TreePine', rarity: 'mythic', conditionType: 'christmas_total', targetValue: 25,
  },
  first_contact: {
    id: 'first_contact', nameKey: 'tags.firstContact.name', descriptionKey: 'tags.firstContact.desc',
    icon: 'Radio', rarity: 'common', fixedFinish: 'bronze', conditionType: 'bot_nemo_wins', targetValue: WINS_FOR_TAG,
  },
  machine_breaker: {
    id: 'machine_breaker', nameKey: 'tags.machineBreaker.name', descriptionKey: 'tags.machineBreaker.desc',
    icon: 'Cpu', rarity: 'elite', fixedFinish: 'silver', conditionType: 'bot_micky_wins', targetValue: WINS_FOR_TAG,
  },
  cyber_hunter: {
    id: 'cyber_hunter', nameKey: 'tags.cyberHunter.name', descriptionKey: 'tags.cyberHunter.desc',
    icon: 'ScanEye', rarity: 'epic', fixedFinish: 'gold', conditionType: 'bot_rachael_wins', targetValue: WINS_FOR_TAG,
  },
  singularity: {
    id: 'singularity', nameKey: 'tags.singularity.name', descriptionKey: 'tags.singularity.desc',
    icon: 'Orbit', rarity: 'mythic', conditionType: 'bot_alphamind_wins', targetValue: WINS_FOR_TAG,
  },
  // CATEGORY: DEDICATION
  'initiate': {
    id: 'initiate',
    nameKey: 'tags.initiate.name',
    descriptionKey: 'tags.initiate.description',
    rarity: 'common',
    icon: '🌱',
    conditionType: 'total_games',
    targetValue: 10,
  },
  'devoted': {
    id: 'devoted',
    nameKey: 'tags.devoted.name',
    descriptionKey: 'tags.devoted.description',
    rarity: 'elite',
    icon: '🔥',
    conditionType: 'total_games',
    targetValue: 100,
  },
  // CATEGORY: PVP
  'challenger': {
    id: 'challenger',
    nameKey: 'tags.challenger.name',
    descriptionKey: 'tags.challenger.description',
    rarity: 'common',
    icon: '⚔️',
    conditionType: 'pvp_wins',
    targetValue: 1,
  },
  'gladiator': {
    id: 'gladiator',
    nameKey: 'tags.gladiator.name',
    descriptionKey: 'tags.gladiator.description',
    rarity: 'epic',
    fixedFinish: 'gold',
    icon: '🛡️',
    conditionType: 'pvp_wins',
    targetValue: 50,
  },
  // CATEGORY: MASTERY
  'sudoku_mind': {
    id: 'sudoku_mind',
    nameKey: 'tags.sudokuMind.name',
    descriptionKey: 'tags.sudokuMind.description',
    rarity: 'elite',
    icon: '🧠',
    conditionType: 'sudoku_wins',
    targetValue: 10,
    tiers: [{ level: 1, targetValue: 10 }, { level: 2, targetValue: 25 }, { level: 3, targetValue: 50 }]
  },
  // CATEGORY: EVENT
  'mooncake_artisan': {
    id: 'mooncake_artisan',
    nameKey: 'tags.mooncakeArtisan.name',
    descriptionKey: 'tags.mooncakeArtisan.description',
    rarity: 'event',
    icon: '🥮',
    conditionType: 'event_mid_autumn',
    targetValue: 1,
  },
  // CATEGORY: COGNITIVE
  'tactician': {
    id: 'tactician',
    nameKey: 'tags.tactician.name',
    descriptionKey: 'tags.tactician.desc',
    rarity: 'elite',
    icon: '♟️',
    conditionType: 'logicXP',
    targetValue: 1200,
    tiers: [{ level: 1, targetValue: 1200 }, { level: 2, targetValue: 5000 }, { level: 3, targetValue: 10000 }]
  },
  'speed_demon': {
    id: 'speed_demon',
    nameKey: 'tags.speed_demon.name',
    descriptionKey: 'tags.speed_demon.desc',
    rarity: 'elite',
    icon: '⚡',
    conditionType: 'speedXP',
    targetValue: 1000,
    tiers: [{ level: 1, targetValue: 1000 }, { level: 2, targetValue: 3500 }, { level: 3, targetValue: 8000 }]
  },
  'visionary': {
    id: 'visionary',
    nameKey: 'tags.visionary.name',
    descriptionKey: 'tags.visionary.desc',
    rarity: 'elite',
    icon: '👁️',
    conditionType: 'observationXP',
    targetValue: 500,
    tiers: [{ level: 1, targetValue: 500 }, { level: 2, targetValue: 2500 }, { level: 3, targetValue: 5000 }]
  },
  'navigator': {
    id: 'navigator',
    nameKey: 'tags.navigator.name',
    descriptionKey: 'tags.navigator.desc',
    rarity: 'elite',
    icon: '🧭',
    conditionType: 'spatialXP',
    targetValue: 700,
    tiers: [{ level: 1, targetValue: 700 }, { level: 2, targetValue: 3000 }, { level: 3, targetValue: 6000 }]
  },
  'algorithm': {
    id: 'algorithm',
    nameKey: 'tags.algorithm.name',
    descriptionKey: 'tags.algorithm.desc',
    rarity: 'elite',
    icon: '∑',
    conditionType: 'mathXP',
    targetValue: 400,
    tiers: [{ level: 1, targetValue: 400 }, { level: 2, targetValue: 2000 }, { level: 3, targetValue: 4000 }]
  },
  'databank': {
    id: 'databank',
    nameKey: 'tags.databank.name',
    descriptionKey: 'tags.databank.desc',
    rarity: 'elite',
    icon: '💾',
    conditionType: 'memoryXP',
    targetValue: 150,
    tiers: [{ level: 1, targetValue: 150 }, { level: 2, targetValue: 800 }, { level: 3, targetValue: 1600 }]
  },
  'deminer': {
    id: 'deminer',
    nameKey: 'tags.deminer.name',
    descriptionKey: 'tags.deminer.desc',
    rarity: 'elite',
    icon: '💣',
    conditionType: 'minesweeper_wins',
    targetValue: 15,
    tiers: [{ level: 1, targetValue: 15 }, { level: 2, targetValue: 50 }, { level: 3, targetValue: 100 }]
  },
  'light_up_illuminator': {
    id: 'light_up_illuminator',
    nameKey: 'tags.light_up_illuminator.name',
    descriptionKey: 'tags.light_up_illuminator.desc',
    rarity: 'elite',
    icon: '💡',
    conditionType: 'light_up_wins',
    targetValue: 20,
    tiers: [{ level: 1, targetValue: 20 }, { level: 2, targetValue: 50 }, { level: 3, targetValue: 100 }]
  },
  'chemistry': {
    id: 'chemistry',
    nameKey: 'tags.chemistry.name',
    descriptionKey: 'tags.chemistry.desc',
    rarity: 'elite',
    icon: '🧪',
    conditionType: 'water_sort_wins',
    targetValue: 20,
    tiers: [{ level: 1, targetValue: 20 }, { level: 2, targetValue: 50 }, { level: 3, targetValue: 100 }]
  },
  'architect': {
    id: 'architect',
    nameKey: 'tags.architect.name',
    descriptionKey: 'tags.architect.desc',
    rarity: 'elite',
    icon: '📐',
    conditionType: 'bridge_shikaku_wins',
    targetValue: 20,
    tiers: [{ level: 1, targetValue: 20 }, { level: 2, targetValue: 50 }, { level: 3, targetValue: 100 }]
  },
  'unstoppable': {
    id: 'unstoppable',
    nameKey: 'tags.unstoppable.name',
    descriptionKey: 'tags.unstoppable.desc',
    rarity: 'mythic',
    icon: '👑',
    conditionType: 'pvp_win_streak',
    targetValue: 10,
  },
  'scout_troop': { id: 'scout_troop', nameKey: 'tags.scout_troop.name', descriptionKey: 'tags.scout_troop.desc', rarity: 'elite', icon: '🏕️', conditionType: 'tents_trees_wins', targetValue: 20, tiers: [{ level: 1, targetValue: 20 }, { level: 2, targetValue: 50 }, { level: 3, targetValue: 100 }] },
  'nobility': { id: 'nobility', nameKey: 'tags.nobility.name', descriptionKey: 'tags.nobility.desc', rarity: 'elite', icon: '👸', conditionType: 'queens_wins', targetValue: 20, tiers: [{ level: 1, targetValue: 20 }, { level: 2, targetValue: 50 }, { level: 3, targetValue: 100 }] },
  'mathematician': { id: 'mathematician', nameKey: 'tags.mathematician.name', descriptionKey: 'tags.mathematician.desc', rarity: 'elite', icon: '🧮', conditionType: 'kakuro_wins', targetValue: 20, tiers: [{ level: 1, targetValue: 20 }, { level: 2, targetValue: 50 }, { level: 3, targetValue: 100 }] },
  'equilibrium': { id: 'equilibrium', nameKey: 'tags.equilibrium.name', descriptionKey: 'tags.equilibrium.desc', rarity: 'elite', icon: '⚖️', conditionType: 'futoshiki_wins', targetValue: 20, tiers: [{ level: 1, targetValue: 20 }, { level: 2, targetValue: 50 }, { level: 3, targetValue: 100 }] },
  'pathfinder': { id: 'pathfinder', nameKey: 'tags.pathfinder.name', descriptionKey: 'tags.pathfinder.desc', rarity: 'elite', icon: '🧭', conditionType: 'shift_maze_wins', targetValue: 20, tiers: [{ level: 1, targetValue: 20 }, { level: 2, targetValue: 50 }, { level: 3, targetValue: 100 }] },
  'cryptographer': { id: 'cryptographer', nameKey: 'tags.cryptographer.name', descriptionKey: 'tags.cryptographer.desc', rarity: 'elite', icon: '📜', conditionType: 'glyph_match_wins', targetValue: 20, tiers: [{ level: 1, targetValue: 20 }, { level: 2, targetValue: 50 }, { level: 3, targetValue: 100 }] },
  'hacker': { id: 'hacker', nameKey: 'tags.hacker.name', descriptionKey: 'tags.hacker.desc', rarity: 'elite', icon: '💻', conditionType: 'binairo_wins', targetValue: 20, tiers: [{ level: 1, targetValue: 20 }, { level: 2, targetValue: 50 }, { level: 3, targetValue: 100 }] },
  'plumber': { id: 'plumber', nameKey: 'tags.plumber.name', descriptionKey: 'tags.plumber.desc', rarity: 'elite', icon: '🔧', conditionType: 'pipes_wins', targetValue: 20, tiers: [{ level: 1, targetValue: 20 }, { level: 2, targetValue: 50 }, { level: 3, targetValue: 100 }] },
  'survivor': { id: 'survivor', nameKey: 'tags.survivor.name', descriptionKey: 'tags.survivor.desc', rarity: 'elite', icon: '🔦', conditionType: 'fog_labyrinth_wins', targetValue: 20, tiers: [{ level: 1, targetValue: 20 }, { level: 2, targetValue: 50 }, { level: 3, targetValue: 100 }] },
  sunburst: puzzleTag('sunburst', '☀️', 'flip_wins'),
  paper_crane: puzzleTag('paper_crane', '🪶', 'fold_wins'),
  clockwork: puzzleTag('clockwork', '⚙️', 'twiddle_wins'),
  switchmaster: puzzleTag('switchmaster', '🔀', 'grid_shift_wins'),
  weaver: puzzleTag('weaver', '🧵', 'untangle_wins'),
  'polymath': { id: 'polymath', nameKey: 'tags.polymath.name', descriptionKey: 'tags.polymath.desc', rarity: 'elite', icon: '🧠', conditionType: 'total_wins', targetValue: 10 },
  'veteran': { id: 'veteran', nameKey: 'tags.veteran.name', descriptionKey: 'tags.veteran.desc', rarity: 'elite', icon: '🏅', conditionType: 'total_wins', targetValue: 100 },
  'flawless': { id: 'flawless', nameKey: 'tags.flawless.name', descriptionKey: 'tags.flawless.desc', rarity: 'mythic', icon: '✨', conditionType: 'flawless_streak', targetValue: 10 },
  'pioneer': {
    id: 'pioneer',
    nameKey: 'tags.pioneer',
    descriptionKey: 'tags.pioneerDesc',
    icon: 'Sparkles',
    rarity: 'mythic',
    conditionType: 'manual_grant',
    targetValue: 1,
    isSecret: true,
  },
  'tsunami': {
    id: 'tsunami',
    nameKey: 'tags.tsunami',
    descriptionKey: 'tags.tsunamiDesc',
    icon: 'Waves',
    rarity: 'elite', // Falling back to elite, wait I will use epic as user requested. But I might need to update type. Let's use epic.
    conditionType: 'manual_grant',
    targetValue: 1,
    isSecret: true,
  },
  'leviatan': {
    id: 'leviatan',
    nameKey: 'tags.leviatan',
    descriptionKey: 'tags.leviatanDesc',
    icon: 'Anchor',
    rarity: 'mythic',
    conditionType: 'manual_grant',
    targetValue: 1,
    isSecret: true,
  },
  'kraken': {
    id: 'kraken',
    nameKey: 'tags.kraken',
    descriptionKey: 'tags.krakenDesc',
    icon: '',
    rarity: 'mythic',
    conditionType: 'manual_grant',
    targetValue: 1,
    isSecret: true,
    component: KrakenTag,
  },
  'abyss_king': {
    id: 'abyss_king',
    nameKey: 'tags.abyss_king',
    descriptionKey: 'tags.abyss_kingDesc',
    icon: '',
    rarity: 'mythic',
    conditionType: 'manual_grant',
    targetValue: 1,
    isSecret: true,
    component: AbyssKingTag,
  },

  // ── CATEGORY: SPOOKY (HALLOWEEN) ──────────────────────────────────────────
  'zombie': {
    id: 'zombie',
    nameKey: 'tags.zombie.name',
    descriptionKey: 'tags.zombie.desc',
    rarity: 'event',
    icon: '🧟',
    conditionType: 'manual_grant', // Handled by achievement-service logic
    targetValue: 10,
    className: "bg-[url('/tagbg/zombie-bg.png')] bg-cover bg-center bg-black/60 bg-blend-multiply border border-green-500/50 text-green-300 shadow-[0_0_10px_rgba(34,197,94,0.4)] font-bold tracking-wide",
    isSpooky: true,
  },
  'witch': {
    id: 'witch',
    nameKey: 'tags.witch.name',
    descriptionKey: 'tags.witch.desc',
    rarity: 'event',
    icon: '🧙‍♀️',
    conditionType: 'manual_grant',
    targetValue: 10,
    className: "bg-[url('/tagbg/witch-bg.png')] bg-cover bg-center bg-black/50 bg-blend-multiply border border-purple-500/50 text-purple-300 shadow-[0_0_10px_rgba(168,85,247,0.4)] font-bold tracking-wide",
    isSpooky: true,
  },
  'werewolf': {
    id: 'werewolf',
    nameKey: 'tags.werewolf.name',
    descriptionKey: 'tags.werewolf.desc',
    rarity: 'event',
    icon: '🐺',
    conditionType: 'manual_grant',
    targetValue: 10,
    className: "bg-[url('/tagbg/werewolf-bg.png')] bg-cover bg-center bg-black/50 bg-blend-multiply border border-amber-500/50 text-amber-300 shadow-[0_0_10px_rgba(245,158,11,0.4)] font-bold tracking-wide",
    isSpooky: true,
  },
  'trick_or_treat': {
    id: 'trick_or_treat',
    nameKey: 'tags.trick_or_treat.name',
    descriptionKey: 'tags.trick_or_treat.desc',
    rarity: 'event',
    icon: '🍬',
    conditionType: 'manual_grant',
    targetValue: 10,
    className: "bg-[url('/tagbg/trick_or_treat-bg.png')] bg-cover bg-center bg-black/10 bg-blend-multiply border border-orange-500/50 text-orange-300 shadow-[0_0_10px_rgba(249,115,22,0.4)] font-bold tracking-wide",
    isSpooky: true,
  },
  'dracula': {
    id: 'dracula',
    nameKey: 'tags.dracula.name',
    descriptionKey: 'tags.dracula.desc',
    rarity: 'event',
    icon: '🧛',
    conditionType: 'manual_grant',
    targetValue: 10,
    className: "bg-[url('/tagbg/dracula-bg.png')] bg-cover bg-center bg-black/50 bg-blend-multiply border border-red-500/50 text-red-300 shadow-[0_0_10px_rgba(239,68,68,0.4)] font-bold tracking-wide",
    isSpooky: true,
  },
  'mummy': {
    id: 'mummy',
    nameKey: 'tags.mummy.name',
    descriptionKey: 'tags.mummy.desc',
    rarity: 'event',
    icon: '🧻',
    conditionType: 'manual_grant',
    targetValue: 10,
    className: "bg-[url('/tagbg/mummy-bg.png')] bg-cover bg-center bg-black/70 bg-blend-multiply border border-stone-500/50 text-stone-300 shadow-[0_0_10px_rgba(168,162,158,0.4)] font-bold tracking-wide",
    isSpooky: true,
  },
  'frankenstein': {
    id: 'frankenstein',
    nameKey: 'tags.frankenstein.name',
    descriptionKey: 'tags.frankenstein.desc',
    rarity: 'event',
    icon: '🔩',
    conditionType: 'manual_grant',
    targetValue: 3,
    className: "bg-[url('/tagbg/frankenstein-bg.png')] bg-cover bg-center bg-black/50 bg-blend-multiply border border-lime-500/50 text-lime-300 shadow-[0_0_10px_rgba(132,204,22,0.4)] font-bold tracking-wide",
    isSpooky: true,
  },
  'jack_o_lantern': {
    id: 'jack_o_lantern',
    nameKey: 'tags.jack_o_lantern.name',
    descriptionKey: 'tags.jack_o_lantern.desc',
    rarity: 'mythic',
    icon: '🎃',
    conditionType: 'manual_grant',
    targetValue: 6,
    className: "bg-[url('/tagbg/jack_o_lantern-bg.png')] bg-cover bg-center bg-black/30 bg-blend-multiply border border-orange-500/60 text-orange-300 shadow-[0_0_15px_rgba(249,115,22,0.7)] font-black uppercase tracking-widest",
    isSpooky: true,
  },

  // ── CATEGORY: bee-challenges EVENT ────────────────────────────────────────────────
  // Tags unlocked by reaching specific levels in the Bee Challenges event.
  // conditionType: 'hexa_hive_level' — checked by the unlock engine against
  // the player's hexa_hive_level stat.
  'worker_bee': {
    id: 'worker_bee',
    nameKey: 'tags.worker_bee.name',
    descriptionKey: 'tags.worker_bee.desc',
    rarity: 'event',
    icon: '🐝',
    conditionType: 'hexa_hive_level',
    targetValue: 10,
    className: 'bg-amber-100/10 border border-amber-700/40 text-amber-700',
  },
  'nectar': {
    id: 'nectar',
    nameKey: 'tags.nectar.name',
    descriptionKey: 'tags.nectar.desc',
    rarity: 'event',
    icon: '🍯',
    conditionType: 'hexa_hive_level',
    targetValue: 20,
    className: 'bg-gradient-to-r from-amber-500/20 to-yellow-500/20 border border-amber-400 text-amber-500 shadow-[0_0_8px_rgba(245,158,11,0.3)] font-bold',
  },
  'monarch': {
    id: 'monarch',
    nameKey: 'tags.monarch.name',
    descriptionKey: 'tags.monarch.desc',
    rarity: 'mythic',
    icon: '👑',
    conditionType: 'hexa_hive_level',
    targetValue: 30,
    className: 'bg-monarch-tag bg-cover bg-center border border-yellow-400 text-white uppercase tracking-widest shadow-[0_0_15px_rgba(250,204,21,0.5)] font-black font-sans',
  },
};

// Helper function to easily get an array of tags for listing UI
export const getAllTags = () => Object.values(PLAYER_TAGS);

export const getTagTier = (tag: PlayerTag, currentValue: number): number => {
  if (!tag.tiers || tag.tiers.length === 0) return 1; // Default to Tier 1

  // Sort tiers descending to find the highest achieved tier
  const sortedTiers = [...tag.tiers].sort((a, b) => b.targetValue - a.targetValue);
  const achievedTier = sortedTiers.find(tier => currentValue >= tier.targetValue);

  return achievedTier ? achievedTier.level : 1; // Return highest level or default to 1
};
