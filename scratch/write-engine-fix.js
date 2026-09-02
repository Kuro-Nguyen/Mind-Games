const fs = require('fs');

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
  // For a perfect hexagon of radius 3 (6 rows)
  const rowConfig = [
    { len: 5, startCol: 5, startsUpward: true },
    { len: 7, startCol: 4, startsUpward: true },
    { len: 9, startCol: 3, startsUpward: true },
    { len: 9, startCol: 3, startsUpward: false },
    { len: 7, startCol: 4, startsUpward: false },
    { len: 5, startCol: 5, startsUpward: false }
  ];
  
  for (let r = 0; r < rowConfig.length; r++) {
    const { len, startCol, startsUpward } = rowConfig[r];
    for (let i = 0; i < len; i++) {
      const isUpward = startsUpward ? (i % 2 === 0) : (i % 2 !== 0);
      cells.push({ row: r, col: startCol + i, isUpward, id: `${r}-${startCol + i}` });
    }
  }
  return cells;
}

function edgeId(vA, vB) {
  return [vA, vB].sort().join('|');
}

const CELL_W = 60;
const CELL_H = 52;

function centroid(points) {
  const sum = points.reduce(([ax, ay], [bx, by]) => [ax + bx, ay + by], [0, 0]);
  return [sum[0] / points.length, sum[1] / points.length];
}

function buildGrid(N) {
  const cellDefs = hexGrid(N);
  const cellMap = new Map();
  const edgesMap = new Map();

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
    if (unvisited.length === 0) return null;
    
    const next = unvisited[Math.floor(Math.random() * unvisited.length)];
    visited.add(next);
    path.push(next);
    current = next;
  }
  return path;
}

const levels = {};
const grid = buildGrid(3); // Hardcoded to size 3 per user request
const outerCells = grid.cells.filter(c => c.neighborCellIds.length < 3);

for (let i = 1; i <= 30; i++) {
  let solutionPath = null;
  let startCellId = '';
  let endCellId = '';
  
  let attempts = 0;
  while (!solutionPath && attempts < 2000) {
    attempts++;
    const outer = shuffle(outerCells);
    startCellId = outer[0].id;
    endCellId = outer.find(c => Math.abs(c.row - outer[0].row) > 2)?.id || outer[1].id;
    
    const maxLen = 9 * 2;
    solutionPath = generateRandomPath(grid, startCellId, endCellId, maxLen);
  }
  
  if (!solutionPath) {
    startCellId = outerCells[0].id;
    endCellId = outerCells[0].neighborCellIds[0];
    solutionPath = [startCellId, endCellId];
  }
  
  const pathSet = new Set(solutionPath);
  const clueConfig = {};
  
  for (const cell of grid.cells) {
    if (pathSet.has(cell.id)) continue;
    
    let count = 0;
    for (const nid of cell.neighborCellIds) {
      if (pathSet.has(nid)) count++;
    }
    
    if (Math.random() < 0.6 || count > 0) {
      clueConfig[cell.id] = count;
    }
  }

  levels[i] = { 
    radius: 3, 
    startCellId, 
    endCellId, 
    solutionPath,
    clues: clueConfig
  };
}

const code = `// ── Bee Challenges — Triangle Maze Engine ──────────────────────────────────

export interface TriangleCell {
  id: string;
  row: number;
  col: number;
  isUpward: boolean;
  clueNumber: number | null;
  edges: [string, string, string];
  cx: number;
  cy: number;
  neighborCellIds: string[];
}

export interface MazeLevel {
  level: number;
  cells: TriangleCell[];
  edges: Map<string, [string, string]>;
  vertices: Map<string, [number, number]>;
  startCellId: string;
  endCellId: string;
  solutionPath: string[];
}

function edgeId(vA: string, vB: string): string {
  return [vA, vB].sort().join('|');
}

const CELL_W = 60;
const CELL_H = 52;

function vertexPositions(row: number, col: number, isUpward: boolean): [[number, number], [number, number], [number, number]] {
  const xOff = (col / 2) * CELL_W;
  const yTop = row * CELL_H;
  const yBot = (row + 1) * CELL_H;
  if (isUpward) {
    return [[xOff + CELL_W / 2, yTop], [xOff, yBot], [xOff + CELL_W, yBot]];
  } else {
    return [[xOff, yTop], [xOff + CELL_W, yTop], [xOff + CELL_W / 2, yBot]];
  }
}

function centroid(pts: [[number, number], [number, number], [number, number]]): [number, number] {
  return [
    (pts[0][0] + pts[1][0] + pts[2][0]) / 3,
    (pts[0][1] + pts[1][1] + pts[2][1]) / 3,
  ];
}

function vertexIds(row: number, col: number, isUpward: boolean): [string, string, string] {
  const vid = (vr: number, vc: number) => \\\`v-\\\${vr}-\\\${vc}\\\`;
  if (isUpward) {
    return [vid(row, col + 1), vid(row+1, col), vid(row+1, col + 2)];
  } else {
    return [vid(row, col), vid(row, col + 2), vid(row+1, col + 1)];
  }
}

function hexGrid(N: number): { row: number; col: number; isUpward: boolean }[] {
  const cells: { row: number; col: number; isUpward: boolean }[] = [];
  const rowConfig = [
    { len: 5, startCol: 5, startsUpward: true },
    { len: 7, startCol: 4, startsUpward: true },
    { len: 9, startCol: 3, startsUpward: true },
    { len: 9, startCol: 3, startsUpward: false },
    { len: 7, startCol: 4, startsUpward: false },
    { len: 5, startCol: 5, startsUpward: false }
  ];
  
  for (let r = 0; r < rowConfig.length; r++) {
    const { len, startCol, startsUpward } = rowConfig[r];
    for (let i = 0; i < len; i++) {
      const isUpward = startsUpward ? (i % 2 === 0) : (i % 2 !== 0);
      cells.push({ row: r, col: startCol + i, isUpward });
    }
  }
  return cells;
}

interface GridData {
  cells: TriangleCell[];
  edges: Map<string, [string, string]>;
  vertices: Map<string, [number, number]>;
}

function buildGrid(radius: number): GridData {
  const cellDefs = hexGrid(radius);
  const cells: TriangleCell[] = [];
  const edgeMap = new Map<string, [string, string]>();
  const vertexMap = new Map<string, [number, number]>();
  const edgeOwners = new Map<string, string[]>();

  for (const { row, col, isUpward } of cellDefs) {
    const vIds = vertexIds(row, col, isUpward);
    const vPos = vertexPositions(row, col, isUpward);
    for (let i = 0; i < 3; i++) {
      if (!vertexMap.has(vIds[i])) vertexMap.set(vIds[i], vPos[i]);
    }
    const [v0, v1, v2] = vIds;
    const eBase = edgeId(v1, v2);
    const eLeft = edgeId(v0, v1);
    const eRight = edgeId(v0, v2);

    for (const [eid, va, vb] of [[eBase, v1, v2], [eLeft, v0, v1], [eRight, v0, v2]] as const) {
      if (!edgeMap.has(eid)) edgeMap.set(eid, [va, vb]);
      if (!edgeOwners.has(eid)) edgeOwners.set(eid, []);
      edgeOwners.get(eid)!.push(\\\`\\\${row}-\\\${col}\\\`);
    }

    const [cx, cy] = centroid(vPos);
    cells.push({
      id: \\\`\\\${row}-\\\${col}\\\`,
      row,
      col,
      isUpward,
      clueNumber: null,
      edges: [eBase, eLeft, eRight],
      cx,
      cy,
      neighborCellIds: []
    });
  }

  for (const cell of cells) {
    const neighbors = new Set<string>();
    for (const eid of cell.edges) {
      const owners = edgeOwners.get(eid) || [];
      for (const owner of owners) {
        if (owner !== cell.id) neighbors.add(owner);
      }
    }
    cell.neighborCellIds = Array.from(neighbors);
  }

  return { cells, edges: edgeMap, vertices: vertexMap };
}

const LEVEL_CONFIGS: Record<number, { radius: number; startCellId: string; endCellId: string; solutionPath: string[]; clues: Record<string, number> }> = ${JSON.stringify(levels, null, 2)};

export function generateHexaHiveLevel(level: number): MazeLevel {
  const config = LEVEL_CONFIGS[level] || LEVEL_CONFIGS[1];
  const { cells, edges, vertices } = buildGrid(config.radius);

  if (cells.length === 0) {
    throw new Error(\\\`generateHexaHiveLevel: grid is empty\\\`);
  }

  for (const cell of cells) {
    if (config.clues[cell.id] !== undefined) {
      cell.clueNumber = config.clues[cell.id];
    }
  }

  return {
    level,
    cells,
    edges,
    vertices,
    startCellId: config.startCellId,
    endCellId: config.endCellId,
    solutionPath: config.solutionPath,
  };
}

function _runValidation(
  playerPath: string[],
  startCellId: string,
  endCellId: string,
  cells: TriangleCell[],
): boolean {
  if (playerPath.length < 2) return false;
  if (playerPath[0] !== startCellId) return false;
  if (playerPath[playerPath.length - 1] !== endCellId) return false;

  const seen = new Set<string>();
  for (const c of playerPath) {
    if (seen.has(c)) return false;
    seen.add(c);
  }

  const cellMap = new Map<string, TriangleCell>();
  for (const c of cells) {
    cellMap.set(c.id, c);
  }

  for (const cid of playerPath) {
    const cell = cellMap.get(cid);
    if (!cell || cell.clueNumber !== null) return false;
  }

  for (let i = 0; i < playerPath.length - 1; i++) {
    const curr = cellMap.get(playerPath[i]);
    const next = playerPath[i + 1];
    if (!curr || !curr.neighborCellIds.includes(next)) return false;
  }

  const pathSet = new Set(playerPath);
  for (const cell of cells) {
    if (cell.clueNumber === null) continue;
    let count = 0;
    for (const nid of cell.neighborCellIds) {
      if (pathSet.has(nid)) count++;
    }
    if (count !== cell.clueNumber) return false;
  }

  return true;
}

export function validatePath(
  playerPath: string[],
  cellsOrLevel: TriangleCell[] | MazeLevel,
  startCellId?: string,
  endCellId?: string,
): boolean {
  if (!Array.isArray(cellsOrLevel)) {
    const level = cellsOrLevel as MazeLevel;
    return _runValidation(
      playerPath,
      level.startCellId,
      level.endCellId,
      level.cells,
    );
  }

  const cells = cellsOrLevel as TriangleCell[];
  return _runValidation(
    playerPath,
    startCellId!,
    endCellId!,
    cells,
  );
}
`;

fs.writeFileSync('./lib/triangle-maze-engine.ts', code);
console.log('DONE');
