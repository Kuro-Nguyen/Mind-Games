import { buildGrid, TriangleCell } from '../lib/triangle-maze-engine';
import * as fs from 'fs';
import * as path from 'path';

const NUM_LEVELS = 30;

function seededRandom(seed: number) {
  let x = Math.sin(seed++) * 10000;
  return x - Math.floor(x);
}

function generateWindingPath(cells: TriangleCell[], seed: number, targetLength: number): string[] {
  let rSeed = seed;
  const rand = () => {
    let x = Math.sin(rSeed++) * 10000;
    return x - Math.floor(x);
  };

  const cellMap = new Map<string, TriangleCell>();
  for (const c of cells) cellMap.set(c.id, c);

  // border cells (cells with < 3 neighbors)
  const borderCells = cells.filter(c => c.neighborCellIds.length < 3);

  for (let attempt = 0; attempt < 500; attempt++) {
    // pick random start from border
    const startCell = borderCells[Math.floor(rand() * borderCells.length)];
    let path = [startCell.id];
    let visited = new Set([startCell.id]);
    
    let currentCell = startCell;
    let noMoves = false;

    while (path.length < targetLength && !noMoves) {
      let neighbors = currentCell.neighborCellIds
        .filter(n => !visited.has(n));
      
      // heuristic: prefer neighbors that have fewer unvisited neighbors (forces path to hug walls/itself)
      if (neighbors.length > 0) {
         // optional: shuffle neighbors
         neighbors.sort(() => rand() - 0.5);
         const nextId = neighbors[0];
         path.push(nextId);
         visited.add(nextId);
         currentCell = cellMap.get(nextId)!;
      } else {
         noMoves = true;
      }
    }

    if (path.length >= targetLength) {
       // ensure end cell is on the border to be aesthetic? Not strictly required, but preferred
       const endCell = cellMap.get(path[path.length - 1])!;
       if (endCell.neighborCellIds.length < 3) {
           return path;
       } else {
           // if we wanted a border end, we could reject. But a long path is more important.
           return path;
       }
    }
  }

  // fallback to a greedy approach
  const startCell = borderCells[Math.floor(rand() * borderCells.length)];
  let path = [startCell.id];
  let visited = new Set([startCell.id]);
  let currentCell = startCell;
  while (true) {
    let neighbors = currentCell.neighborCellIds.filter(n => !visited.has(n));
    if (neighbors.length === 0) break;
    neighbors.sort(() => rand() - 0.5);
    const nextId = neighbors[0];
    path.push(nextId);
    visited.add(nextId);
    currentCell = cellMap.get(nextId)!;
  }
  return path;
}

function run() {
  // Use radius=3 because the engine hardcodes it for the perfect hexagon?
  // Wait, the new engine uses radius=3 parameter but hardcodes the row lengths [5, 7, 9, 9, 7, 5].
  // Let's check buildGrid(3) output.
  const { cells } = buildGrid(3);
  const totalCells = cells.length; // 42

  const configs: Record<number, any> = {};

  for (let level = 1; level <= NUM_LEVELS; level++) {
    // difficulty progression
    // 50-70% of available cells. 42 * 0.5 = 21, 42 * 0.7 = 29
    // Level 1: length ~ 15
    // Level 30: length ~ 35
    const targetLength = Math.min(totalCells - 2, 12 + Math.floor(level * 0.8));

    const path = generateWindingPath(cells, level * 1000, targetLength);
    const pathSet = new Set(path);

    const clues: Record<string, number> = {};
    for (const cell of cells) {
      // clue cells cannot be ON the path
      if (pathSet.has(cell.id)) continue;

      let count = 0;
      for (const nid of cell.neighborCellIds) {
        if (pathSet.has(nid)) count++;
      }

      // the prompt: DELETE any key-value pair where value is 0
      if (count > 0) {
        clues[cell.id] = count;
      }
    }

    // "Randomly REMOVE about 30% of the valid 1, 2, and 3 clues"
    let randSeed = level;
    const clueKeys = Object.keys(clues);
    for (const k of clueKeys) {
      let x = Math.sin(randSeed++) * 10000;
      let r = x - Math.floor(x);
      if (r < 0.30) {
        delete clues[k];
      }
    }

    configs[level] = {
      radius: 3,
      startCellId: path[0],
      endCellId: path[path.length - 1],
      solutionPath: path,
      clues
    };
  }

  // write out as a file
  let outStr = `export const LEVEL_CONFIGS: Record<number, { radius: number; startCellId: string; endCellId: string; solutionPath: string[]; clues: Record<string, number> }> = {\n`;
  for (let i = 1; i <= NUM_LEVELS; i++) {
     outStr += `  "${i}": ` + JSON.stringify(configs[i], null, 4).replace(/\n/g, '\n  ') + (i < NUM_LEVELS ? ',\n' : '\n');
  }
  outStr += `};\n`;

  fs.writeFileSync(path.join(__dirname, 'new_levels.ts'), outStr);
  console.log("DONE!");
}

run();
