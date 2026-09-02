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
      cells.push({ row: r, col: startCol + i, isUpward });
    }
  }
  return cells;
}

function buildGrid(N) {
  const cellDefs = hexGrid(N);
  const adjacency = new Map();
  const edgeRefCount = new Map();
  const edgeMap = new Map();

  const edgeId = (vA, vB) => [vA, vB].sort().join('|');

  for (const { row, col, isUpward } of cellDefs) {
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
    if (path.length > maxLength) return null;
    const neighbors = Array.from(adjacency.get(current) || []);
    if (neighbors.includes(end)) {
      path.push(end);
      return path;
    }
    const unvisited = neighbors.filter(v => !visited.has(v));
    if (unvisited.length === 0) return null;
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
    const maxLength = N * N * 3; 
    solutionPath = randomWalk(startNode, endNode, grid.adjacency, maxLength);
  }
  if (!solutionPath) {
    console.error(`Failed to generate level ${i}`);
    const outer = shuffle(grid.outerVertices);
    startNode = outer[0];
    endNode = Array.from(grid.adjacency.get(startNode))[0];
    solutionPath = [startNode, endNode];
  }
  levels[i] = { radius: N, startNode, endNode, solutionPath };
  console.log(`Generated level ${i} with path length ${solutionPath.length}`);
}

fs.writeFileSync('C:\\Users\\PC\\.gemini\\antigravity-ide\\brain\\1d9af33a-a8ea-496f-b3b1-3ca6f70bf831\\scratch\\levels-hex.json', JSON.stringify(levels, null, 2));
console.log('Done!');
