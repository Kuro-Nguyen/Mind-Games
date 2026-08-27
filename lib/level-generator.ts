import { OceanLevelConfig, OceanFish, OceanPort } from './ocean-explorer-levels';

// Seeded Random Number Generator (LCG)
const seededRandom = (seed: number) => {
  return function() {
    seed = (seed * 9301 + 49297) % 233280;
    return seed / 233280;
  };
};

const getNeighbors = (r: number, c: number, size: number, visited: boolean[][]) => {
  const dirs = [[-1, 0], [1, 0], [0, -1], [0, 1]];
  const neighbors = [];
  for (const [dr, dc] of dirs) {
    const nr = r + dr, nc = c + dc;
    if (nr >= 0 && nr < size && nc >= 0 && nc < size && !visited[nr][nc]) {
      neighbors.push({ r: nr, c: nc });
    }
  }
  return neighbors;
};

const generateHamiltonianPath = (size: number, rng: () => number): {r: number, c: number}[] | null => {
  const visited = Array(size).fill(false).map(() => Array(size).fill(false));
  const path: {r: number, c: number}[] = [];
  let found = false;

  // Use seeded rng instead of Math.random
  const startR = Math.floor(rng() * size);
  const startC = Math.floor(rng() * size);

  const dfs = (r: number, c: number) => {
    if (found) return;
    visited[r][c] = true;
    path.push({ r, c });

    if (path.length === size * size) {
      found = true;
      return;
    }

    let neighbors = getNeighbors(r, c, size, visited);
    neighbors.sort((a, b) => getNeighbors(a.r, a.c, size, visited).length - getNeighbors(b.r, b.c, size, visited).length);

    for (const n of neighbors) {
      dfs(n.r, n.c);
      if (found) return;
    }

    if (!found) {
      visited[r][c] = false;
      path.pop();
    }
  };

  dfs(startR, startC);
  return found ? path : null;
};

export const generateOceanLevel = (levelIndex: number, size: number, numFishes: number, seed: number): OceanLevelConfig => {
  const rng = seededRandom(seed);
  const fullPath = generateHamiltonianPath(size, rng);
  
  if (!fullPath) throw new Error("Failed to generate path.");

  const splitPoints = [0];
  const avgLength = Math.floor((size * size) / numFishes);
  
  let currentIdx = 0;
  for (let i = 1; i < numFishes; i++) {
    let variance = Math.floor(rng() * (avgLength * 0.5)) - Math.floor(avgLength * 0.25);
    let nextLength = Math.max(3, avgLength + variance);
    
    const remainingCells = (size * size) - (currentIdx + nextLength);
    const minRequiredForRest = (numFishes - i) * 3;
    if (remainingCells < minRequiredForRest) {
       nextLength = (size * size) - currentIdx - minRequiredForRest;
    }

    currentIdx += nextLength;
    splitPoints.push(currentIdx);
  }
  splitPoints.push(size * size);

  const fishes: OceanFish[] = [];
  const ports: OceanPort[] = [];

  for (let i = 0; i < numFishes; i++) {
    const startIdx = splitPoints[i];
    const endIdx = splitPoints[i+1] - 1;
    const targetLength = splitPoints[i+1] - splitPoints[i];

    fishes.push({ id: `f${i+1}`, row: fullPath[startIdx].r, col: fullPath[startIdx].c });
    ports.push({ id: `p${i+1}`, row: fullPath[endIdx].r, col: fullPath[endIdx].c, targetLength });
  }

  return { level: levelIndex, size, fishes, ports };
};
