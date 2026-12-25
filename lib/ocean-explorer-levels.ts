import { generateOceanLevel } from './level-generator';

export interface OceanFish { id: string; row: number; col: number; }
export interface OceanPort { id: string; row: number; col: number; targetLength: number; }
export interface OceanLevelConfig { level: number; size: number; fishes: OceanFish[]; ports: OceanPort[]; }

// Static manual levels (1-3)
const manualLevels: OceanLevelConfig[] = [
  {
    level: 1, size: 6,
    fishes: [{ id: 'f1', row: 0, col: 0 }, { id: 'f2', row: 2, col: 0 }, { id: 'f3', row: 4, col: 0 }],
    ports: [{ id: 'p1', row: 1, col: 0, targetLength: 12 }, { id: 'p2', row: 3, col: 0, targetLength: 12 }, { id: 'p3', row: 5, col: 0, targetLength: 12 }]
  },
  {
    level: 2, size: 6,
    fishes: [{ id: 'f1', row: 0, col: 0 }, { id: 'f2', row: 0, col: 1 }, { id: 'f3', row: 0, col: 5 }],
    ports: [{ id: 'p1', row: 2, col: 5, targetLength: 14 }, { id: 'p2', row: 0, col: 4, targetLength: 12 }, { id: 'p3', row: 1, col: 3, targetLength: 10 }]
  },
  {
    level: 3, size: 8,
    fishes: [{ id: 'f1', row: 0, col: 0 }, { id: 'f2', row: 0, col: 7 }, { id: 'f3', row: 7, col: 0 }, { id: 'f4', row: 7, col: 7 }],
    ports: [{ id: 'p1', row: 3, col: 3, targetLength: 16 }, { id: 'p2', row: 3, col: 4, targetLength: 16 }, { id: 'p3', row: 4, col: 3, targetLength: 16 }, { id: 'p4', row: 4, col: 4, targetLength: 16 }]
  }
];

// Fixed seeds for levels 4–10. Reuse the precomputed layouts for the two slow searches.
export const OCEAN_LEVELS: OceanLevelConfig[] = [
  ...manualLevels,
  generateOceanLevel(4, 8, 4, 444),  // Level 4: 8x8, 4 fish, Seed 444
  { // generateOceanLevel(5, 8, 5, 555)
    level: 5, size: 8,
    fishes: [{ id: 'f1', row: 2, col: 5 }, { id: 'f2', row: 4, col: 4 }, { id: 'f3', row: 2, col: 3 }, { id: 'f4', row: 2, col: 1 }, { id: 'f5', row: 7, col: 0 }],
    ports: [{ id: 'p1', row: 4, col: 5, targetLength: 9 }, { id: 'p2', row: 3, col: 3, targetLength: 9 }, { id: 'p3', row: 3, col: 1, targetLength: 14 }, { id: 'p4', row: 6, col: 0, targetLength: 10 }, { id: 'p5', row: 1, col: 7, targetLength: 22 }]
  },
  { // generateOceanLevel(6, 8, 5, 666)
    level: 6, size: 8,
    fishes: [{ id: 'f1', row: 6, col: 3 }, { id: 'f2', row: 2, col: 2 }, { id: 'f3', row: 3, col: 5 }, { id: 'f4', row: 7, col: 6 }, { id: 'f5', row: 0, col: 5 }],
    ports: [{ id: 'p1', row: 2, col: 3, targetLength: 11 }, { id: 'p2', row: 4, col: 5, targetLength: 14 }, { id: 'p3', row: 6, col: 6, targetLength: 9 }, { id: 'p4', row: 0, col: 6, targetLength: 10 }, { id: 'p5', row: 6, col: 0, targetLength: 20 }]
  },
  generateOceanLevel(7, 10, 6, 777), // Level 7: 10x10, 6 fish, Seed 777
  generateOceanLevel(8, 10, 6, 888), // Level 8: 10x10, 6 fish, Seed 888
  generateOceanLevel(9, 10, 7, 999), // Level 9: 10x10, 7 fish, Seed 999
  generateOceanLevel(10, 12, 8, 1010) // Level 10: 12x12, 8 fish, Seed 1010 (Leviathan)
];
