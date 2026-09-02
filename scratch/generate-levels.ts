import { generateHexaHiveLevel } from '../lib/triangle-maze-engine';
import * as fs from 'fs';

async function generate() {
    const levels: Record<number, any> = {};
    for (let i = 1; i <= 30; i++) {
        console.log(`Generating level ${i}...`);
        try {
            const maze = generateHexaHiveLevel(i);
            const radius = i <= 5 ? 2 : (i <= 15 ? 3 : (i <= 25 ? 4 : 5));
            levels[i] = {
                radius: radius,
                startCellId: maze.startCellId,
                endCellId: maze.endCellId,
                solutionPath: maze.solutionPath
            };
        } catch (e) {
            console.error(`Failed level ${i}:`, e);
            i--; // retry
        }
    }
    
    fs.writeFileSync('C:\\Users\\PC\\.gemini\\antigravity-ide\\brain\\1d9af33a-a8ea-496f-b3b1-3ca6f70bf831\\scratch\\levels.json', JSON.stringify(levels, null, 2));
    console.log('Done!');
}

generate();
