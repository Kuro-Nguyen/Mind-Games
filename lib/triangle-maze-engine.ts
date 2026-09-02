// ── Bee Challenges — Triangle Maze Engine ──────────────────────────────────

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
  const vid = (vr: number, vc: number) => `v-${vr}-${vc}`;
  if (isUpward) {
    return [vid(row, col + 1), vid(row+1, col), vid(row+1, col + 2)];
  } else {
    return [vid(row, col), vid(row, col + 2), vid(row+1, col + 1)];
  }
}

function hexGrid(radius: number): { row: number; col: number; isUpward: boolean }[] {
  const cells: { row: number; col: number; isUpward: boolean }[] = [];
  const R = radius;
  const totalRows = R * 2;
  
  for (let r = 0; r < totalRows; r++) {
    let len: number;
    let startCol: number;
    let startsUpward: boolean;

    if (r < R) {
      len = (2 * R - 1) + (2 * r);
      startCol = (2 * R - 1) - r;
      startsUpward = true;
    } else {
      len = (4 * R - 3) - (2 * (r - R));
      startCol = r;
      startsUpward = false;
    }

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

export function buildGrid(radius: number): GridData {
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
      edgeOwners.get(eid)!.push(`${row}-${col}`);
    }

    const [cx, cy] = centroid(vPos);
    cells.push({
      id: `${row}-${col}`,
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

const LEVEL_CONFIGS: Record<number, { radius: number; startCellId: string; endCellId: string; solutionPath: string[]; clues: Record<string, number> }> = {
  "1": {
      "radius": 3,
      "startCellId": "5-5",
      "endCellId": "3-8",
      "solutionPath": [
          "5-5",
          "5-6",
          "5-7",
          "5-8",
          "5-9",
          "4-9",
          "4-8",
          "4-7",
          "4-6",
          "3-6",
          "3-7",
          "3-8"
      ],
      "clues": {
          "2-7": 1,
          "3-5": 1,
          "4-5": 2,
          "4-10": 1
      }
  },
  "2": {
      "radius": 3,
      "startCellId": "2-3",
      "endCellId": "1-8",
      "solutionPath": [
          "2-3",
          "3-3",
          "3-4",
          "3-5",
          "2-5",
          "2-4",
          "1-4",
          "1-5",
          "1-6",
          "2-6",
          "2-7",
          "2-8",
          "1-8"
      ],
      "clues": {
          "0-5": 1,
          "1-9": 1,
          "2-9": 1,
          "3-6": 1,
          "3-7": 1,
          "4-4": 1
      }
  },
  "3": {
      "radius": 3,
      "startCellId": "5-8",
      "endCellId": "2-6",
      "solutionPath": [
          "5-8",
          "5-9",
          "4-9",
          "4-8",
          "4-7",
          "4-6",
          "3-6",
          "3-5",
          "3-4",
          "3-3",
          "2-3",
          "2-4",
          "2-5",
          "2-6"
      ],
      "clues": {
          "1-6": 1,
          "2-7": 1,
          "3-7": 1,
          "3-8": 1,
          "4-4": 1,
          "4-10": 1
      }
  },
  "4": {
      "radius": 3,
      "startCellId": "5-9",
      "endCellId": "1-5",
      "solutionPath": [
          "5-9",
          "4-9",
          "4-8",
          "3-8",
          "3-7",
          "2-7",
          "2-6",
          "2-5",
          "3-5",
          "3-4",
          "3-3",
          "2-3",
          "2-4",
          "1-4",
          "1-5"
      ],
      "clues": {
          "0-5": 1,
          "1-6": 2,
          "2-8": 1,
          "3-6": 2,
          "3-9": 1,
          "4-7": 1
      }
  },
  "5": {
      "radius": 3,
      "startCellId": "1-10",
      "endCellId": "5-5",
      "solutionPath": [
          "1-10",
          "1-9",
          "0-9",
          "0-8",
          "0-7",
          "0-6",
          "0-5",
          "1-5",
          "1-4",
          "2-4",
          "2-3",
          "3-3",
          "3-4",
          "4-4",
          "4-5",
          "5-5"
      ],
      "clues": {
          "1-6": 1,
          "1-7": 1,
          "1-8": 1,
          "2-5": 1,
          "3-5": 1
      }
  },
  "6": {
      "radius": 3,
      "startCellId": "5-5",
      "endCellId": "3-4",
      "solutionPath": [
          "5-5",
          "4-5",
          "4-6",
          "4-7",
          "5-7",
          "5-8",
          "5-9",
          "4-9",
          "4-10",
          "3-10",
          "3-9",
          "3-8",
          "3-7",
          "3-6",
          "3-5",
          "3-4"
      ],
      "clues": {
          "2-5": 1,
          "2-7": 1,
          "2-9": 1,
          "3-11": 1,
          "5-6": 2
      }
  },
  "7": {
      "radius": 3,
      "startCellId": "5-6",
      "endCellId": "3-8",
      "solutionPath": [
          "5-6",
          "5-7",
          "5-8",
          "5-9",
          "4-9",
          "4-10",
          "3-10",
          "3-11",
          "2-11",
          "2-10",
          "1-10",
          "1-9",
          "1-8",
          "2-8",
          "2-9",
          "3-9",
          "3-8"
      ],
      "clues": {
          "0-9": 1,
          "1-7": 1,
          "3-7": 1,
          "5-5": 1
      }
  },
  "8": {
      "radius": 3,
      "startCellId": "2-3",
      "endCellId": "3-9",
      "solutionPath": [
          "2-3",
          "3-3",
          "3-4",
          "3-5",
          "2-5",
          "2-4",
          "1-4",
          "1-5",
          "0-5",
          "0-6",
          "0-7",
          "1-7",
          "1-6",
          "2-6",
          "2-7",
          "3-7",
          "3-8",
          "3-9"
      ],
      "clues": {
          "0-8": 1,
          "2-8": 1,
          "3-10": 1,
          "4-8": 1
      }
  },
  "9": {
      "radius": 3,
      "startCellId": "2-11",
      "endCellId": "3-6",
      "solutionPath": [
          "2-11",
          "3-11",
          "3-10",
          "4-10",
          "4-9",
          "5-9",
          "5-8",
          "5-7",
          "5-6",
          "5-5",
          "4-5",
          "4-4",
          "3-4",
          "3-3",
          "2-3",
          "2-4",
          "2-5",
          "3-5",
          "3-6"
      ],
      "clues": {
          "2-6": 1,
          "3-9": 1,
          "4-7": 1,
          "4-8": 1
      }
  },
  "10": {
      "radius": 3,
      "startCellId": "5-6",
      "endCellId": "3-9",
      "solutionPath": [
          "5-6",
          "5-5",
          "4-5",
          "4-4",
          "3-4",
          "3-3",
          "2-3",
          "2-4",
          "2-5",
          "3-5",
          "3-6",
          "3-7",
          "2-7",
          "2-8",
          "2-9",
          "2-10",
          "2-11",
          "3-11",
          "3-10",
          "3-9"
      ],
      "clues": {
          "1-4": 1,
          "2-6": 2,
          "4-6": 2,
          "4-10": 1
      }
  },
  "11": {
      "radius": 3,
      "startCellId": "0-6",
      "endCellId": "0-9",
      "solutionPath": [
          "0-6",
          "0-5",
          "1-5",
          "1-4",
          "2-4",
          "2-5",
          "3-5",
          "3-6",
          "3-7",
          "3-8",
          "3-9",
          "2-9",
          "2-8",
          "2-7",
          "2-6",
          "1-6",
          "1-7",
          "0-7",
          "0-8",
          "0-9"
      ],
      "clues": {
          "2-3": 1,
          "3-4": 1,
          "3-10": 1
      }
  },
  "12": {
      "radius": 3,
      "startCellId": "3-11",
      "endCellId": "4-8",
      "solutionPath": [
          "3-11",
          "3-10",
          "4-10",
          "4-9",
          "5-9",
          "5-8",
          "5-7",
          "5-6",
          "5-5",
          "4-5",
          "4-4",
          "3-4",
          "3-3",
          "2-3",
          "2-4",
          "2-5",
          "3-5",
          "3-6",
          "4-6",
          "4-7",
          "4-8"
      ],
      "clues": {
          "2-6": 1,
          "3-7": 1,
          "3-8": 1
      }
  },
  "13": {
      "radius": 3,
      "startCellId": "5-5",
      "endCellId": "3-8",
      "solutionPath": [
          "5-5",
          "5-6",
          "5-7",
          "4-7",
          "4-6",
          "4-5",
          "4-4",
          "3-4",
          "3-5",
          "2-5",
          "2-4",
          "1-4",
          "1-5",
          "0-5",
          "0-6",
          "0-7",
          "1-7",
          "1-6",
          "2-6",
          "2-7",
          "3-7",
          "3-8"
      ],
      "clues": {
          "0-8": 1,
          "2-3": 1,
          "2-8": 1,
          "3-9": 1,
          "4-8": 2,
          "5-8": 1
      }
  },
  "14": {
      "radius": 3,
      "startCellId": "5-6",
      "endCellId": "0-9",
      "solutionPath": [
          "5-6",
          "5-7",
          "5-8",
          "5-9",
          "4-9",
          "4-8",
          "3-8",
          "3-9",
          "2-9",
          "2-10",
          "1-10",
          "1-9",
          "1-8",
          "2-8",
          "2-7",
          "2-6",
          "1-6",
          "1-5",
          "0-5",
          "0-6",
          "0-7",
          "0-8",
          "0-9"
      ],
      "clues": {
          "1-7": 3,
          "2-5": 1,
          "3-10": 1,
          "4-7": 2,
          "4-10": 1,
          "5-5": 1
      }
  },
  "15": {
      "radius": 3,
      "startCellId": "1-4",
      "endCellId": "4-6",
      "solutionPath": [
          "1-4",
          "1-5",
          "0-5",
          "0-6",
          "0-7",
          "0-8",
          "0-9",
          "1-9",
          "1-10",
          "2-10",
          "2-11",
          "3-11",
          "3-10",
          "4-10",
          "4-9",
          "4-8",
          "3-8",
          "3-9",
          "2-9",
          "2-8",
          "2-7",
          "3-7",
          "3-6",
          "4-6"
      ],
      "clues": {
          "1-6": 1,
          "1-7": 1,
          "2-6": 1,
          "3-5": 1,
          "4-5": 1,
          "4-7": 2,
          "5-9": 1
      }
  },
  "16": {
      "radius": 3,
      "startCellId": "2-3",
      "endCellId": "1-9",
      "solutionPath": [
          "2-3",
          "2-4",
          "2-5",
          "2-6",
          "2-7",
          "3-7",
          "3-6",
          "3-5",
          "3-4",
          "4-4",
          "4-5",
          "5-5",
          "5-6",
          "5-7",
          "5-8",
          "5-9",
          "4-9",
          "4-10",
          "3-10",
          "3-11",
          "2-11",
          "2-10",
          "1-10",
          "1-9"
      ],
      "clues": {
          "0-9": 1,
          "1-8": 1,
          "2-8": 1,
          "2-9": 1,
          "3-3": 2,
          "3-8": 1,
          "4-6": 2,
          "4-7": 1,
          "4-8": 1
      }
  },
  "17": {
      "radius": 3,
      "startCellId": "5-6",
      "endCellId": "1-4",
      "solutionPath": [
          "5-6",
          "5-5",
          "4-5",
          "4-4",
          "3-4",
          "3-5",
          "3-6",
          "4-6",
          "4-7",
          "4-8",
          "3-8",
          "3-7",
          "2-7",
          "2-8",
          "2-9",
          "2-10",
          "1-10",
          "1-9",
          "0-9",
          "0-8",
          "0-7",
          "0-6",
          "0-5",
          "1-5",
          "1-4"
      ],
      "clues": {
          "1-8": 2,
          "2-4": 1,
          "2-5": 1,
          "2-6": 1,
          "2-11": 1,
          "3-9": 2,
          "4-9": 1,
          "5-7": 2
      }
  },
  "18": {
      "radius": 3,
      "startCellId": "1-10",
      "endCellId": "5-7",
      "solutionPath": [
          "1-10",
          "1-9",
          "0-9",
          "0-8",
          "0-7",
          "1-7",
          "1-8",
          "2-8",
          "2-7",
          "2-6",
          "1-6",
          "1-5",
          "1-4",
          "2-4",
          "2-5",
          "3-5",
          "3-4",
          "4-4",
          "4-5",
          "4-6",
          "4-7",
          "4-8",
          "4-9",
          "5-9",
          "5-8",
          "5-7"
      ],
      "clues": {
          "0-6": 1,
          "2-3": 1,
          "2-9": 1,
          "2-10": 1,
          "3-3": 1,
          "3-7": 1,
          "3-8": 1,
          "4-10": 1,
          "5-6": 1
      }
  },
  "19": {
      "radius": 3,
      "startCellId": "4-4",
      "endCellId": "3-11",
      "solutionPath": [
          "4-4",
          "4-5",
          "5-5",
          "5-6",
          "5-7",
          "4-7",
          "4-6",
          "3-6",
          "3-7",
          "2-7",
          "2-6",
          "2-5",
          "2-4",
          "1-4",
          "1-5",
          "0-5",
          "0-6",
          "0-7",
          "0-8",
          "0-9",
          "1-9",
          "1-8",
          "2-8",
          "2-9",
          "3-9",
          "3-10",
          "3-11"
      ],
      "clues": {
          "1-6": 2,
          "1-7": 2,
          "1-10": 1,
          "2-3": 1,
          "2-10": 1,
          "3-4": 1,
          "3-5": 2,
          "3-8": 2,
          "4-10": 1,
          "5-8": 1
      }
  },
  "20": {
      "radius": 3,
      "startCellId": "4-10",
      "endCellId": "0-7",
      "solutionPath": [
          "4-10",
          "3-10",
          "3-11",
          "2-11",
          "2-10",
          "1-10",
          "1-9",
          "1-8",
          "2-8",
          "2-9",
          "3-9",
          "3-8",
          "4-8",
          "4-7",
          "5-7",
          "5-6",
          "5-5",
          "4-5",
          "4-4",
          "3-4",
          "3-5",
          "2-5",
          "2-6",
          "1-6",
          "1-5",
          "0-5",
          "0-6",
          "0-7"
      ],
      "clues": {
          "0-8": 1,
          "0-9": 1,
          "1-4": 1,
          "1-7": 3,
          "2-7": 2,
          "3-3": 1,
          "3-6": 1,
          "4-6": 2,
          "4-9": 2,
          "5-8": 1
      }
  },
  "21": {
        "radius": 4,
        "startCellId": "0-12",
        "endCellId": "2-5",
        "solutionPath": [
              "0-12",
              "0-13",
              "1-13",
              "1-12",
              "2-12",
              "2-13",
              "3-13",
              "3-14",
              "4-14",
              "4-15",
              "5-15",
              "5-14",
              "6-14",
              "6-13",
              "7-13",
              "7-12",
              "7-11",
              "7-10",
              "7-9",
              "7-8",
              "7-7",
              "6-7",
              "6-6",
              "5-6",
              "5-5",
              "4-5",
              "4-6",
              "3-6",
              "3-7",
              "3-8",
              "3-9",
              "3-10",
              "4-10",
              "4-11",
              "5-11",
              "5-10",
              "5-9",
              "4-9",
              "4-8",
              "4-7",
              "5-7",
              "5-8",
              "6-8",
              "6-9",
              "6-10",
              "6-11",
              "6-12",
              "5-12",
              "5-13",
              "4-13",
              "4-12",
              "3-12",
              "3-11",
              "2-11",
              "2-10",
              "2-9",
              "2-8",
              "2-7",
              "2-6",
              "2-5"
        ],
        "clues": {
              "0-11": 1,
              "1-6": 1,
              "1-8": 1,
              "1-14": 1,
              "2-14": 1,
              "3-5": 2,
              "3-15": 1,
              "4-16": 1
        }
  },
  "22": {
        "radius": 4,
        "startCellId": "1-6",
        "endCellId": "5-5",
        "solutionPath": [
              "1-6",
              "1-7",
              "0-7",
              "0-8",
              "0-9",
              "0-10",
              "0-11",
              "1-11",
              "1-12",
              "1-13",
              "1-14",
              "2-14",
              "2-15",
              "3-15",
              "3-16",
              "4-16",
              "4-15",
              "5-15",
              "5-14",
              "6-14",
              "6-13",
              "6-12",
              "6-11",
              "7-11",
              "7-10",
              "7-9",
              "6-9",
              "6-10",
              "5-10",
              "5-11",
              "5-12",
              "5-13",
              "4-13",
              "4-12",
              "4-11",
              "4-10",
              "3-10",
              "3-11",
              "3-12",
              "3-13",
              "2-13",
              "2-12",
              "2-11",
              "2-10",
              "1-10",
              "1-9",
              "1-8",
              "2-8",
              "2-9",
              "3-9",
              "3-8",
              "4-8",
              "4-9",
              "5-9",
              "5-8",
              "5-7",
              "5-6",
              "5-5"
        ],
        "clues": {
              "0-13": 1,
              "2-6": 1,
              "4-5": 1,
              "4-14": 2,
              "6-6": 1,
              "6-8": 2,
              "7-8": 1,
              "7-12": 1
        }
  },
  "23": {
        "radius": 4,
        "startCellId": "7-12",
        "endCellId": "7-10",
        "solutionPath": [
              "7-12",
              "7-13",
              "6-13",
              "6-14",
              "5-14",
              "5-15",
              "4-15",
              "4-16",
              "3-16",
              "3-15",
              "2-15",
              "2-14",
              "2-13",
              "2-12",
              "1-12",
              "1-11",
              "0-11",
              "0-10",
              "0-9",
              "0-8",
              "0-7",
              "1-7",
              "1-6",
              "2-6",
              "2-7",
              "3-7",
              "3-8",
              "4-8",
              "4-7",
              "5-7",
              "5-8",
              "5-9",
              "5-10",
              "5-11",
              "4-11",
              "4-10",
              "3-10",
              "3-9",
              "2-9",
              "2-8",
              "1-8",
              "1-9",
              "1-10",
              "2-10",
              "2-11",
              "3-11",
              "3-12",
              "3-13",
              "3-14",
              "4-14",
              "4-13",
              "5-13",
              "5-12",
              "6-12",
              "6-11",
              "7-11",
              "7-10"
        ],
        "clues": {
              "1-14": 1,
              "2-5": 1,
              "3-6": 1,
              "4-6": 1,
              "4-12": 3,
              "6-8": 1,
              "6-10": 2
        }
  },
  "24": {
        "radius": 4,
        "startCellId": "7-13",
        "endCellId": "6-6",
        "solutionPath": [
              "7-13",
              "6-13",
              "6-14",
              "5-14",
              "5-15",
              "4-15",
              "4-16",
              "3-16",
              "3-15",
              "2-15",
              "2-14",
              "1-14",
              "1-13",
              "0-13",
              "0-12",
              "0-11",
              "0-10",
              "0-9",
              "0-8",
              "0-7",
              "1-7",
              "1-8",
              "1-9",
              "1-10",
              "1-11",
              "1-12",
              "2-12",
              "2-13",
              "3-13",
              "3-14",
              "4-14",
              "4-13",
              "5-13",
              "5-12",
              "6-12",
              "6-11",
              "6-10",
              "5-10",
              "5-11",
              "4-11",
              "4-12",
              "3-12",
              "3-11",
              "2-11",
              "2-10",
              "2-9",
              "3-9",
              "3-10",
              "4-10",
              "4-9",
              "4-8",
              "4-7",
              "5-7",
              "5-6",
              "6-6"
        ],
        "clues": {
              "2-8": 2,
              "3-8": 2,
              "4-6": 1,
              "6-9": 1,
              "7-11": 1,
              "7-12": 1
        }
  },
  "25": {
        "radius": 4,
        "startCellId": "5-15",
        "endCellId": "0-10",
        "solutionPath": [
              "5-15",
              "5-14",
              "6-14",
              "6-13",
              "7-13",
              "7-12",
              "7-11",
              "7-10",
              "7-9",
              "7-8",
              "7-7",
              "6-7",
              "6-6",
              "5-6",
              "5-5",
              "4-5",
              "4-6",
              "3-6",
              "3-7",
              "2-7",
              "2-6",
              "1-6",
              "1-7",
              "0-7",
              "0-8",
              "0-9",
              "1-9",
              "1-8",
              "2-8",
              "2-9",
              "3-9",
              "3-8",
              "4-8",
              "4-7",
              "5-7",
              "5-8",
              "6-8",
              "6-9",
              "6-10",
              "6-11",
              "6-12",
              "5-12",
              "5-11",
              "5-10",
              "5-9",
              "4-9",
              "4-10",
              "4-11",
              "4-12",
              "3-12",
              "3-13",
              "2-13",
              "2-12",
              "1-12",
              "1-11",
              "0-11",
              "0-10"
        ],
        "clues": {
              "0-12": 1,
              "1-10": 2,
              "2-5": 1,
              "2-11": 1,
              "2-14": 1,
              "3-5": 1,
              "3-11": 1,
              "3-14": 1,
              "4-15": 1,
              "5-13": 2
        }
  },
  "26": {
        "radius": 4,
        "startCellId": "0-8",
        "endCellId": "0-10",
        "solutionPath": [
              "0-8",
              "0-7",
              "1-7",
              "1-6",
              "2-6",
              "2-5",
              "3-5",
              "3-4",
              "4-4",
              "4-5",
              "5-5",
              "5-6",
              "6-6",
              "6-7",
              "7-7",
              "7-8",
              "7-9",
              "7-10",
              "7-11",
              "7-12",
              "7-13",
              "6-13",
              "6-14",
              "5-14",
              "5-13",
              "5-12",
              "5-11",
              "4-11",
              "4-10",
              "3-10",
              "3-11",
              "2-11",
              "2-10",
              "2-9",
              "3-9",
              "3-8",
              "4-8",
              "4-9",
              "5-9",
              "5-10",
              "6-10",
              "6-9",
              "6-8",
              "5-8",
              "5-7",
              "4-7",
              "4-6",
              "3-6",
              "3-7",
              "2-7",
              "2-8",
              "1-8",
              "1-9",
              "0-9",
              "0-10"
        ],
        "clues": {
              "0-11": 1,
              "1-10": 2,
              "2-12": 1,
              "3-12": 1,
              "4-12": 1,
              "5-15": 1,
              "6-12": 2
        }
  },
  "27": {
        "radius": 4,
        "startCellId": "4-16",
        "endCellId": "5-15",
        "solutionPath": [
              "4-16",
              "3-16",
              "3-15",
              "2-15",
              "2-14",
              "2-13",
              "2-12",
              "1-12",
              "1-11",
              "0-11",
              "0-10",
              "0-9",
              "0-8",
              "0-7",
              "1-7",
              "1-8",
              "2-8",
              "2-7",
              "2-6",
              "2-5",
              "3-5",
              "3-4",
              "4-4",
              "4-5",
              "5-5",
              "5-6",
              "5-7",
              "5-8",
              "5-9",
              "4-9",
              "4-8",
              "4-7",
              "4-6",
              "3-6",
              "3-7",
              "3-8",
              "3-9",
              "2-9",
              "2-10",
              "2-11",
              "3-11",
              "3-10",
              "4-10",
              "4-11",
              "5-11",
              "5-12",
              "5-13",
              "4-13",
              "4-12",
              "3-12",
              "3-13",
              "3-14",
              "4-14",
              "4-15",
              "5-15"
        ],
        "clues": {
              "1-10": 2,
              "1-13": 1,
              "1-14": 1,
              "6-6": 1
        }
  },
  "28": {
        "radius": 4,
        "startCellId": "6-14",
        "endCellId": "4-16",
        "solutionPath": [
              "6-14",
              "6-13",
              "7-13",
              "7-12",
              "7-11",
              "7-10",
              "7-9",
              "7-8",
              "7-7",
              "6-7",
              "6-6",
              "5-6",
              "5-5",
              "4-5",
              "4-4",
              "3-4",
              "3-5",
              "2-5",
              "2-6",
              "1-6",
              "1-7",
              "0-7",
              "0-8",
              "0-9",
              "1-9",
              "1-10",
              "2-10",
              "2-9",
              "3-9",
              "3-8",
              "3-7",
              "3-6",
              "4-6",
              "4-7",
              "5-7",
              "5-8",
              "6-8",
              "6-9",
              "6-10",
              "5-10",
              "5-9",
              "4-9",
              "4-10",
              "3-10",
              "3-11",
              "2-11",
              "2-12",
              "2-13",
              "3-13",
              "3-12",
              "4-12",
              "4-11",
              "5-11",
              "5-12",
              "5-13",
              "4-13",
              "4-14",
              "4-15",
              "4-16"
        ],
        "clues": {
              "1-8": 2,
              "1-11": 1,
              "2-14": 1,
              "3-14": 2,
              "3-16": 1,
              "5-14": 2,
              "5-15": 1,
              "6-12": 2
        }
  },
  "29": {
        "radius": 4,
        "startCellId": "6-6",
        "endCellId": "3-16",
        "solutionPath": [
              "6-6",
              "5-6",
              "5-5",
              "4-5",
              "4-4",
              "3-4",
              "3-5",
              "2-5",
              "2-6",
              "1-6",
              "1-7",
              "0-7",
              "0-8",
              "0-9",
              "0-10",
              "0-11",
              "0-12",
              "0-13",
              "1-13",
              "1-14",
              "2-14",
              "2-13",
              "3-13",
              "3-12",
              "3-11",
              "2-11",
              "2-12",
              "1-12",
              "1-11",
              "1-10",
              "2-10",
              "2-9",
              "3-9",
              "3-8",
              "3-7",
              "3-6",
              "4-6",
              "4-7",
              "4-8",
              "4-9",
              "5-9",
              "5-10",
              "6-10",
              "6-11",
              "6-12",
              "5-12",
              "5-11",
              "4-11",
              "4-12",
              "4-13",
              "4-14",
              "3-14",
              "3-15",
              "3-16"
        ],
        "clues": {
              "1-8": 1,
              "1-9": 2,
              "2-7": 2,
              "2-15": 2,
              "3-10": 2,
              "4-10": 2,
              "5-7": 2,
              "5-8": 1,
              "6-7": 1,
              "7-11": 1
        }
  },
  "30": {
        "radius": 4,
        "startCellId": "2-5",
        "endCellId": "5-5",
        "solutionPath": [
              "2-5",
              "2-6",
              "1-6",
              "1-7",
              "0-7",
              "0-8",
              "0-9",
              "0-10",
              "0-11",
              "0-12",
              "0-13",
              "1-13",
              "1-14",
              "2-14",
              "2-15",
              "3-15",
              "3-14",
              "4-14",
              "4-13",
              "5-13",
              "5-14",
              "6-14",
              "6-13",
              "6-12",
              "5-12",
              "5-11",
              "4-11",
              "4-12",
              "3-12",
              "3-13",
              "2-13",
              "2-12",
              "1-12",
              "1-11",
              "1-10",
              "1-9",
              "1-8",
              "2-8",
              "2-7",
              "3-7",
              "3-8",
              "3-9",
              "2-9",
              "2-10",
              "2-11",
              "3-11",
              "3-10",
              "4-10",
              "4-9",
              "4-8",
              "4-7",
              "4-6",
              "4-5",
              "5-5"
        ],
        "clues": {
              "3-5": 1,
              "3-16": 1,
              "4-4": 1,
              "4-15": 1,
              "5-10": 1,
              "5-15": 1,
              "7-13": 1
        }
  }
};

export function generateHexaHiveLevel(level: number): MazeLevel {
  const config = LEVEL_CONFIGS[level] || LEVEL_CONFIGS[1];
  const { cells, edges, vertices } = buildGrid(config.radius);

  if (cells.length === 0) {
    throw new Error(`generateHexaHiveLevel: grid is empty`);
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
