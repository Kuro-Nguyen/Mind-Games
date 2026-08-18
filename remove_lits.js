const fs = require('fs');
const path = require('path');

const projectDir = 'd:\\Mind game project';

const replacements = [
  {
    file: 'lib/games.ts',
    replaces: [
      { search: /\s*LITSIcon,/g, replace: '' },
      { search: /\s*\{\s*id:\s*'lits'[\s\S]*?accent:\s*'violet',\s*\},/g, replace: '' }
    ]
  },
  {
    file: 'components/solo/solo-game.tsx',
    replaces: [
      { search: /import \{ LITSBoard \} from '@\/components\/games\/lits-board'\r?\n/g, replace: '' },
      { search: /import \{ generateLITS, checkLITSWin, getLITSConflicts \} from '@\/lib\/lits'\r?\n/g, replace: '' },
      { search: /'lits', /g, replace: '' },
      { search: /\} else if \(activeGameId === 'lits'\) \{[\s\S]*?initial = \{ \.\.\.state, gameType: 'lits' \}\r?\n\s*/g, replace: '' },
      { search: /\} else if \(effectiveGameId === 'lits' && \(!gameState\.gameType \|\| gameState\.gameType === 'lits'\)\) \{[\s\S]*?(?=\} else if \(effectiveGameId === 'light-up')/g, replace: '' }
    ]
  },
  {
    file: 'hooks/useGameEngine.ts',
    replaces: [
      { search: /import \{ generateLITS \} from '@\/lib\/lits'\r?\n/g, replace: '' },
      { search: /\} else if \(nextGame === 'lits'\) \{\r?\n\s*const state = generateLITS\(roomDifficulty\)\r?\n\s*nextState = \{ \.\.\.state, gameType: 'lits' \}\r?\n\s*/g, replace: '' }
    ]
  },
  {
    file: 'app/pvp/[matchId]/page.tsx',
    replaces: [
      { search: /import \{ LITSBoard \} from '@\/components\/games\/lits-board'\r?\n/g, replace: '' },
      { search: /import \{ checkLITSWin \} from '@\/lib\/lits'\r?\n/g, replace: '' },
      { search: /case 'lits':\r?\n\s*return checkLITSWin\(\(room\.state as any\)\.p1State\)\r?\n\s*/g, replace: '' },
      { search: /case 'lits':\r?\n\s*return checkLITSWin\(\(room\.state as any\)\.p2State\)\r?\n\s*/g, replace: '' },
      { search: /case 'lits':\r?\n\s*return \(\r?\n\s*<LITSBoard\r?\n\s*state=\{state\}\r?\n\s*onStateChange=\{onStateChange\}\r?\n\s*disabled=\{disabled\}\r?\n\s*\/>\r?\n\s*\)\r?\n\s*/g, replace: '' }
    ]
  },
  {
    file: 'components/game-icons.tsx',
    replaces: [
      { search: /export function LITSIcon[\s\S]*?<\/svg>\r?\n\s*\}/g, replace: '' }
    ]
  },
  {
    file: 'components/tutorial-modal.tsx',
    replaces: [
      { search: /lits: \{[\s\S]*?\},\r?\n\s*(?=light-up:)/g, replace: '' }
    ]
  },
  {
    file: 'components/lobby/room-settings.tsx',
    replaces: [
      { search: /\s*\{ id: 'lits', name: 'LITS', icon: Grid2x2, colorClass: '' \},/g, replace: '' }
    ]
  },
  {
    file: 'lib/use-lobby.ts',
    replaces: [
      { search: /import \{ generateLITS \} from '@\/lib\/lits'\r?\n/g, replace: '' },
      { search: /\} else if \(firstGame === 'lits'\) \{\r?\n\s*const state = generateLITS\(difficulty\.toLowerCase\(\)\)\r?\n\s*initialGameState = \{ \.\.\.state, gameType: 'lits' \}\r?\n\s*/g, replace: '' }
    ]
  },
  {
    file: 'lib/i18n/dictionaries.ts',
    replaces: [
      { search: /\s*lits:\s*'.*?',/g, replace: '' },
      { search: /\s*lits:\s*".*?",/g, replace: '' },
      { search: /\s*lits:\s*\{[\s\S]*?\},/g, replace: '' }
    ]
  }
];

replacements.forEach(job => {
  const filepath = path.join(projectDir, job.file);
  if (fs.existsSync(filepath)) {
    let content = fs.readFileSync(filepath, 'utf8');
    job.replaces.forEach(repl => {
      content = content.replace(repl.search, repl.replace);
    });
    fs.writeFileSync(filepath, content, 'utf8');
    console.log('Processed', job.file);
  }
});

const filesToDelete = [
  'lib/lits.ts',
  'components/games/lits-board.tsx',
  'components/solo/lits-board.tsx'
];

filesToDelete.forEach(file => {
  const filepath = path.join(projectDir, file);
  if (fs.existsSync(filepath)) {
    fs.unlinkSync(filepath);
    console.log('Deleted', file);
  }
});
