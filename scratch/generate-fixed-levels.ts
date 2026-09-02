import { buildGrid } from '../lib/triangle-maze-engine';
import * as fs from 'fs';
import * as path from 'path';

function generateLevel(radius: number) {
  const { cells } = buildGrid(radius);
  const cellMap = new Map();
  cells.forEach(c => cellMap.set(c.id, c));
  
  // Find border cells for start/end
  // A border cell has fewer than 3 neighbors
  const borderCells = cells.filter(c => c.neighborCellIds.length < 3);
  
  let bestPath: string[] = [];
  
  // Try random paths to find a long one
  for (let attempt = 0; attempt < 10000; attempt++) {
    const startCell = borderCells[Math.floor(Math.random() * borderCells.length)];
    let currentCell = startCell;
    const pathIds = [currentCell.id];
    const visited = new Set(pathIds);
    
    // Random walk
    while (true) {
      const neighbors = currentCell.neighborCellIds
        .map(id => cellMap.get(id))
        .filter(c => c && !visited.has(c.id));
        
      if (neighbors.length === 0) break; // Dead end
      
      const nextCell = neighbors[Math.floor(Math.random() * neighbors.length)];
      pathIds.push(nextCell.id);
      visited.add(nextCell.id);
      currentCell = nextCell;
      
      // Stop if we hit another border cell and path is long enough
      // The user wants at least 15-25 cells long.
      if (borderCells.some(bc => bc.id === nextCell.id) && pathIds.length > 25) {
        break; // Reached another border
      }
    }
    
    // Only accept paths that start and end on border
    if (borderCells.some(bc => bc.id === pathIds[pathIds.length - 1])) {
      if (pathIds.length > bestPath.length) {
        bestPath = pathIds;
      }
    }
  }
  
  if (bestPath.length === 0) {
    throw new Error("Could not find a path");
  }
  
  // Compute clues
  // For each cell not in path, it can have a clue which is the number of its neighbors in the path.
  const pathSet = new Set(bestPath);
  const clues: Record<string, number> = {};
  
  cells.forEach(c => {
    if (!pathSet.has(c.id)) {
      let count = 0;
      c.neighborCellIds.forEach(nid => {
        if (pathSet.has(nid)) count++;
      });
      // REMOVE all 0 value clues. Keep only 1, 2, 3. Randomly drop some.
      if (count > 0 && count <= 3 && Math.random() > 0.4) {
        clues[c.id] = count;
      }
    }
  });
  
  return {
    radius,
    startCellId: bestPath[0],
    endCellId: bestPath[bestPath.length - 1],
    solutionPath: bestPath,
    clues
  };
}

const levels: any = {};
for (let i = 21; i <= 30; i++) {
  levels[i.toString()] = generateLevel(4);
}

// Write the result directly into triangle-maze-engine.ts
const enginePath = path.join(__dirname, '../lib/triangle-maze-engine.ts');
let engineCode = fs.readFileSync(enginePath, 'utf8');

let replacement = '';
for (let i = 21; i <= 30; i++) {
  replacement += `  "${i}": ${JSON.stringify(levels[i.toString()], null, 6).replace(/\n/g, '\n  ')}`;
  if (i < 30) {
    replacement += ',\n';
  }
}

// Find the start of level 21
const startIdx = engineCode.indexOf('  "21": {');
const endIdx = engineCode.indexOf('};', startIdx);

if (startIdx !== -1 && endIdx !== -1) {
  const newEngineCode = engineCode.substring(0, startIdx) + replacement + '\n' + engineCode.substring(endIdx);
  fs.writeFileSync(enginePath, newEngineCode, 'utf8');
  console.log("Updated triangle-maze-engine.ts successfully with valid paths");
} else {
  console.error("Could not find replacement boundaries in triangle-maze-engine.ts");
  process.exit(1);
}
