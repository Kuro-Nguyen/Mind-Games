const fs = require('fs');

// -- Geometry copied from engine --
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

function hexMask(radius) {
  const cells = [];
  const totalRows = 2 * radius;
  for (let r = 0; r < totalRows; r++) {
    const distFromMid = Math.abs(r - (radius - 0.5));
    const allowed = Math.round((2 * radius) - 2 * distFromMid);
    const totalCols = 4 * radius;
    const startCol = Math.floor((totalCols - allowed) / 2);
    for (let c = startCol; c < startCol + allowed; c++) {
      cells.push({ row: r, col: c });
    }
  }
  return cells;
}

function buildGrid(radius) {
  const cellDefs = hexMask(radius);
  const adjacency = new Map();
  const edgeRefCount = new Map();
  const edgeMap = new Map();

  const edgeId = (vA, vB) => [vA, vB].sort().join('|');

  for (const { row, col } of cellDefs) {
    const isUpward = col % 2 === 0;
    const vIds = vertexIds(row, col, isUpward);
    for (let i = 0; i < 3; i++) {
      if (!adjacency.has(vIds[i])) adjacency.set(vIds[i], new Set());
    }
    const [v0, v1, v2] = vIds;
    const eBase = edgeId(v1, v2);
    const eLeft = edgeId(v0, v1);
    const eRight = edgeId(v0, v2);

    for (const [eid, va, vb] of [[eBase, v1, v2], [eLeft, v0, v1], [eRight, v0, v2]]) {
      if (!edgeMap.has(eid)) edgeMap.set(eid, [va, vb]);
      edgeRefCount.set(eid, (edgeRefCount.get(eid) || 0) + 1);
      adjacency.get(va).add(vb);
      adjacency.get(vb).add(va);
    }
  }

  const outerVertices = new Set();
  for (const [eid, count] of edgeRefCount) {
    if (count === 1) {
      const [va, vb] = edgeMap.get(eid);
      outerVertices.add(va);
      outerVertices.add(vb);
    }
  }
  return { adjacency, outerVertices: Array.from(outerVertices) };
}

function shuffle(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function randomWalk(start, end, adjacency, maxLength) {
  const path = [start];
  const visited = new Set([start]);
  
  let current = start;
  while (current !== end) {
    if (path.length > maxLength) return null; // too long
    
    // Check if end is reachable in one step to prefer finishing
    const neighbors = Array.from(adjacency.get(current) || []);
    if (neighbors.includes(end)) {
      path.push(end);
      return path;
    }
    
    const unvisited = neighbors.filter(v => !visited.has(v));
    if (unvisited.length === 0) return null; // stuck
    
    // Pick random unvisited neighbor
    const next = unvisited[Math.floor(Math.random() * unvisited.length)];
    visited.add(next);
    path.push(next);
    current = next;
  }
  return path;
}

const levels = {};

for (let i = 1; i <= 30; i++) {
  const radius = i <= 5 ? 2 : (i <= 15 ? 3 : (i <= 25 ? 4 : 5));
  const grid = buildGrid(radius);
  
  let solutionPath = null;
  let startNode = '';
  let endNode = '';
  
  let attempts = 0;
  while (!solutionPath && attempts < 1000) {
    attempts++;
    const outer = shuffle(grid.outerVertices);
    startNode = outer[0];
    endNode = outer[1];
    
    if (grid.adjacency.get(startNode).has(endNode)) continue;
    
    const maxLength = radius * radius * 3; 
    
    solutionPath = randomWalk(startNode, endNode, grid.adjacency, maxLength);
  }
  
  if (!solutionPath) {
    console.error(`Failed to generate level ${i}`);
    const outer = shuffle(grid.outerVertices);
    startNode = outer[0];
    endNode = Array.from(grid.adjacency.get(startNode))[0];
    solutionPath = [startNode, endNode];
  }
  
  levels[i] = {
    radius,
    startNode,
    endNode,
    solutionPath
  };
  console.log(`Generated level ${i} with path length ${solutionPath.length}`);
}

fs.writeFileSync('C:\\Users\\PC\\.gemini\\antigravity-ide\\brain\\1d9af33a-a8ea-496f-b3b1-3ca6f70bf831\\scratch\\levels.json', JSON.stringify(levels, null, 2));
console.log('Done generating levels!');
