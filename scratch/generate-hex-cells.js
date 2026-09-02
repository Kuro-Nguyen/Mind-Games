const fs = require('fs');

const CELL_W = 60;
const CELL_H = 52;

function vertexIds(row, col, isUpward) {
  const vid = (vr, vc) => `v-${vr}-${vc}`;
  if (isUpward) {
    return [vid(row, col + 1), vid(row + 1, col), vid(row + 1, col + 2)];
  } else {
    return [vid(row, col), vid(row, col + 2), vid(row + 1, col + 1)];
  }
}

function hexGrid(N) {
  const cells = [];
  for (let r = 0; r < 2 * N; r++) {
    let length, startCol, startsUpward;
    if (r < N) {
      length = (2 * N - 1) + 2 * r;
      startCol = (2 * N - 1) - r;
      startsUpward = false;
    } else {
      const k = r - N;
      length = (4 * N - 3) - 2 * k;
      startCol = N + k;
      startsUpward = true;
    }
    
    for (let i = 0; i < length; i++) {
      const isUpward = startsUpward ? (i % 2 === 0) : (i % 2 !== 0);
      cells.push({ row: r, col: startCol + i, isUpward, id: `${r}-${startCol + i}` });
    }
  }
  return cells;
}

function edgeId(vA, vB) {
  return [vA, vB].sort().join('|');
}

function centroid(points) {
  const sum = points.reduce(([ax, ay], [bx, by]) => [ax + bx, ay + by], [0, 0]);
  return [sum[0] / points.length, sum[1] / points.length];
}

function buildGrid(N) {
  const cellDefs = hexGrid(N);
  const cellMap = new Map();
  const edgesMap = new Map(); // eid -> cell ids

  for (const cell of cellDefs) {
    const vIds = vertexIds(cell.row, cell.col, cell.isUpward);
    const [v0, v1, v2] = vIds;
    cell.edges = [
      edgeId(v1, v2),
      edgeId(v0, v1),
      edgeId(v0, v2),
    ];
    
    for (const eid of cell.edges) {
      if (!edgesMap.has(eid)) edgesMap.set(eid, []);
      edgesMap.get(eid).push(cell.id);
    }
    
    // cx, cy
    const xOff = (cell.col / 2) * CELL_W;
    const yTop = cell.row * CELL_H;
    const yBot = (cell.row + 1) * CELL_H;
    let pts;
    if (cell.isUpward) {
      pts = [
        [xOff + CELL_W / 2, yTop],
        [xOff, yBot],
        [xOff + CELL_W, yBot],
      ];
    } else {
      pts = [
        [xOff, yTop],
        [xOff + CELL_W, yTop],
        [xOff + CELL_W / 2, yBot],
      ];
    }
    const [cx, cy] = centroid(pts);
    cell.cx = cx;
    cell.cy = cy;
    
    cellMap.set(cell.id, cell);
  }

  // Assign neighbors
  for (const cell of cellDefs) {
    cell.neighborCellIds = [];
    for (const eid of cell.edges) {
      const owners = edgesMap.get(eid);
      for (const owner of owners) {
        if (owner !== cell.id) {
          cell.neighborCellIds.push(owner);
        }
      }
    }
  }

  return { cells: cellDefs, cellMap, edgesMap };
}

function shuffle(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function generateRandomPath(grid, startId, endId, maxLength) {
  const path = [startId];
  const visited = new Set([startId]);
  let current = startId;
  
  while (current !== endId) {
    if (path.length > maxLength) return null;
    
    const cell = grid.cellMap.get(current);
    if (cell.neighborCellIds.includes(endId)) {
      path.push(endId);
      return path;
    }
    
    const unvisited = cell.neighborCellIds.filter(id => !visited.has(id));
    if (unvisited.length === 0) return null; // Dead end
    
    const next = unvisited[Math.floor(Math.random() * unvisited.length)];
    visited.add(next);
    path.push(next);
    current = next;
  }
  return path;
}

const levels = {};
for (let i = 1; i <= 30; i++) {
  const N = i <= 5 ? 2 : (i <= 15 ? 3 : (i <= 25 ? 4 : 5));
  const grid = buildGrid(N);
  
  const outerCells = grid.cells.filter(c => c.neighborCellIds.length < 3);
  
  let solutionPath = null;
  let startCellId = '';
  let endCellId = '';
  
  let attempts = 0;
  while (!solutionPath && attempts < 2000) {
    attempts++;
    const outer = shuffle(outerCells);
    startCellId = outer[0].id;
    // Pick end cell far away
    endCellId = outer.find(c => Math.abs(c.row - outer[0].row) > N/2)?.id || outer[1].id;
    
    const maxLen = N * N * 2;
    solutionPath = generateRandomPath(grid, startCellId, endCellId, maxLen);
  }
  
  if (!solutionPath) {
    console.log(`Fallback for level ${i}`);
    startCellId = outerCells[0].id;
    endCellId = outerCells[0].neighborCellIds[0];
    solutionPath = [startCellId, endCellId];
  }
  
  // Assign clues
  const pathSet = new Set(solutionPath);
  const clueConfig = {}; // cellId -> clueNumber
  
  for (const cell of grid.cells) {
    if (pathSet.has(cell.id)) continue;
    
    // Count neighbors in path
    let count = 0;
    for (const nid of cell.neighborCellIds) {
      if (pathSet.has(nid)) count++;
    }
    
    // Randomly assign clue to non-path cells (e.g. 50% chance, or always if it has a count > 0)
    // To ensure unique solution, assigning clues to many cells is good.
    if (Math.random() < 0.6 || count > 0) {
      clueConfig[cell.id] = count;
    }
  }

  levels[i] = { 
    radius: N, 
    startCellId, 
    endCellId, 
    solutionPath,
    clues: clueConfig
  };
  
  console.log(`Generated Level ${i} (r=${N}) | Path: ${solutionPath.length} | Clues: ${Object.keys(clueConfig).length}`);
}

fs.writeFileSync('C:\\Users\\PC\\.gemini\\antigravity-ide\\brain\\1d9af33a-a8ea-496f-b3b1-3ca6f70bf831\\scratch\\levels-cells.json', JSON.stringify(levels, null, 2));
console.log('DONE');
