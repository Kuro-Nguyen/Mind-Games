const fs = require('fs');
const levels = require('C:\\\\Users\\\\PC\\\\.gemini\\\\antigravity-ide\\\\brain\\\\1d9af33a-a8ea-496f-b3b1-3ca6f70bf831\\\\scratch\\\\levels-cells.json');

const code = `// ── Bee Challenges — Triangle Maze Engine ──────────────────────────────────
//
// Rules:
//   - Grid of equilateral triangles arranged into a hexagonal shape.
//   - Player draws a continuous, non-intersecting path through the cells 
//     (from cell center to cell center) crossing shared edges.
//   - Some triangles contain a clue number (0, 1, 2, 3). These cells are
//     OBSTACLES (the path cannot enter them).
//   - The clue number indicates exactly how many of its neighbor cells 
//     (which share an edge) are traversed by the solution path.
//   - clueNumber === null means the cell is NOT an obstacle and can be entered,
//     but does not provide a clue.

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
  const vid = (vr: number, vc: number) => \`v-\${vr}-\${vc}\`;
  if (isUpward) {
    return [vid(row, col + 1), vid(row+1, col), vid(row+1, col + 2)];
  } else {
    return [vid(row, col), vid(row, col + 2), vid(row+1, col + 1)];
  }
}

function hexGrid(N: number): { row: number; col: number; isUpward: boolean }[] {
  const cells: { row: number; col: number; isUpward: boolean }[] = [];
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
      edgeOwners.get(eid)!.push(\`\${row}-\${col}\`);
    }

    const [cx, cy] = centroid(vPos);
    cells.push({
      id: \`\${row}-\${col}\`,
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
    throw new Error(\`generateHexaHiveLevel: grid is empty for level \${level} (radius \${config.radius})\`);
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

  // Path cells cannot be obstacles (clueNumber !== null)
  for (const cid of playerPath) {
    const cell = cellMap.get(cid);
    if (!cell || cell.clueNumber !== null) return false;
  }

  // Path must be contiguous
  for (let i = 0; i < playerPath.length - 1; i++) {
    const curr = cellMap.get(playerPath[i]);
    const next = playerPath[i + 1];
    if (!curr || !curr.neighborCellIds.includes(next)) return false;
  }

  // Clue constraints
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
