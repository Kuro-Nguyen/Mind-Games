export type KakuroCell = 
  | { type: 'black'; down: number | null; right: number | null }
  | { type: 'white'; value: number | null }

export type KakuroState = {
  grid: KakuroCell[][]
  width: number
  height: number
}

export const DIFFICULTIES = {
  easy: { size: 5 },
  medium: { size: 7 },
  hard: { size: 9 },
  extreme: { size: 11 },
}

const TEMPLATES = {
  easy: [
    [
      '00000',
      '01110',
      '01111',
      '01111',
      '00110'
    ],
    [
      '00000',
      '01100',
      '01110',
      '00111',
      '00011'
    ],
    [
      '00000',
      '01111',
      '01111',
      '01100',
      '01100'
    ]
  ],
  medium: [
    [
      '0000000',
      '0110110',
      '0111110',
      '0011100',
      '0111110',
      '0110110',
      '0000000'
    ],
    [
      '0000000',
      '0111110',
      '0111110',
      '0110110',
      '0111110',
      '0111110',
      '0000000'
    ],
    [
      '0000000',
      '0111000',
      '0111100',
      '0111110',
      '0011110',
      '0001110',
      '0000000'
    ]
  ],
  hard: [
    [
      '000000000',
      '011111110',
      '011111110',
      '011000110',
      '011000110',
      '011000110',
      '011111110',
      '011111110',
      '000000000'
    ],
    [
      '000000000',
      '011101110',
      '011111110',
      '011101110',
      '001111100',
      '011101110',
      '011111110',
      '011101110',
      '000000000'
    ],
    [
      '000000000',
      '001111100',
      '001111100',
      '011111110',
      '011111110',
      '011111110',
      '001111100',
      '001111100',
      '000000000'
    ]
  ],
  extreme: [
    [
      '00000000000',
      '01111111110',
      '01111111110',
      '01110001110',
      '01110001110',
      '01110001110',
      '01110001110',
      '01110001110',
      '01111111110',
      '01111111110',
      '00000000000'
    ],
    [
      '00000000000',
      '00111111100',
      '00111111100',
      '01111111110',
      '01111011110',
      '01111011110',
      '01111011110',
      '01111111110',
      '00111111100',
      '00111111100',
      '00000000000'
    ],
    [
      '00000000000',
      '01111011110',
      '01111011110',
      '01111011110',
      '01111111110',
      '00001110000',
      '01111111110',
      '01111011110',
      '01111011110',
      '01111011110',
      '00000000000'
    ]
  ]
}

function fillGrid(layout: boolean[][], size: number): number[][] {
  const values = Array(size).fill(0).map(() => Array(size).fill(0));
  const whiteCells: {r: number, c: number}[] = [];
  
  for (let r = 1; r < size; r++) {
    for (let c = 1; c < size; c++) {
      if (layout[r][c]) whiteCells.push({r, c});
    }
  }

  function isValid(r: number, c: number, v: number): boolean {
    let curC = c - 1;
    while (curC > 0 && layout[r][curC]) {
      if (values[r][curC] === v) return false;
      curC--;
    }
    curC = c + 1;
    while (curC < size && layout[r][curC]) {
      if (values[r][curC] === v) return false;
      curC++;
    }
    let curR = r - 1;
    while (curR > 0 && layout[curR][c]) {
      if (values[curR][c] === v) return false;
      curR--;
    }
    curR = r + 1;
    while (curR < size && layout[curR][c]) {
      if (values[curR][c] === v) return false;
      curR++;
    }
    return true;
  }

  let iterations = 0;
  function backtrack(idx: number): boolean {
    if (idx === whiteCells.length) return true;
    if (iterations > 100000) return false;

    const {r, c} = whiteCells[idx];
    const nums = [1,2,3,4,5,6,7,8,9].sort(() => Math.random() - 0.5);

    for (const n of nums) {
      if (isValid(r, c, n)) {
        values[r][c] = n;
        iterations++;
        if (backtrack(idx + 1)) return true;
        values[r][c] = 0;
      }
    }
    return false;
  }

  const success = backtrack(0);
  return success ? values : [];
}

export function generateKakuro(difficulty: string): KakuroState {
  const diffLower = difficulty.toLowerCase() as keyof typeof DIFFICULTIES;
  const { size } = DIFFICULTIES[diffLower] || DIFFICULTIES.medium;
  const templates = TEMPLATES[diffLower as keyof typeof TEMPLATES] || TEMPLATES.medium;
  
  const template = templates[Math.floor(Math.random() * templates.length)];
  const layout = Array(size).fill(0).map(() => Array(size).fill(false));
  
  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      if (template[r][c] === '1') {
        layout[r][c] = true;
      }
    }
  }
  
  let values: number[][] = [];
  while (true) {
    values = fillGrid(layout, size);
    if (values.length > 0) break;
  }
  
  const grid: KakuroCell[][] = Array(size).fill(null).map(() => Array(size).fill(null));
  
  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      if (layout[r][c]) {
        grid[r][c] = { type: 'white', value: null };
      } else {
        let downSum: number | null = null;
        if (r + 1 < size && layout[r + 1][c]) {
          downSum = 0;
          let cur = r + 1;
          while (cur < size && layout[cur][c]) {
            downSum += values[cur][c];
            cur++;
          }
        }
        
        let rightSum: number | null = null;
        if (c + 1 < size && layout[r][c + 1]) {
          rightSum = 0;
          let cur = c + 1;
          while (cur < size && layout[r][cur]) {
            rightSum += values[r][cur];
            cur++;
          }
        }
        
        grid[r][c] = { type: 'black', down: downSum, right: rightSum };
      }
    }
  }
  
  return { grid, width: size, height: size };
}

export function checkKakuroWin(grid: KakuroCell[][]): boolean {
  // We strictly iterate through the current state of the player's board to validate.
  // We DO NOT check against a pre-generated solution matrix, allowing for alternative valid solutions.
  
  for (let r = 0; r < grid.length; r++) {
    for (let c = 0; c < grid[r].length; c++) {
      const cell = grid[r][c];
      
      // Condition 1: Are all playable white cells filled with numbers 1-9?
      if (cell.type === 'white') {
        if (typeof cell.value !== 'number' || cell.value < 1 || cell.value > 9) {
          return false;
        }
      } 
      else if (cell.type === 'black') {
        // Condition 2: For every horizontal run, does the sum match the left clue, AND are there no duplicate digits?
        if (cell.right !== null && cell.right > 0) {
          let runSum = 0;
          const seenDigits = new Set<number>();
          let cur = c + 1;
          
          while (cur < grid[r].length && grid[r][cur].type === 'white') {
            const wCell = grid[r][cur] as { type: 'white', value: number | null };
            const val = wCell.value;
            
            if (typeof val !== 'number' || val < 1 || val > 9) return false;
            if (seenDigits.has(val)) return false; // duplicate in run
            
            seenDigits.add(val);
            runSum += val;
            cur++;
          }
          
          if (runSum !== cell.right) return false;
        }
        
        // Condition 3: For every vertical run, does the sum match the top clue, AND are there no duplicate digits?
        if (cell.down !== null && cell.down > 0) {
          let runSum = 0;
          const seenDigits = new Set<number>();
          let cur = r + 1;
          
          while (cur < grid.length && grid[cur][c].type === 'white') {
            const wCell = grid[cur][c] as { type: 'white', value: number | null };
            const val = wCell.value;
            
            if (typeof val !== 'number' || val < 1 || val > 9) return false;
            if (seenDigits.has(val)) return false; // duplicate in run
            
            seenDigits.add(val);
            runSum += val;
            cur++;
          }
          
          if (runSum !== cell.down) return false;
        }
      }
    }
  }
  
  // If all conditions are inherently true based on the player's current inputs, trigger the win state.
  return true;
}

// Get conflicting cells to highlight them
export function getKakuroConflicts(grid: KakuroCell[][]): Set<string> {
  const conflicts = new Set<string>()
  
  for (let r = 0; r < grid.length; r++) {
    for (let c = 0; c < grid[r].length; c++) {
      const cell = grid[r][c]
      if (cell.type === 'black') {
        if (cell.right !== null) {
          let sum = 0
          const seen = new Map<number, string[]>()
          let cur = c + 1
          let allFilled = true
          const runCells: string[] = []
          while (cur < grid[r].length && grid[r][cur].type === 'white') {
            const v = (grid[r][cur] as Extract<KakuroCell, { type: 'white' }>).value
            const pos = `${r},${cur}`
            runCells.push(pos)
            if (v) {
              sum += v
              if (!seen.has(v)) seen.set(v, [])
              seen.get(v)!.push(pos)
            } else {
              allFilled = false
            }
            cur++
          }
          
          for (const [v, positions] of seen.entries()) {
            if (positions.length > 1) {
              positions.forEach(p => conflicts.add(p))
            }
          }
          
          if (allFilled && sum !== cell.right) {
            runCells.forEach(p => conflicts.add(p))
          } else if (sum > cell.right) {
            runCells.forEach(p => conflicts.add(p))
          }
        }
        
        if (cell.down !== null) {
          let sum = 0
          const seen = new Map<number, string[]>()
          let cur = r + 1
          let allFilled = true
          const runCells: string[] = []
          while (cur < grid.length && grid[cur][c].type === 'white') {
            const v = (grid[cur][c] as Extract<KakuroCell, { type: 'white' }>).value
            const pos = `${cur},${c}`
            runCells.push(pos)
            if (v) {
              sum += v
              if (!seen.has(v)) seen.set(v, [])
              seen.get(v)!.push(pos)
            } else {
              allFilled = false
            }
            cur++
          }
          
          for (const [v, positions] of seen.entries()) {
            if (positions.length > 1) {
              positions.forEach(p => conflicts.add(p))
            }
          }
          
          if (allFilled && sum !== cell.down) {
            runCells.forEach(p => conflicts.add(p))
          } else if (sum > cell.down) {
            runCells.forEach(p => conflicts.add(p))
          }
        }
      }
    }
  }
  
  return conflicts
}
