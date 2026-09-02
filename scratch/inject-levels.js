const fs = require('fs');
const enginePath = 'd:/Mind game project/lib/triangle-maze-engine.ts';
const levelsPath = 'd:/Mind game project/scratch/new_levels.ts';

let engineCode = fs.readFileSync(enginePath, 'utf8');
const levelsCode = fs.readFileSync(levelsPath, 'utf8');

const startRegex = /const LEVEL_CONFIGS:\s*Record<number,.*>\s*=\s*\{/;
const endStr = 'export function generateHexaHiveLevel';

const startMatch = engineCode.match(startRegex);
if (!startMatch) {
  console.error("Could not find start of LEVEL_CONFIGS");
  process.exit(1);
}
const startIndex = startMatch.index;
const endIndex = engineCode.indexOf(endStr);
if (endIndex === -1) {
  console.error("Could not find end of LEVEL_CONFIGS");
  process.exit(1);
}

const before = engineCode.substring(0, startIndex);
const after = engineCode.substring(endIndex);

const newLevels = levelsCode.replace('export const LEVEL_CONFIGS', 'const LEVEL_CONFIGS');

const newEngineCode = before + newLevels + '\n' + after;

fs.writeFileSync(enginePath, newEngineCode);
console.log("Replaced LEVEL_CONFIGS successfully!");
