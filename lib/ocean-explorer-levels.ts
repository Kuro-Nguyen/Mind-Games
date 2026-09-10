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

// Dynamically but consistently generated levels (4-10) using Fixed Seeds
export const OCEAN_LEVELS: OceanLevelConfig[] = [
  ...manualLevels,
  generateOceanLevel(4, 8, 4, 444),  // Level 4: 8x8, 4 fish, Seed 444
  generateOceanLevel(5, 8, 5, 555),  // Level 5: 8x8, 5 fish, Seed 555
  generateOceanLevel(6, 8, 5, 666),  // Level 6: 8x8, 5 fish, Seed 666
  generateOceanLevel(7, 10, 6, 777), // Level 7: 10x10, 6 fish, Seed 777
  generateOceanLevel(8, 10, 6, 888), // Level 8: 10x10, 6 fish, Seed 888
  generateOceanLevel(9, 10, 7, 999), // Level 9: 10x10, 7 fish, Seed 999
  generateOceanLevel(10, 12, 8, 1010) // Level 10: 12x12, 8 fish, Seed 1010 (Leviathan)
];
