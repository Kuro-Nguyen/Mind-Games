const fs = require('fs');
const path = require('path');

const enginePath = path.join(__dirname, '../lib/triangle-maze-engine.ts');
let engineCode = fs.readFileSync(enginePath, 'utf8');

const newLevelsStr = fs.readFileSync(path.join(__dirname, 'new-levels.json'), 'utf16le');
const newLevels = JSON.parse(newLevelsStr.trim().replace(/^\uFEFF/, ''));

// We need to stringify each level and insert it.
let replacement = '';
for (let i = 21; i <= 30; i++) {
  replacement += `  "${i}": ${JSON.stringify(newLevels[i.toString()], null, 6).replace(/\n/g, '\n  ')}`;
  if (i < 30) {
    replacement += ',\n';
  }
}

// Find the start of level 21
const startIdx = engineCode.indexOf('  "21": {');
const endIdx = engineCode.indexOf('};', startIdx);

if (startIdx === -1 || endIdx === -1) {
  console.error("Could not find replacement boundaries");
  process.exit(1);
}

const newEngineCode = engineCode.substring(0, startIdx) + replacement + '\n' + engineCode.substring(endIdx);

fs.writeFileSync(enginePath, newEngineCode, 'utf8');
console.log("Updated triangle-maze-engine.ts successfully");
