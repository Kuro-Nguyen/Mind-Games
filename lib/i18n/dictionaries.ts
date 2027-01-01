export type Locale = 'en' | 'vi';

export const dictionaries = {
  en: {
    common: {
      language: 'Language',
      english: 'English',
      vietnamese: 'Tiếng Việt',
      loading: 'Loading...',
    },
    profile: {
      statistics: 'Statistics',
      cognitiveProfile: 'Cognitive Profile',
      gamesPlayed: 'Games Played',
      pvpWinRate: 'PvP Win Rate',
      pvpWins: 'PvP Wins',
      bestTime: 'Best Time',
      recentMatches: 'Recent Matches',
      backToHome: 'Back to Home',
      editProfile: 'Edit Profile',
      avatar: {
        name: 'Display name',
        photo: 'Avatar preview',
        cancel: 'Cancel',
        crop: 'Drag to position your photo and slide to zoom.',
        choose: 'Choose photo',
        public: 'Public avatar · JPG, PNG or WebP · Up to 10 MB',
        link: 'Or paste a direct image link',
        invalidUrl: 'Enter a working HTTPS image link.',
        invalidImage: 'Choose a JPG, PNG or WebP image up to 10 MB and 40 megapixels.',
        tooFast: 'Wait a few seconds before changing your photo again.',
        uploadFailed: 'Could not upload the photo. Try again or use an image link.',
        saveFailed: 'Could not save your profile. Check your connection and try again.',
        syncFailed: 'Your account and public profile are out of sync. Reload and try again.',
      },
      gameStats: 'Game Statistics',
      matchesPlayed: 'Matches Played',
      na: 'N/A',
      noMatches: 'No recent matches.',
      showMore: 'Show more',
      showLess: 'Show less',
      radar: {
        logic: 'Logic',
        memory: 'Memory',
        speed: 'Speed',
        observation: 'Observation',
        spatial: 'Spatial',
        calculation: 'Calculation'
      },
      table: {
        game: 'Game',
        mode: 'Mode',
        result: 'Result',
        opponent: 'Opponent',
        date: 'Date'
      }
    },
    game: {
      play: 'Play',
      difficulty: 'Difficulty',
      undo: 'Undo',
      erase: 'Erase',
      dig: 'Dig',
      flag: 'Flag',
      tube: 'Tube {n}',
      card: 'Card',
      faceDown: 'face down',
      pairs: 'pairs',
      move: 'Use the arrow keys, WASD or swipe to move.',
      newGame: 'New Game',
      reset: 'Reset',
      pause: 'Pause',
      resume: 'Resume',
      newRandomGame: 'New Random Game',
      notes: 'Notes',
    },
    solo: {
      backToCatalog: 'Back to Catalog',
      autoSaving: 'Auto-saving',
      tools: 'Tools',
      conflicts: 'Conflicts · {n}',
      openEnds: 'Open ends · {n}',
      input: 'Input',
      gamePaused: 'Game paused',
      puzzleComplete: 'Puzzle Complete!',
      gameOver: 'Game Over!',
      timeElapsed: 'Time elapsed',
      moveCount: 'Moves',
      viewBoard: 'View board',
      showResult: 'Show result',
      nextRandomGame: 'Next random game',
      newGameWithId: 'New {game}',
      resumingSession: 'Resuming your last session…',
      generatingPuzzle: 'Generating puzzle…',
      resetConfirmTitle: 'Reset your progress?',
      resetConfirmDesc: 'This will clear all your current progress and cannot be undone.',
      resetConfirmYes: 'Yes, reset',
      resetConfirmNo: 'Cancel',
      footerDesc: 'Mind Games — a distraction-free arena for logic.',
    },
    lobby: {
      catalogTitle: 'Game Catalog',
      catalogSubtitle: 'Select a puzzle to start your journey.',
      chooseArena: 'CHOOSE YOUR ARENA',
      trainMind: 'Train your mind. Outthink the rest.',
      heroDesc: 'A focused, distraction-free space for logic puzzles. Pick a mode, choose your challenge, and let the deduction begin.',
      warmUp: 'WARM-UP',
      private: 'PRIVATE',
      soloPractice: 'Solo Practice',
      soloDesc: 'Sharpen skills at your own pace, no pressure.',
      playFriends: 'Play with Friends',
      playFriendsDesc: 'Invite friends and set your own rules.',
      haveInvite: 'Have an invite code?',
      enterCode: "Enter a 6-character room code to join a friend's lobby.",
      roomCode: 'Enter Room Code',
      joinRoom: 'Join',
      createRoom: 'Create Room',
      back: 'Back',
      difficulty: {
        easy: 'Easy',
        medium: 'Medium',
        hard: 'Hard',
        extreme: 'Extreme',
      },
      games: {
        minesweeper: 'Deduce the safe path through the minefield.',
        sudoku: 'Fill the grid, one to nine, no repeats.',
        'water-sort': 'Sort colored water into the tubes until each tube holds only one color.',
        shikaku: 'Carve the grid into perfect rectangles.',
        kakuro: 'Cross-sum logic for the number-minded.',
        queens: 'Place your queens so no one can attack.',
        pipes: 'Connect the system to let the flow run free.',
        binairo: 'Fill the grid following strict neighbor rules.',
        bridges: 'Link the islands into one network.',
        futoshiki: 'Fill the grid under inequality constraints.',
        'light-up': 'Place bulbs to illuminate all white cells without shining on each other.',
        'shift-maze': 'Slide rows and columns to form a continuous path from start to end.',
        'tents-and-trees': 'Place tents next to trees without any tents touching each other.',
        'fog-labyrinth': 'Navigate through a dense, fog-covered maze to find the hidden exit.',
        'glyph-match': 'Flip cards and remember their positions to find matching pairs.',
        'flip': 'Light up every tile with cross-shaped flips.',
        'fold': 'Fold the paper along its seams to print the target pattern.',
        'twiddle': 'Rotate groups of four to put the numbers in order.',
        'grid-shift': 'Slide rows and columns to put the numbers back in order.',
        'untangle': 'Move knots into empty spaces to untangle the wires.',
      },
    },
    room: {
      privateRoom: "PRIVATE ROOM",
      customRoomLobby: "Custom Room Lobby",
      setupDesc: "Set the rules, invite a challenger, and start the match once both minds are ready.",
      roomSetup: "Room Setup",
      configureRules: "Configure the rules of your match",
      playerRoster: "Player Roster",
      rosterDesc: "Two minds enter, one prevails",
      matchFormat: "MATCH FORMAT",
      bestOf: "Best of {n}",
      timeLimit: "TIME LIMIT",
      unlimited: "Unlimited",
      gamesInRotation: "GAMES IN ROTATION",
      difficulty: "Difficulty",
      selected: "{n} selected",
      host: "Host",
      rank: "Rank: {rank}",
      emptySlot: "Empty Slot",
      waitingOpponent: "Waiting for opponent to join...",
      copyInvite: "Copy Invite Link",
      notReady: "Not Ready",
      ready: "Ready",
      readyUp: "Ready Up",
      readyWaitingHost: "Ready (Waiting for Host)",
      readyWaitingGuest: "Ready (Waiting for Guest)",
      startMatch: "Start Match",
      hostWillStart: "Host will start the match when both are ready"
    },
    pvp: {
      you: "You",
      opponent: "Opponent",
      wins: "WINS",
      timeLeft: "TIME LEFT",
      round: "ROUND {n}",
      opponentSolving: "Opponent is solving...",
      blindRace: "BLIND RACE",
      roundOver: "ROUND OVER",
      matchOver: "MATCH OVER",
      victory: "Victory",
      defeat: "Defeat",
      solvedFirst: "You solved it first — well played!",
      opponentFaster: "Your opponent was faster this time.",
      time: "TIME",
      returnHome: "Return to Home",
      readyNextRound: "Ready for Next Round",
      rematch: "Rematch",
      waitingOpponent: "Waiting for opponent..."
    },
    skills: {
      logic: 'Logic',
      math: 'Math',
      spatial: 'Spatial',
      observation: 'Observation',
      speed: 'Speed',
      memory: 'Memory',
    },
    tips: {
      tentsAndTrees: "Each tree needs one tent beside it. Tents cannot touch, even diagonally. The numbers show how many tents belong in each row and column.",
      fogLabyrinth: "Collect keys to unlock doors. Matching portals connect distant parts of the maze.",
      glyphMatch: "Find pairs with the same shapes and colors. The symbols can appear in a different order.",
      'flip': "Corners affect three lights. The centre of the board affects five. Diagonals stay unchanged.",
      'fold': "The top arrows fold columns to the right. The left arrows fold rows down. Only the overlapping part leaves a coloured print.",
      'twiddle': "Choose left or right, then tap a purple pivot. Its four surrounding tiles turn together by 90°.",
      'grid-shift': "Swipe across a row or along a column, or use an edge arrow. Each move shifts the entire line by one tile.",
      'untangle': "Drag a knot into an empty + space. You can also tap the knot and then the space. Occupied spaces are off limits.",
      minesweeper: "Select Dig to reveal a cell or Flag to mark a mine. You can also right-click to flag.",
      shikaku: "Tip: Drag from a number to create a rectangle that contains exactly that many cells. Every cell must belong to exactly one rectangle, and every rectangle must contain exactly one number.",
      waterSort: "Tip: Pour liquid from one tube to another. A tube can only receive liquid if it's empty, or if its top color matches the one you are pouring and it has enough space.",
      kakuro: "Tip: Fill the white cells with digits 1-9 so that the sum in each contiguous run matches the given clue. No digit can repeat within a single sum.",
      queens: "Tip: Place exactly {n} queens so that no two queens touch each other, even diagonally.",
      pipes: "Tip: Rotate the pipes to connect them all into a single closed network. There should be no open ends anywhere.",
      binairo: "Tip: Fill the grid with both shapes. No more than two identical shapes can be adjacent. '=' means same shape, 'x' means different.",
      bridges: "Tip: Click an island to select it, then click a neighboring island to add a bridge. Click the same pair again to cycle: 1 bridge → 2 bridges → remove.",
      futoshiki: "Tip: Fill each row and column with unique digits. Respect the inequality signs (▲ ▼ < >) between adjacent cells.",
      lightUp: "Tip: Click white cells to place or remove bulbs. Every white cell must be illuminated. Numbered black walls tell you how many bulbs touch them. No two bulbs can see each other.",
      shiftMaze: "Tip: Slide rows and columns to connect the path. The Start (Blue) and End (Red) points are locked in place. When a pipe gets pushed off the edge, it wraps around to the other side.",
    },
    tutorial: {
      howToPlay: "How to play: {game}",
      proTip: "💡 Pro tip",
      gotIt: "Got it, let's play!",
      buttons: {
        previous: "Previous",
        next: "Next",
        start: "Got it, let's start!"
      },
      games: {
        sudoku: {
          page1: 'Fill the 9×9 grid so every row, column, and 3×3 box contains the digits 1–9 exactly once.',
          page2: 'Click on an empty cell and use the Keyboard to input digits.',
          page3: 'When unsure, toggle Notes mode (Note button or N key). You can pencil in multiple small digits into a single cell to gradually eliminate options.',
          page4: '💡 Pro tip: Always start searching from rows, columns, or 3x3 boxes that already have the most digits filled. The fewer empty cells, the easier it is to deduce the missing numbers.'
        },
        minesweeper: {
          page1: 'Left-click a cell to reveal it. The number shown tells you how many mines are hidden in its 8 surrounding neighbors.',
          page2: 'If you suspect a cell has a mine, right-click (or long-press on mobile) to place a flag. Reveal all safe cells to win!',
          page3: 'The first click is always safe. Empty cells (no number) mean there are no mines around. When clicked, they automatically cascade to save you time.',
          page4: '💡 Pro tip: If a numbered cell already has enough flags around it, you can click that cell to automatically reveal all remaining surrounding cells safely (Chording).'
        },
        shikaku: {
          page1: 'Divide the grid into non-overlapping rectangles. Simply click and drag from a numbered cell to draw a shape.',
          page2: 'Each rectangle must contain EXACTLY ONE number. This number represents the total area (in cells) of the rectangle. For example, a 6 makes a 6-cell block.',
          page3: 'Rectangles cannot overlap each other. You must cover the entire grid leaving no empty cells behind.',
          page4: '💡 Pro tip: A clue of 1 is a freebie—it occupies only itself! Also, look for prime numbers (3, 5, 7) early on, as they can only be drawn in straight lines.'
        },
        waterSort: {
          page1: 'The goal is to pour liquids back and forth between the tubes so that each tube eventually contains only one color. Click a tube to select, then click the destination tube to pour.',
          page2: 'Color rule: You can only pour water into another tube if it is completely empty, or if the top color of the destination tube exactly matches the color you are pouring.',
          page3: 'Capacity limit: Each tube holds a maximum of 4 layers of water. The destination tube must have enough empty space before you can pour more water into it.',
          page4: '💡 Pro tip: There is no time or move limit! Prioritize pouring to completely empty a tube early on. This empty tube acts as an incredibly helpful buffer station to untangle the mess.'
        },
        kakuro: {
          page1: "Fill the white cells with digits 1–9 so that their sum equals the clue. A diagonal clue cell shows the sum for the column (top right) and row (bottom left).",
          page2: "Core rule: A digit CANNOT repeat within a single continuous run. For example, to make a sum of 4 in two cells, you cannot use 2+2; you must use 1+3.",
          page3: "Use the numpad or your keyboard to input digits. You can also use 'N' to toggle Notes mode. Black cells act as walls and remain empty.",
          page4: "💡 Pro tip: Look for 'Magic Blocks' (unique combinations). A sum of 3 in 2 cells is always 1+2. A sum of 17 in 2 cells is always 8+9. Start here to break the puzzle open."
        },
        queens: {
          page1: 'Your goal is to place exactly ONE Queen in each colored region on the board. The total number of Queens always equals the number of distinct regions.',
          page2: 'Core rule: No two Queens can share the same row, column, or diagonal. They cannot even touch each other diagonally at the corners.',
          page3: 'Controls: Click a cell once to mark it with an X (useful for marking unsafe cells). Click a second time to place a Queen. Click a third time to clear it.',
          page4: '💡 Pro tip: Use X marks to eliminate possibilities. If a row, column, or colored region has ONLY ONE valid cell left without an X, you must place a Queen there!'
        },
        pipes: {
          page1: 'Rotate the pipe tiles so every pipe connects to form a single closed network. Click a tile to rotate it 90° clockwise.',
          page2: 'Rule 1: No open ends. There must be no unconnected pipe ends anywhere on the board. Every connection must be matched.',
          page3: 'Rule 2: No isolated sections. All tiles must be part of the same network. Small separated, closed loops are not allowed.',
          page4: '💡 Pro tip: Fix the corner and edge tiles first! They have fewer valid orientations due to the boundaries, making them easy to solve and a great starting point.'
        },
        binairo: {
          page1: 'Fill the grid with circles (○) and squares (■). Click a cell to toggle its symbol. Gray pre-filled cells cannot be changed.',
          page2: 'Rule 1 (No triplets): No three consecutive cells in the same row or column may contain the same symbol.',
          page3: 'Rule 2 (Balance & Unique): Each row and column must contain an EXACTLY EQUAL number of circles and squares. Also, no two rows or columns can be identical.',
          page4: '💡 Pro tip: The Sandwich Rule! When two identical symbols are adjacent, the cells on both ends must be the opposite symbol. If two identical symbols are separated by one empty cell, the middle cell must be the opposite.'
        },
        bridges: {
          page1: 'Connect all islands with bridges. Click an island to select it, then click a neighboring island (horizontally or vertically) to build a bridge.',
          page2: 'The number on an island shows exactly how many bridges must connect to it. Click the same pair again to build a double bridge, or a third time to remove it. (Max 2 bridges per pair).',
          page3: 'Important rules: Bridges CANNOT cross each other. Additionally, the finished puzzle must be fully connected—you must be able to reach every island from any other (no isolated groups).',
          page4: '💡 Pro tip: Look for forced moves! An island with value 1 that has only one valid neighbor must connect to it. A 4-island in a corner (only 2 neighbors) must have two double bridges!'
        },
        futoshiki: {
          page1: "Fill the empty cells with digits from 1 to N (e.g., 1-5 for a 5x5 grid). Just like Sudoku, each row and column must contain every digit exactly once.",
          page2: "Core rule: Pay attention to the greater-than (>) and less-than (<) signs between cells. The numbers you enter MUST strictly obey these inequality signs.",
          page3: "Use your keyboard or the number pad to input digits. Gray cells are fixed clues and cannot be changed. The system will highlight errors in red.",
          page4: "💡 Pro tip: Look for 'Extremes'! In a 5x5 grid, a cell with a '<' pointing away from it cannot be the maximum number (5). Chained inequalities like '1 < cell < 3' instantly force the middle cell to be 2."
        },
        'light-up': {
          page1: "Your goal is to illuminate all white cells. Place a light bulb in a white cell, and its light will shine in all four orthogonal directions until blocked by a black wall or the grid edge.",
          page2: "Illumination rule: Two bulbs CANNOT shine on each other. This means no two bulbs can share the same row or column unless there is a black wall separating them.",
          page3: "Numbered walls: A number on a black wall (0 to 4) indicates EXACTLY how many bulbs must be placed directly adjacent to it (up, down, left, right - no diagonals).",
          page4: "💡 Pro tip: A '0' wall is a freebie since no bulbs can touch it; use right-click to mark adjacent cells with an X! A '4' wall is also an instant solve because you must surround it completely."
        },
        'shift-maze': {
          page1: 'Slide entire rows (left/right) or columns (up/down) to connect the pipes. Use the arrow buttons along the edges of the grid to shift them.',
          page2: 'Toroidal wrap-around: The grid has no dead ends! When a pipe is pushed off one edge, it instantly reappears on the opposite side.',
          page3: 'Your ultimate goal is to form a continuous, unbroken path from the Start point (usually blue) to the End point (red) to win.',
          page4: '💡 Pro tip: The Start and End points are LOCKED in place and will not move when you shift rows or columns. Use them as anchors to build your path backwards!'
        },
        'tents-and-trees': {
          page1: "Your task is to place a tent next to each tree (horizontally or vertically, but not diagonally). Every tree must have exactly ONE tent attached to it.",
          page2: "Core rule: No two tents can ever touch each other, not even diagonally at the corners.",
          page3: "The numbers outside the grid show exactly how many tents are in that specific row or column. Click an empty cell to cycle between Grass (X marker) and a Tent.",
          page4: "💡 Pro tip: See a row or column with a '0' clue? Fill it entirely with grass (X)! Also, since tents must be attached to trees, you can safely place grass in any cell that is not adjacent to a tree."
        },
        'fog-labyrinth': {
          page1: "You are lost in a labyrinth covered by dense fog. Use the arrow keys or swipe on your screen to navigate your character.",
          page2: "Line of sight: The fog hides the entire map. As you move, the fog lifts around your character, revealing clear paths and blocking walls.",
          page3: "Your objective is to explore the darkness and find your way to the Exit Door to win the game.",
          page4: "⚠️ Important Note: It gets trickier! In Hard mode, you must search the fog for a hidden Key to unlock the door. In Extreme mode, your only way out is to locate teleport portals!"
        },
        'flip': {
          page1: "Tap a tile to toggle it and each tile sharing an edge. Turn every light on.",
          page2: "Corners affect three lights. The centre of the board affects five. Diagonals stay unchanged.",
          page3: "Pressing a tile twice cancels its effect. Try working from the top row down.",
        },
        'fold': {
          page1: "Match the target pattern. Tap the target to enlarge it, then use a numbered seam to fold and reopen the sheet.",
          page2: "The top arrows fold columns to the right. The left arrows fold rows down. Only the overlapping part leaves a coloured print.",
          page3: "The middle seam mirrors an entire half. The last seam copies just the next-to-last strip onto the last. Undo to restore lost colours.",
        },
        'twiddle': {
          page1: "Put the numbers in ascending order, left to right and top to bottom. Green tiles are in place.",
          page2: "Choose left or right, then tap a purple pivot. Its four surrounding tiles turn together by 90°.",
          page3: "The same pivot turned the other way reverses a move. On a computer, right-click to turn in the opposite direction.",
        },
        'grid-shift': {
          page1: "Sort all numbers from smallest to largest, left to right and top to bottom. Green tiles are already in place.",
          page2: "Swipe across a row or along a column, or use an edge arrow. Each move shifts the entire line by one tile.",
          page3: "A tile that leaves one end returns at the other. Try bringing each number into the correct row before fixing its column.",
        },
        'untangle': {
          page1: "Untangle the network. Wires turn red where they cross or pass through another knot.",
          page2: "Drag a knot into an empty + space. You can also tap the knot and then the space. Occupied spaces are off limits.",
          page3: "A move can temporarily add crossings. Use the empty space to swap the positions of two knots.",
        },
        'glyph-match': {
          page1: "Don't let your eyes deceive you! Two cards are a match if they have the EXACT SAME symbols and quantities, even if the positions of those symbols are scrambled. Focus on what is on the card!",
          page2: "Flip and Observe. Tap any two cards to flip them over. Look closely at the symbols that appear.",
          page3: "Match or Remember. If the two cards match, they stay face up. Otherwise, they will flip back down after a short delay. Try to memorize their positions!",
          page4: "Memory Map: Don't flip randomly! Scan systematically area by area and link symbols to specific 'spatial coordinates' in your mind for much better retention."
        }
      }
    },
    tags: {
      snowman: { name: 'Snowman', desc: 'Complete level 7 of Sleigh Run.' },
      rudolph: { name: 'Rudolph', desc: 'Complete level 15 of Sleigh Run.' },
      jackFrost: { name: 'Jack Frost', desc: 'Complete Endless floor 10 of Sleigh Run.' },
      gingerbread: { name: 'Gingerbread', desc: 'Complete level 5 of Rooftop Delivery.' },
      toymakerElf: { name: 'Toymaker Elf', desc: 'Complete level 10 of Rooftop Delivery.' },
      santaClaus: { name: 'Santa Claus', desc: 'Complete Endless floor 10 of Rooftop Delivery.' },
      christmasSpirit: { name: 'Christmas Spirit', desc: 'Complete all 25 basic levels of Christmas Eve.' },
      firstContact: { name: 'First Contact', desc: 'Win 5 matches against Nemo.' },
      machineBreaker: { name: 'Machine Breaker', desc: 'Win 5 matches against Micky.' },
      cyberHunter: { name: 'Cyber Hunter', desc: 'Win 5 matches against Rachael.' },
      singularity: { name: 'Singularity', desc: 'Win 5 matches against AlphaMind.' },
      inventory: 'Tag Inventory',
      wearing: 'Equipped', owned: 'Unlocked', all: 'All', filter: 'Filter tags',
      search: 'Search tags', clear: 'Clear search', sort: 'Sort tags',
      order: { rarity: 'Rarity', az: 'Name A–Z', za: 'Name Z–A', progress: 'Progress' },
      rarity: { mythic: 'Mythic', epic: 'Epic', elite: 'Elite', common: 'Common', event: 'Event' },
      full: 'Unequip a tag first. You can equip up to 3.',
      saved: 'Tags saved', saveError: 'Could not save your tags. Try again.',
      reset: 'Clear filters', cancel: 'Cancel', noResults: 'No matching tags',
      moreTags: 'Show {n} more', lessTags: 'Show less',
      unequip: 'Unequip',
      equip: 'Equip',
      unlocked: 'New tag unlocked!',
      nextTier: 'Next rank',
      locked: 'Locked',
      equipped: 'Equipped (Max 3)',
      collection: 'Collection',
      emptySlot: '[ Empty Slot ]',
      saveChanges: 'Save Changes',
      worker_bee: {
        name: 'Worker Bee',
        desc: 'Earned for completing Level 10 of Bee Challenges.'
      },
      nectar: {
        name: 'Sweet Nectar',
        desc: 'Earned for completing Level 20 of Bee Challenges.'
      },
      monarch: {
        name: 'Hive Monarch',
        desc: 'Earned for completing Level 30 of Bee Challenges.'
      },
      initiate: {
        name: 'Initiate',
        description: 'Completed your first puzzle.'
      },
      devoted: {
        name: 'Devoted',
        description: 'Played 50 matches.'
      },
      challenger: {
        name: 'Challenger',
        description: 'Won 10 PvP matches.'
      },
      gladiator: {
        name: 'Gladiator',
        description: 'Win 50 PvP matches in total.'
      },
      sudokuMind: {
        name: 'Sudoku Mind',
        description: 'Win 10 Sudoku games.'
      },
      mooncakeArtisan: {
        name: 'Mooncake Artisan',
        description: 'Completed the Mid-Autumn Event.'
      },
      tactician: {
        name: 'Tactician',
        desc: 'Reach 0 Logic XP.'
      },
      speed_demon: {
        name: 'Speed Demon',
        desc: 'Reach 0 Speed XP.'
      },
      visionary: {
        name: 'Visionary',
        desc: 'Reach 0 Observation XP.'
      },
      navigator: {
        name: 'Navigator',
        desc: 'Reach 0 Spatial XP.'
      },
      algorithm: {
        name: 'Algorithm',
        desc: 'Reach 0 Math XP.'
      },
      databank: {
        name: 'Databank',
        desc: 'Reach 0 Memory XP.'
      },
      deminer: {
        name: 'Deminer',
        desc: 'Win 15 Minesweeper games.'
      },
      light_up_illuminator: {
        name: 'Illuminator',
        desc: 'Win 20 Light-up games.'
      },
      chemistry: {
        name: 'Chemistry',
        desc: 'Win 20 Water-sort games.'
      },
      architect: {
        name: 'Architect',
        desc: 'Win 20 Bridge or Shikaku games.'
      },
      unstoppable: {
        name: 'Unstoppable',
        desc: 'Achieve a 10-game PvP win streak.'
      },
      scout_troop: { name: 'Scout Troop', desc: 'Win 20 Tents & Trees games.' },
      nobility: { name: 'Nobility', desc: 'Win 20 Queens games.' },
      mathematician: { name: 'Mathematician', desc: 'Win 20 Kakuro games.' },
      equilibrium: { name: 'Equilibrium', desc: 'Win 20 Futoshiki games.' },
      pathfinder: { name: 'Pathfinder', desc: 'Win 20 Shift Maze games.' },
      cryptographer: { name: 'Cryptographer', desc: 'Win 20 Glyph Match games.' },
      sunburst: { name: 'Sunburst', desc: 'Win 20 Flip games.' },
      paper_crane: { name: 'Origami', desc: 'Win 20 Fold games.' },
      clockwork: { name: 'Clockwork', desc: 'Win 20 Twiddle games.' },
      switchmaster: { name: 'Switchmaster', desc: 'Win 20 Grid Shift games.' },
      weaver: { name: 'Weaver', desc: 'Win 20 Untangle games.' },
      hacker: { name: 'Hacker', desc: 'Win 20 Binairo games.' },
      plumber: { name: 'Plumber', desc: 'Win 20 Pipes games.' },
      survivor: { name: 'Survivor', desc: 'Win 20 Fog Labyrinth games.' },
      first_solve: { name: 'First Solve', desc: 'Win your first Solo or PvP game.' },
      curious_mind: { name: 'Curious Mind', desc: 'Win at least once in 5 different games.' },
      explorer: { name: 'Explorer', desc: 'Win at least once in 10 different games.' },
      all_rounder: { name: 'All-Rounder', desc: 'Win at least once in 15 different games.' },
      quick_thinker: { name: 'Quick Thinker', desc: 'Win 10 games in 60 seconds or less each.' },
      lightning_reflex: { name: 'Lightning Reflex', desc: 'Win 50 games in 60 seconds or less each.' },
      arena_rookie: { name: 'Arena Rookie', desc: 'Finish 5 PvP matches with a win or loss.' },
      duelist: { name: 'Duelist', desc: 'Win 20 PvP matches in total.' },
      comeback: { name: 'Comeback', desc: 'Win a PvP match after at least 5 consecutive PvP losses.' },
      mine_magnet: { name: 'Mine Magnet', desc: 'Lose 20 Minesweeper games in a row in Solo or PvP.' },
      upper_hand: { name: 'Upper Hand', desc: 'Play at least 51 PvP matches with a win rate above 50%.' },
      dominator: { name: 'Dominator', desc: 'Play at least 51 PvP matches with a win rate above 70%.' },
      comebackReady: 'Win your next PvP match!',
      grand_tour: { name: 'Grand Tour', desc: 'Win at least once in each of the 20 main games.' },
      polymath: { name: 'Polymath', desc: 'Win 10 games in total across Solo and PvP.' },
      veteran: { name: 'Veteran', desc: 'Achieve 100 total wins.' },
      flawless: { name: 'Flawless', desc: 'Win 10 in a row without mistakes, undo or reset. Only Sudoku, Minesweeper, Queens, Kakuro, Binairo, Futoshiki and Light Up track mistakes. Missing records break the streak.' },
      pioneer: 'Pioneer',
      pioneerDesc: 'Awarded to the legendary first explorers.',
      tsunami: 'Tsunami',
      tsunamiDesc: 'Clear Depth 5 of Ocean Explorer.',
      leviatan: 'Leviathan',
      leviatanDesc: 'Clear Depth 10 of Ocean Explorer.',
      kraken: 'Kraken',
      krakenDesc: 'Conquer depth 15 in Endless mode',
      abyss_king: 'Abyss King',
      abyss_kingDesc: 'Conquer depth 30 in Endless mode',
      zombie: { name: 'Zombie', desc: 'Earned by surviving the zombie outbreak in puzzles.' },
      witch: { name: 'Witch', desc: 'Earned by mastering magical logic challenges.' },
      werewolf: { name: 'Werewolf', desc: 'Earned by completing the Tents & Trees Spooky challenges.' },
      trick_or_treat: { name: 'Trick or Treat', desc: 'Earned by unlocking the secrets of Glyph Match.' },
      dracula: { name: 'Dracula', desc: 'Earned by conquering the Queens vampire challenge.' },
      mummy: { name: 'Mummy', desc: 'Earned by unraveling the mysteries of Bridges.' },
      frankenstein: { name: 'Frankenstein', desc: 'Earned by experimenting with Light Up logic.' },
      jack_o_lantern: { name: "Jack-O'-Lantern", desc: 'The ultimate mythic reward for completing all Spooky event trials.' }
    },
    event: {
      midAutumn: {
        title: '🌙 Mid-Autumn Festival 🥮',
        description: 'Beat 5 challenges pushing Mooncakes onto jade plates to earn the exclusive "Mooncake Artisan" tag!',
        playNow: 'Play Now',
        bannerTitle: '🏮 Event: Mid-Autumn Festival',
        bannerDesc: 'Join now to claim a limited title tag!',
        level: 'Level',
        restartLevel: 'Restart Level',
        nextLevel: 'Next Level',
        completed: 'Completed!',
        completedDesc: 'The Jade Rabbit has cleared the mooncakes!',
        newAchievement: 'New Achievement:',
        returnProfile: 'Return to Profile'
      }
    },
    events: {
      ui: {
        events: 'Events', levels: 'levels', map: 'Map', mapTitle: 'Level map', rewards: 'Rewards',
        signIn: 'Sign in to play', start: 'Start', continue: 'Continue', again: 'Play again',
        depth: 'Depth', level: 'Level', complete: 'Complete', locked: 'Locked', play: 'Play',
        cleared: 'Level complete!', earned: 'Tag earned', how: 'How to play', close: 'Close',
        loadError: 'Could not load progress.', retry: 'Try again', seeMap: 'View map',
        oceanHint: 'Draw a path from each fish to a port. Fill every cell.',
        beeHint: 'Trace a path from green to red. Follow the numbered clues.',
        ports: 'Ports', filled: 'Cells', clues: 'Clues',
        endless: 'Endless', endlessNote: 'Complete depth 10 to unlock', reroll: 'Reload board',
        invalid: 'Level unavailable', ready: 'Got it',
        oceanWin: 'All fish have reached their ports.', beeWin: 'Your path matches every clue.',
      },
      bee: {
        map: {
          backToHome: 'Back to Home',
          progress: 'Progress',
          hiveConquered: 'Hive Conquered!',
          mastered: 'You have mastered all 30 levels.',
          loginRequired: 'Log in to save your progress and earn tags!'
        },
        event: {
          'level 10': 'Worker Bee',
          'level 20': 'Sweet Nectar',
          'level 30': 'Hive Monarch',
          level: 'Level',
          howToPlay: 'How to Play',
          clearPath: 'Clear Path',
          start: 'Start',
          end: 'End',
          tagUnlocked: 'Tag Unlocked',
          replay: 'Replay',
          nextLevel: 'Next Level',
          errorHint: 'Not quite — check the clue numbers!'
        },
        tutorial: {
          rule1: 'Start at the cell with the green dot and end at the red dot.',
          rule2: 'Swipe across adjacent triangle cells to draw a continuous path.',
          rule3: 'Numbered cells are obstacles. The number indicates exactly how many of its neighboring cells are part of the path.',
          rule4: 'The path cannot intersect itself and cannot enter numbered cells.'
        },
        banner: {
          title: 'Bee Challenges',
          description: 'Find your way through the hive using the numbers on the honeycomb.',
          button: 'Buzz In'
        }
      },
      ocean: {
        title: 'Ocean Explorer',
        subtitle: 'Guide the fish through the reef. Match each path to a numbered port.',
        tutorial: {
          step1: { title: "Ocean currents", desc: "Drag from each fish to a numbered port. Move one cell at a time, horizontally or vertically." },
          step2: { title: "Path length", desc: "Count every cell on the path, including the fish and the port." },
          step3: { title: "Fill the board", desc: "Paths cannot cross. Cover every cell to unlock the next depth." },
          button: "Dive In!"
        },
        endless: {
          hint15: "Reach depth 15 to discover the ocean's secret...",
          hint30: "Reach depth 30 to awaken the Abyss King...",
          unlocked: "TAG UNLOCKED!",
          depth: "Endless Depth"
        }
      }
    }
  },
  vi: {
    common: {
      language: 'Ngôn ngữ',
      english: 'English',
      vietnamese: 'Tiếng Việt',
      loading: 'Đang tải...',
    },
    profile: {
      statistics: 'Thống kê',
      cognitiveProfile: 'Hồ sơ nhận thức',
      gamesPlayed: 'Số trận đã chơi',
      pvpWinRate: 'Tỉ lệ thắng PvP',
      pvpWins: 'Số trận thắng PvP',
      bestTime: 'Thời gian tốt nhất',
      recentMatches: 'Các trận gần đây',
      backToHome: 'Trở về Trang chủ',
      editProfile: 'Sửa Hồ sơ',
      avatar: {
        name: 'Tên hiển thị',
        photo: 'Ảnh đại diện xem trước',
        cancel: 'Hủy',
        crop: 'Kéo ảnh để căn chỉnh, trượt để phóng to.',
        choose: 'Chọn ảnh',
        public: 'Ảnh công khai · JPG, PNG hoặc WebP · Tối đa 10 MB',
        link: 'Hoặc dán liên kết ảnh trực tiếp',
        invalidUrl: 'Hãy nhập liên kết HTTPS mở được ảnh.',
        invalidImage: 'Hãy chọn ảnh JPG, PNG hoặc WebP tối đa 10 MB và 40 megapixel.',
        tooFast: 'Hãy chờ vài giây trước khi đổi ảnh tiếp.',
        uploadFailed: 'Tải ảnh lên chưa thành công. Hãy thử lại hoặc dùng liên kết ảnh.',
        saveFailed: 'Chưa lưu được hồ sơ. Hãy kiểm tra kết nối rồi thử lại.',
        syncFailed: 'Tài khoản và hồ sơ công khai chưa đồng bộ. Hãy tải lại trang và thử lại.',
      },
      gameStats: 'Thống kê trò chơi',
      matchesPlayed: 'Số trận đã chơi',
      na: 'N/A',
      noMatches: 'Chưa có trận nào gần đây.',
      showMore: 'Xem thêm',
      showLess: 'Thu gọn',
      radar: {
        logic: 'Logic',
        memory: 'Trí nhớ',
        speed: 'Tốc độ',
        observation: 'Quan sát',
        spatial: 'Không gian',
        calculation: 'Tính toán'
      },
      table: {
        game: 'Trò chơi',
        mode: 'Chế độ',
        result: 'Kết quả',
        opponent: 'Đối thủ',
        date: 'Ngày'
      }
    },
    game: {
      play: 'Chơi',
      difficulty: 'Độ khó',
      undo: 'Hoàn tác',
      erase: 'Xóa',
      dig: 'Mở ô',
      flag: 'Cắm cờ',
      tube: 'Ống {n}',
      card: 'Thẻ',
      faceDown: 'đang úp',
      pairs: 'cặp',
      move: 'Dùng phím mũi tên, WASD hoặc vuốt để di chuyển.',
      newGame: 'Ván mới',
      reset: 'Chơi lại',
      pause: 'Tạm dừng',
      resume: 'Tiếp tục',
      newRandomGame: 'Trò chơi ngẫu nhiên',
      notes: 'Ghi chú',
    },
    solo: {
      backToCatalog: 'Về sảnh chính',
      autoSaving: 'Đang tự động lưu',
      tools: 'Công cụ',
      conflicts: '{n} ô xung đột',
      openEnds: '{n} đầu ống hở',
      input: 'Bàn phím',
      gamePaused: 'Trò chơi tạm dừng',
      puzzleComplete: 'Hoàn thành xuất sắc!',
      gameOver: 'Trò chơi kết thúc!',
      timeElapsed: 'Thời gian',
      moveCount: 'Số bước',
      viewBoard: 'Xem lại bàn',
      showResult: 'Xem kết quả',
      nextRandomGame: 'Ván ngẫu nhiên mới',
      newGameWithId: 'Ván {game} mới',
      resumingSession: 'Đang khôi phục ván trước…',
      generatingPuzzle: 'Đang tạo câu đố…',
      resetConfirmTitle: 'Xóa tiến trình của bạn?',
      resetConfirmDesc: 'Thao tác này sẽ xóa toàn bộ tiến trình hiện tại của bạn và không thể hoàn tác.',
      resetConfirmYes: 'Có, xóa',
      resetConfirmNo: 'Hủy',
      footerDesc: 'Mind Games — Đấu trường logic tập trung, không xao nhãng.',
    },
    lobby: {
      catalogTitle: 'Danh sách Trò chơi',
      catalogSubtitle: 'Chọn một câu đố để bắt đầu hành trình của bạn.',
      chooseArena: 'CHỌN CHẾ ĐỘ CHƠI',
      trainMind: 'Rèn luyện trí não. Bứt phá tư duy.',
      heroDesc: 'Không gian giải đố logic tập trung, không xao nhãng. Chọn chế độ, chọn thử thách và bắt đầu suy luận.',
      warmUp: 'KHỞI ĐỘNG',
      private: 'RIÊNG TƯ',
      soloPractice: 'Luyện tập 1 mình',
      soloDesc: 'Rèn luyện kỹ năng theo nhịp độ riêng, không áp lực.',
      playFriends: 'Chơi cùng bạn bè',
      playFriendsDesc: 'Mời bạn bè và tự đặt luật chơi riêng.',
      haveInvite: 'Bạn có mã mời?',
      enterCode: 'Nhập mã phòng 6 ký tự để vào sảnh của bạn bè.',
      roomCode: 'Nhập mã phòng',
      joinRoom: 'Vào phòng',
      createRoom: 'Tạo phòng mới',
      back: 'Quay lại',
      difficulty: {
        easy: 'Dễ',
        medium: 'Trung bình',
        hard: 'Khó',
        extreme: 'Siêu khó',
      },
      games: {
        minesweeper: 'Suy luận để tìm đường đi an toàn qua bãi mìn.',
        sudoku: 'Lấp đầy lưới từ 1 đến 9, không lặp lại.',
        'water-sort': 'Rót và phân loại đến khi mỗi ống chỉ chứa một màu.',
        shikaku: 'Chia lưới thành các hình chữ nhật hoàn hảo.',
        kakuro: 'Câu đố tổng chéo dành cho hệ đam mê những con số.',
        queens: 'Đặt các quân Hậu sao cho chúng không thể tấn công nhau.',
        pipes: 'Kết nối hệ thống để đường ống được thông suốt.',
        binairo: 'Điền lưới theo các quy tắc lân cận nghiêm ngặt.',
        bridges: 'Nối các hòn đảo lại thành một mạng lưới.',
        futoshiki: 'Điền lưới dựa trên các điều kiện lớn/nhỏ hơn.',
        'light-up': 'Thắp sáng mọi ô mà không để hai bóng đèn chiếu vào nhau.',
        'shift-maze': 'Trượt các hàng và cột để nối đường ống thành một đường đi liên tục.',
        'tents-and-trees': 'Đặt lều cạnh cây sao cho không có hai lều nào chạm nhau.',
        'fog-labyrinth': 'Khám phá mê cung bị sương mù che phủ để tìm kiếm lối ra ẩn giấu.',
        'glyph-match': 'Lật thẻ và ghi nhớ vị trí để tìm các cặp biểu tượng giống nhau.',
        'flip': 'Đảo các ô hình dấu cộng để bật sáng mọi đèn.',
        'fold': 'Gấp giấy theo đường kẻ để in màu giống mẫu.',
        'twiddle': 'Xoay từng cụm bốn ô để xếp số đúng thứ tự.',
        'grid-shift': 'Trượt hàng và cột để xếp số theo thứ tự tăng dần.',
        'untangle': 'Di chuyển nút vào ô trống để gỡ các dây giao nhau.',
      },
    },
    room: {
      privateRoom: "PHÒNG RIÊNG",
      customRoomLobby: "Sảnh Chờ Trận Đấu",
      setupDesc: "Thiết lập luật chơi, mời đối thủ và bắt đầu khi cả hai đã sẵn sàng.",
      roomSetup: "Thiết Lập Phòng",
      configureRules: "Tùy chỉnh quy tắc cho trận đấu của bạn",
      playerRoster: "Danh sách người chơi",
      rosterDesc: "Hai bộ não đối đầu, chỉ một người chiến thắng",
      matchFormat: "THỂ THỨC THI ĐẤU",
      bestOf: "BO{n}",
      timeLimit: "THỜI GIAN GIỚI HẠN",
      unlimited: "Không giới hạn",
      gamesInRotation: "TRÒ CHƠI XOAY TUA",
      difficulty: "Độ khó",
      selected: "Đã chọn {n}",
      host: "Chủ phòng",
      rank: "Bậc: {rank}",
      emptySlot: "Ô Trống",
      waitingOpponent: "Đang chờ đối thủ vào phòng...",
      copyInvite: "Sao chép liên kết mời",
      notReady: "Chưa sẵn sàng",
      ready: "Đã sẵn sàng",
      readyUp: "Chuẩn bị",
      readyWaitingHost: "Sẵn sàng (Đang chờ Chủ phòng)",
      readyWaitingGuest: "Sẵn sàng (Đang chờ Đối thủ)",
      startMatch: "Bắt Đầu Trận Đấu",
      hostWillStart: "Chủ phòng sẽ bắt đầu khi cả hai đã sẵn sàng"
    },
    pvp: {
      you: "Bạn",
      opponent: "Đối thủ",
      wins: "THẮNG",
      timeLeft: "THỜI GIAN CÒN LẠI",
      round: "VÒNG {n}",
      opponentSolving: "Đối thủ đang giải...",
      blindRace: "ĐUA TỐC ĐỘ",
      roundOver: "KẾT THÚC VÒNG ĐẤU",
      matchOver: "KẾT THÚC TRẬN ĐẤU",
      victory: "Chiến thắng",
      defeat: "Thất bại",
      solvedFirst: "Bạn đã giải xong trước — Quá đỉnh!",
      opponentFaster: "Đối thủ đã nhanh tay hơn ở ván này.",
      time: "THỜI GIAN",
      returnHome: "Về Sảnh Chính",
      readyNextRound: "Sẵn sàng cho Vòng kế",
      rematch: "Đấu lại",
      waitingOpponent: "Đang chờ đối thủ..."
    },
    skills: {
      logic: 'Logic',
      math: 'Toán học',
      spatial: 'Không gian',
      observation: 'Quan sát',
      speed: 'Tốc độ',
      memory: 'Trí nhớ',
    },
    tips: {
      tentsAndTrees: "Mỗi cây cần một lều ở ô kề cạnh. Các lều không được chạm nhau, kể cả theo đường chéo. Số ở đầu hàng và cột cho biết số lều cần đặt.",
      fogLabyrinth: "Nhặt chìa khóa để mở cửa. Hai cổng cùng màu sẽ đưa bạn qua lại giữa hai vị trí trong mê cung.",
      glyphMatch: "Tìm cặp thẻ có cùng hình và màu. Thứ tự các biểu tượng trên hai thẻ có thể khác nhau.",
      'flip': "Ô góc tác động tới 3 đèn, ô ở giữa tác động tới 5 đèn. Các ô chéo giữ nguyên.",
      'fold': "Các nút phía trên gấp cột sang phải. Các nút bên trái gấp hàng xuống dưới. Chỉ phần chồng lên giấy mới in màu.",
      'twiddle': "Chọn trái hoặc phải rồi chạm nút tím. Bốn ô xung quanh nút sẽ cùng xoay 90°.",
      'grid-shift': "Vuốt ngang một hàng, vuốt dọc một cột hoặc bấm mũi tên ở cạnh. Mỗi lần trượt dịch cả dãy đi một ô.",
      'untangle': "Kéo nút vào ô trống có dấu +. Bạn cũng có thể chạm nút rồi chạm ô trống. Không thể đặt chồng hai nút.",
      minesweeper: "Chọn Mở ô để dò mìn hoặc Cắm cờ để đánh dấu. Bạn cũng có thể nhấp chuột phải để cắm cờ.",
      shikaku: "Mẹo: Kéo từ một số để tạo hình chữ nhật chứa đúng số ô đó. Mỗi ô chỉ thuộc 1 hình, và mỗi hình chỉ chứa 1 số.",
      waterSort: "Mẹo: Rót chất lỏng giữa các ống. Chỉ có thể rót vào ống trống, hoặc ống có cùng màu ở trên cùng và còn đủ không gian.",
      kakuro: "Mẹo: Điền số 1-9 vào ô trắng sao cho tổng mỗi chuỗi khớp với gợi ý. Không lặp lại số trong cùng một tổng.",
      queens: "Mẹo: Đặt chính xác {n} quân Hậu sao cho không có 2 quân nào chạm nhau, kể cả theo đường chéo.",
      pipes: "Mẹo: Xoay các ống để kết nối tất cả thành một mạng lưới khép kín. Không được để hở bất kỳ đầu ống nào.",
      binairo: "Mẹo: Điền 2 loại hình vào lưới. Không được có 3 hình giống nhau nằm liền kề. Dấu '=' nghĩa là 2 hình giống nhau, dấu 'x' là 2 hình khác nhau.",
      bridges: "Mẹo: Bấm vào một đảo, sau đó bấm đảo lân cận để xây cầu. Bấm lại để đổi: 1 cầu → 2 cầu → xóa.",
      futoshiki: "Mẹo: Điền các số duy nhất vào mỗi hàng và cột. Tuân thủ các dấu lớn/nhỏ (▲ ▼ < >) giữa các ô.",
      lightUp: "Mẹo: Nhấp vào ô trắng để đặt hoặc xóa bóng đèn. Mọi ô trắng phải được chiếu sáng. Tường có số cho biết bao nhiêu bóng đèn kề cạnh. Hai bóng đèn không được nhìn thấy nhau.",
      shiftMaze: "Mẹo: Trượt các hàng và cột để nối đường ống. Điểm Bắt Đầu (Xanh) và Kết Thúc (Đỏ) được khóa cố định. Khi một ống bị đẩy ra khỏi cạnh, nó sẽ vòng lại ở cạnh đối diện."
    },
    tutorial: {
      howToPlay: "Cách chơi: {game}",
      proTip: "💡 Mẹo hay",
      gotIt: "Đã hiểu, bắt đầu thôi!",
      buttons: {
        previous: "Quay lại",
        next: "Tiếp theo",
        start: "Đã hiểu, bắt đầu thôi!"
      },
      games: {
        sudoku: {
          page1: 'Điền các số từ 1 đến 9 vào lưới 9x9. Quy tắc duy nhất: Mỗi hàng ngang, cột dọc và khối 3x3 chỉ được chứa các chữ số từ 1-9 đúng một lần.',
          page2: 'Nhấn chuột vào một ô trống và sử dụng Bàn phím số (hoặc các phím số từ 1-9) để điền. Bấm 0 hoặc Backspace để xóa.',
          page3: 'Khi không chắc chắn, hãy bật chế độ Ghi chú (nút Ghi chú hoặc phím N). Bạn có thể viết nháp nhiều con số nhỏ li ti vào cùng một ô để loại trừ dần.',
          page4: '💡 Mẹo hay: Luôn bắt đầu tìm kiếm từ các hàng, cột hoặc khối 3x3 đã có sẵn nhiều chữ số nhất. Càng ít ô trống, bạn càng dễ suy luận ra số còn thiếu.'
        },
        minesweeper: {
          page1: 'Nhấn chuột trái vào một ô để mở. Số hiển thị cho biết có bao nhiêu quả mìn đang ẩn giấu trong 8 ô lân cận xung quanh nó.',
          page2: 'Nếu bạn nghi ngờ một ô có mìn, hãy nhấn chuột phải (hoặc nhấn giữ trên điện thoại) để cắm cờ đánh dấu. Mở tất cả các ô an toàn để giành chiến thắng!',
          page3: 'Lần nhấp đầu tiên luôn an toàn. Các ô trống (không có số) nghĩa là hoàn toàn không có mìn xung quanh. Khi bấm vào, chúng sẽ tự động mở lan rộng ra giúp bạn tiết kiệm thời gian.',
          page4: '💡 Mẹo hay: Nếu một ô số đã được cắm đủ số cờ xung quanh, bạn có thể click chuột vào ô số đó để tự động mở toàn bộ các ô còn lại một cách an toàn (Chording).'
        },
        shikaku: {
          page1: 'Chia lưới thành các hình chữ nhật (hoặc hình vuông) không chồng chéo. Bạn chỉ cần nhấn giữ và kéo chuột từ một ô có số để vẽ.',
          page2: 'Mỗi hình chữ nhật phải chứa ĐÚNG MỘT con số. Con số này chính là diện tích (số ô vuông) của hình chữ nhật đó. Ví dụ: Số 6 sẽ tạo thành một khối 6 ô.',
          page3: 'Các hình chữ nhật không được phép đè lên nhau. Bạn phải chia sao cho không còn sót bất kỳ ô trống nào trên bàn cờ.',
          page4: '💡 Mẹo hay: Số 1 là món quà miễn phí vì nó chỉ chiếm đúng 1 ô! Ngoài ra, hãy ưu tiên các số nguyên tố (như 3, 5, 7) vì chúng chỉ có một cách duy nhất là vẽ thành đường thẳng.'
        },
        waterSort: {
          page1: 'Mục tiêu là rót các chất lỏng qua lại giữa các ống sao cho cuối cùng mỗi ống chỉ chứa một màu duy nhất. Nhấp vào một ống để chọn, sau đó nhấp vào ống đích để rót.',
          page2: 'Quy tắc màu sắc: Bạn chỉ có thể rót nước sang một ống khác nếu ống đó đang hoàn toàn trống rỗng, hoặc màu nước trên cùng của ống đích GIỐNG HỆT với màu bạn đang rót.',
          page3: 'Giới hạn dung tích: Mỗi ống chỉ chứa tối đa 4 tầng nước. Ống đích phải còn đủ không gian trống thì bạn mới có thể rót thêm nước vào.',
          page4: '💡 Mẹo hay: Không có giới hạn thời gian hay số bước di chuyển! Hãy ưu tiên dồn nước để làm trống hoàn toàn một ống từ sớm. Ống rỗng này sẽ là trạm trung chuyển cực kỳ đắc lực giúp bạn gỡ rối.'
        },
        kakuro: {
          page1: "Điền các số từ 1 đến 9 vào ô trắng sao cho tổng của chúng bằng với con số gợi ý. Ô gợi ý bị gạch chéo hiển thị tổng cho cột dọc (nằm trên) và hàng ngang (nằm dưới).",
          page2: "Quy tắc cốt lõi: Bạn KHÔNG được lặp lại bất kỳ con số nào trong cùng một cụm tổng. Ví dụ: Để tạo tổng 4 gồm 2 ô, bạn không thể dùng 2+2, mà bắt buộc phải dùng 1+3.",
          page3: "Sử dụng bàn phím số (hoặc phím trên máy tính) để nhập liệu. Bạn cũng có thể dùng phím N để bật chế độ Ghi chú (nháp). Các ô màu đen đóng vai trò là tường ngăn cách.",
          page4: "💡 Mẹo hay: Hãy tìm kiếm các 'Tổ hợp duy nhất'. Ví dụ: Tổng 3 (gồm 2 ô) luôn là 1+2. Tổng 17 (gồm 2 ô) luôn là 8+9. Bắt đầu từ những manh mối này để mở khóa toàn bộ bàn cờ."
        },
        queens: {
          page1: 'Mục tiêu của bạn là đặt chính xác MỘT Nữ hoàng vào mỗi vùng màu trên bàn cờ. Tổng số Nữ hoàng luôn bằng với số lượng vùng màu.',
          page2: 'Quy tắc cốt lõi: Không có 2 Nữ hoàng nào được phép nằm chung một hàng ngang, cột dọc, hoặc đường chéo. Ngay cả 2 ô nằm chéo sát góc nhau cũng không được phép.',
          page3: 'Điều khiển: Nhấp chuột 1 lần vào ô để đánh dấu X (nháp ô không an toàn). Nhấp lần 2 để đặt Nữ hoàng. Nhấp lần 3 để xóa trắng ô.',
          page4: '💡 Mẹo hay: Hãy dùng dấu X để loại trừ. Nếu một hàng, một cột, hoặc một vùng màu chỉ còn ĐÚNG MỘT ô không bị đánh dấu X, vị trí đó chắc chắn là Nữ hoàng!'
        },
        pipes: {
          page1: 'Nhiệm vụ của bạn là xoay các mảnh ghép để nối tất cả chúng thành một hệ thống ống nước khép kín. Nhấp chuột vào một ô để xoay mảnh ghép 90 độ theo chiều kim đồng hồ.',
          page2: 'Quy tắc 1: Không được có đầu hở. Mọi đầu ống đều phải được kết nối chính xác với một đầu ống của ô kế bên.',
          page3: 'Quy tắc 2: Không được có nhánh cô lập. Toàn bộ các mảnh ghép trên bàn cờ phải liên kết với nhau tạo thành MỘT mạng lưới thống nhất duy nhất.',
          page4: '💡 Mẹo hay: Hãy ưu tiên giải quyết các ô ở 4 góc và cạnh viền trước! Vì bị giới hạn không gian, chúng có rất ít hướng xoay hợp lệ, giúp bạn dễ dàng tạo nền tảng để giải các ô ở giữa.'
        },
        binairo: {
          page1: 'Điền vào lưới các Vòng tròn (○) và Hình vuông (■). Nhấp chuột vào một ô để thay đổi biểu tượng. Các ô màu xám đã điền sẵn từ đầu không thể bị thay đổi.',
          page2: 'Quy tắc 1 (Không quá 2): KHÔNG được có 3 biểu tượng giống nhau nằm liền kề trên cùng một hàng ngang hoặc cột dọc.',
          page3: 'Quy tắc 2 (Cân bằng & Độc nhất): Mỗi hàng và mỗi cột phải có số lượng Vòng tròn và Hình vuông bằng nhau. Hơn nữa, không có 2 hàng hoặc 2 cột nào được phép giống hệt nhau.',
          page4: '💡 Mẹo hay: Quy tắc kẹp! Nếu 2 biểu tượng giống nhau nằm sát nhau, 2 ô ở hai đầu chắn chắn phải là biểu tượng ngược lại. Tương tự, nếu chúng bị cách nhau 1 ô trống, ô ở giữa cũng phải là biểu tượng ngược lại.'
        },
        bridges: {
          page1: 'Nhiệm vụ của bạn là kết nối tất cả các hòn đảo bằng những cây cầu. Nhấp vào một hòn đảo để chọn, sau đó nhấp vào đảo lân cận (cùng hàng ngang hoặc dọc) để xây cầu.',
          page2: 'Số trên hòn đảo cho biết chính xác số cây cầu phải kết nối với nó. Nhấp vào cùng một cặp đảo lần 2 để xây cầu đôi, nhấp lần 3 để xóa cầu. (Tối đa 2 cầu giữa 2 đảo).',
          page3: 'Luật quan trọng: Các cây cầu KHÔNG ĐƯỢC phép bắt chéo lên nhau. Hơn nữa, khi hoàn thành, tất cả các hòn đảo phải được liên kết thành MỘT mạng lưới duy nhất (không có nhóm đảo nào bị cô lập).',
          page4: '💡 Mẹo hay: Tìm những hòn đảo không có lựa chọn! Ví dụ: Một đảo số 1 nhưng chỉ có duy nhất một đảo hàng xóm xung quanh, chắc chắn phải có một cây cầu nối giữa chúng. Hoặc đảo số 4 nằm ở góc (chỉ có 2 hướng) chắc chắn phải có 2 cây cầu đôi!'
        },
        futoshiki: {
          page1: "Điền các số từ 1 đến N (ví dụ 1-5 cho lưới 5x5) vào các ô trống. Giống như Sudoku, mỗi hàng ngang và cột dọc chỉ được chứa mỗi chữ số đúng một lần.",
          page2: "Quy tắc cốt lõi: Chú ý các dấu lớn hơn (>) và nhỏ hơn (<) nằm giữa các ô. Các con số bạn điền vào BẮT BUỘC phải tuân thủ đúng các dấu bất phương trình này.",
          page3: "Sử dụng bàn phím hoặc bảng số để nhập liệu. Các ô màu xám là gợi ý cố định, không thể thay đổi. Hệ thống sẽ bôi đỏ nếu bạn lặp số hoặc điền sai dấu.",
          page4: "💡 Mẹo hay: Hãy tìm kiếm các 'Cực trị'! Trong lưới 5x5, một ô có dấu '<' chĩa vào nó chắc chắn không thể là số lớn nhất (5). Đặc biệt, nếu thấy chuỗi '1 < ô < 3', ô ở giữa chắc chắn là 2!"
        },
        'light-up': {
          page1: "Mục tiêu của bạn là thắp sáng toàn bộ các ô trắng. Khi đặt một bóng đèn vào ô trắng, ánh sáng sẽ rọi theo 4 hướng (lên, xuống, trái, phải) cho đến khi bị cản bởi tường đen hoặc mép bàn cờ.",
          page2: "Quy tắc rọi sáng: KHÔNG ĐƯỢC để hai bóng đèn chiếu sáng lẫn nhau. Nghĩa là không có 2 bóng đèn nào được phép nằm trên cùng một hàng ngang hoặc cột dọc nếu không có tường đen chặn ở giữa.",
          page3: "Tường có số: Con số trên bức tường đen (từ 0 đến 4) cho biết chính xác số lượng bóng đèn bắt buộc phải được đặt sát cạnh bức tường đó (chỉ tính 4 hướng trên/dưới/trái/phải, không tính chéo).",
          page4: "💡 Mẹo hay: Tường số 0 là món quà vì không có bóng đèn nào được chạm vào nó, hãy đánh dấu X (dùng chuột phải) xung quanh để loại trừ! Tường số 4 cũng rất dễ ăn vì bạn bắt buộc phải đặt kín đèn ở cả 4 phía."
        },
        'shift-maze': {
          page1: "Trò chơi yêu cầu bạn trượt toàn bộ các hàng ngang (trái/phải) hoặc cột dọc (lên/xuống) để kết nối các đoạn ống. Sử dụng các nút mũi tên nằm ở viền bàn cờ để trượt.",
          page2: "Cơ chế trượt vòng lặp: Bàn cờ không có góc chết! Khi một mảnh ghép ống nước bị đẩy văng ra khỏi mép bên này, nó sẽ lập tức xuất hiện trở lại ở mép đối diện.",
          page3: "Mục tiêu cuối cùng là tạo ra một đường ống liền mạch, không bị đứt đoạn, nối trực tiếp từ điểm Bắt đầu (màu xanh) đến điểm Kết thúc (màu đỏ) để giành chiến thắng.",
          page4: "💡 Mẹo hay: Các điểm Bắt đầu và Kết thúc luôn bị KHÓA CỐ ĐỊNH, chúng sẽ không bị di chuyển khi bạn trượt hàng hoặc cột. Hãy dùng chúng làm 'mỏ neo' để xây dựng ngược các đoạn ống trở ra!"
        },
        'tents-and-trees': {
          page1: "Nhiệm vụ của bạn là dựng lều cho mỗi cái cây. Mỗi cái cây cần có đúng MỘT cái lều nằm sát bên cạnh nó (theo chiều ngang hoặc chiều dọc, không tính đường chéo).",
          page2: "Quy tắc cốt lõi: Không có hai cái lều nào được phép chạm vào nhau, kể cả chạm ở góc chéo.",
          page3: "Các con số bên ngoài viền bàn cờ cho biết chính xác có bao nhiêu cái lều nằm trong hàng ngang hoặc cột dọc đó. Nhấp chuột vào ô trống để chuyển đổi giữa Cỏ (dấu X) và Lều.",
          page4: "💡 Mẹo hay: Hàng hoặc cột có số 0? Hãy lấp đầy cỏ (X) vào đó ngay vì chắc chắn không có cái lều nào! Lều bắt buộc phải nằm cạnh cây, nên bạn cũng có thể đánh dấu X vào những vùng đất cách quá xa cây."
        },
        'fog-labyrinth': {
          page1: "Bạn đang bị lạc trong một mê cung bị bao phủ bởi sương mù. Sử dụng các phím mũi tên hoặc thao tác vuốt trên màn hình để di chuyển nhân vật.",
          page2: "Cơ chế tầm nhìn: Sương mù sẽ che khuất toàn bộ bản đồ. Khi bạn di chuyển, sương mù xung quanh sẽ tan ra, hé lộ các lối đi an toàn và những bức tường cản đường.",
          page3: "Mục tiêu của bạn là khám phá mê cung và tìm đường chạm đến Cửa thoát hiểm để giành chiến thắng.",
          page4: "⚠️ Lưu ý quan trọng: Mọi chuyện không hề dễ dàng! Ở chế độ Hard (Khó), bạn sẽ phải lùng sục trong sương mù để tìm Chìa khóa thì mới có thể mở cửa. Ở chế độ Extreme (Siêu khó), lối ra duy nhất của bạn là các Cổng dịch chuyển!"
        },
        'flip': {
          page1: "Chạm một ô để đảo trạng thái của nó và các ô chung cạnh. Bật sáng tất cả các đèn để thắng.",
          page2: "Ô góc tác động tới 3 đèn, ô ở giữa tác động tới 5 đèn. Các ô chéo giữ nguyên.",
          page3: "Chạm hai lần vào cùng một ô sẽ triệt tiêu hiệu ứng. Thử giải từng hàng từ trên xuống.",
        },
        'fold': {
          page1: "Gấp giấy để tạo hình giống mẫu. Chạm mẫu để phóng to, rồi chọn đường gấp có đánh số để gấp và mở giấy ra.",
          page2: "Các nút phía trên gấp cột sang phải. Các nút bên trái gấp hàng xuống dưới. Chỉ phần chồng lên giấy mới in màu.",
          page3: "Nếp giữa in đối xứng cả nửa tờ giấy. Nếp cuối chỉ in dải áp chót lên dải cuối. Hãy hoàn tác nếu mất màu cần dùng.",
        },
        'twiddle': {
          page1: "Xếp số tăng dần từ trái sang phải, từ trên xuống dưới. Ô màu xanh đã đúng vị trí.",
          page2: "Chọn trái hoặc phải rồi chạm nút tím. Bốn ô xung quanh nút sẽ cùng xoay 90°.",
          page3: "Xoay ngược chiều tại cùng một nút để đảo lại nước đi. Trên máy tính, nhấp chuột phải để xoay ngược hướng đang chọn.",
        },
        'grid-shift': {
          page1: "Xếp số tăng dần từ trái sang phải, từ trên xuống dưới. Ô màu xanh đã đúng vị trí.",
          page2: "Vuốt ngang một hàng, vuốt dọc một cột hoặc bấm mũi tên ở cạnh. Mỗi lần trượt dịch cả dãy đi một ô.",
          page3: "Số trượt khỏi một đầu sẽ vòng về đầu kia. Thử đưa từng số về đúng hàng rồi chỉnh cột.",
        },
        'untangle': {
          page1: "Gỡ rối mạng dây. Dây màu đỏ đang giao nhau hoặc đi xuyên qua nút khác.",
          page2: "Kéo nút vào ô trống có dấu +. Bạn cũng có thể chạm nút rồi chạm ô trống. Không thể đặt chồng hai nút.",
          page3: "Đôi khi cần tạo thêm giao điểm để gỡ rối. Dùng ô trống làm bước đệm khi đổi chỗ hai nút.",
        },
        'glyph-match': {
          page1: "Đừng để mắt lừa não! Hai thẻ là một cặp nếu chúng có CÙNG SỐ LƯỢNG và CÙNG LOẠI ký hiệu, bất kể vị trí của ký hiệu bên trong thẻ bị xáo trộn. Hãy tập trung vào những gì có trên thẻ!",
          page2: "Lật và Quan sát. Nhấn vào bất kỳ hai thẻ nào để lật chúng lên. Hãy quan sát thật kỹ các biểu tượng xuất hiện.",
          page3: "Ghép đôi hoặc Ghi nhớ. Nếu hai thẻ trùng khớp, chúng sẽ được giữ nguyên. Ngược lại, chúng sẽ úp xuống sau một nhịp ngắn. Hãy cố gắng ghi nhớ vị trí nhé!",
          page4: "Bản đồ trí nhớ: Đừng lật ngẫu nhiên! Hãy quét tuần tự từng khu vực và gắn biểu tượng vào một 'tọa độ' cụ thể trong đầu. Việc này giúp não bộ nhớ lâu hơn rất nhiều."
        }
      }
    },
    tags: {
      snowman: { name: 'Snowman', desc: 'Hoàn thành màn 7 của Đường xe tuyết.' },
      rudolph: { name: 'Rudolph', desc: 'Hoàn thành màn 15 của Đường xe tuyết.' },
      jackFrost: { name: 'Chúa tể băng giá', desc: 'Hoàn thành tầng 10 Endless của Đường xe tuyết.' },
      gingerbread: { name: 'Gingerbread', desc: 'Hoàn thành màn 5 của Quà trên mái nhà.' },
      toymakerElf: { name: 'Tinh linh xưởng quà', desc: 'Hoàn thành màn 10 của Quà trên mái nhà.' },
      santaClaus: { name: 'Santa Claus', desc: 'Hoàn thành tầng 10 Endless của Quà trên mái nhà.' },
      christmasSpirit: { name: 'Christmas Spirit', desc: 'Hoàn thành cả 25 màn cơ bản trong Đêm Giáng sinh.' },
      firstContact: { name: 'First Contact', desc: 'Thắng Nemo 5 trận.' },
      machineBreaker: { name: 'Machine Breaker', desc: 'Thắng Micky 5 trận.' },
      cyberHunter: { name: 'Cyber Hunter', desc: 'Thắng Rachael 5 trận.' },
      singularity: { name: 'Singularity', desc: 'Thắng AlphaMind 5 trận.' },
      inventory: 'Kho Thẻ',
      wearing: 'Đang trang bị', owned: 'Đã mở', all: 'Tất cả', filter: 'Lọc thẻ',
      search: 'Tìm thẻ', clear: 'Xóa tìm kiếm', sort: 'Sắp xếp thẻ',
      order: { rarity: 'Độ hiếm', az: 'Tên A–Z', za: 'Tên Z–A', progress: 'Tiến độ' },
      rarity: { mythic: 'Thần thoại', epic: 'Sử thi', elite: 'Tinh anh', common: 'Phổ thông', event: 'Sự kiện' },
      full: 'Bạn đã trang bị đủ 3 thẻ. Hãy gỡ một thẻ trước.',
      saved: 'Đã lưu thẻ', saveError: 'Chưa lưu được thẻ. Hãy thử lại.',
      reset: 'Xóa bộ lọc', cancel: 'Hủy', noResults: 'Không có thẻ phù hợp',
      moreTags: 'Xem thêm {n} thẻ', lessTags: 'Thu gọn',
      unequip: 'Gỡ thẻ',
      equip: 'Trang bị',
      unlocked: 'Đã mở khóa thẻ mới!',
      nextTier: 'Lên bậc',
      locked: 'Chưa mở khóa',
      equipped: 'Đang Trang Bị (Tối đa 3)',
      collection: 'Bộ Sưu Tập',
      emptySlot: '[ Trống ]',
      saveChanges: 'Lưu thay đổi',
      worker_bee: {
        name: 'Ong Thợ',
        desc: 'Nhận được khi hoàn thành Màn 10 của Thử Thách Ong.'
      },
      nectar: {
        name: 'Mật Ngọt',
        desc: 'Nhận được khi hoàn thành Màn 20 của Thử Thách Ong.'
      },
      monarch: {
        name: 'Vua Tổ Ong',
        desc: 'Nhận được khi hoàn thành Màn 30 của Thử Thách Ong.'
      },
      initiate: {
        name: 'Tân binh',
        description: 'Hoàn thành câu đố đầu tiên.'
      },
      devoted: {
        name: 'Tận tụy',
        description: 'Đã chơi 50 trận.'
      },
      challenger: {
        name: 'Kẻ thách thức',
        description: 'Thắng 10 trận PvP.'
      },
      gladiator: {
        name: 'Đấu sĩ',
        description: 'Thắng tổng cộng 50 trận PvP.'
      },
      sudokuMind: {
        name: 'Bậc thầy Sudoku',
        description: 'Thắng 10 ván Sudoku.'
      },
      mooncakeArtisan: {
        name: 'Nghệ Nhân Bánh',
        description: 'Hoàn thành sự kiện Trung Thu.'
      },
      tactician: {
        name: 'Chiến Gia',
        desc: 'Đạt 0 Điểm Logic.'
      },
      speed_demon: {
        name: 'Quỷ Tốc Độ',
        desc: 'Đạt 0 Điểm Tốc Độ.'
      },
      visionary: {
        name: 'Thấu Thị',
        desc: 'Đạt 0 Điểm Quan Sát.'
      },
      navigator: {
        name: 'Hoa Tiêu',
        desc: 'Đạt 0 Điểm Không Gian.'
      },
      algorithm: {
        name: 'Thuật Toán',
        desc: 'Đạt 0 Điểm Tính Toán.'
      },
      databank: {
        name: 'Kho Dữ Liệu',
        desc: 'Đạt 0 Điểm Trí Nhớ.'
      },
      deminer: {
        name: 'Gỡ Mìn',
        desc: 'Thắng 15 ván Minesweeper.'
      },
      light_up_illuminator: {
        name: 'Thợ Ánh Sáng',
        desc: 'Thắng 20 ván Light-up.'
      },
      chemistry: {
        name: 'Hóa Học',
        desc: 'Thắng 20 ván Water-sort.'
      },
      architect: {
        name: 'Kiến Trúc Sư',
        desc: 'Thắng 20 ván Bridge hoặc Shikaku.'
      },
      unstoppable: {
        name: 'Bất Bại',
        desc: 'Đạt chuỗi thắng 10 trận PvP liên tiếp.'
      },
      scout_troop: { name: 'Hướng Đạo Sinh', desc: 'Thắng 20 ván Tents & Trees.' },
      nobility: { name: 'Quý Tộc', desc: 'Thắng 20 ván Queens.' },
      mathematician: { name: 'Toán Học Gia', desc: 'Thắng 20 ván Kakuro.' },
      equilibrium: { name: 'Cân Bằng', desc: 'Thắng 20 ván Futoshiki.' },
      pathfinder: { name: 'Người Mở Đường', desc: 'Thắng 20 ván Shift Maze.' },
      cryptographer: { name: 'Chuyên Gia Mật Mã', desc: 'Thắng 20 ván Glyph Match.' },
      sunburst: { name: 'Nhật Quang', desc: 'Thắng 20 ván Flip.' },
      paper_crane: { name: 'Origami', desc: 'Thắng 20 ván Fold.' },
      clockwork: { name: 'Bánh Răng', desc: 'Thắng 20 ván Twiddle.' },
      switchmaster: { name: 'Điều Phối Viên', desc: 'Thắng 20 ván Grid Shift.' },
      weaver: { name: 'Thợ Dệt', desc: 'Thắng 20 ván Untangle.' },
      hacker: { name: 'Hacker', desc: 'Thắng 20 ván Binairo.' },
      plumber: { name: 'Thợ Ống Nước', desc: 'Thắng 20 ván Pipes.' },
      survivor: { name: 'Kẻ Sinh Tồn', desc: 'Thắng 20 ván Fog Labyrinth.' },
      first_solve: { name: 'Lời Giải Đầu', desc: 'Thắng ván Solo hoặc PvP đầu tiên.' },
      curious_mind: { name: 'Óc Tò Mò', desc: 'Thắng ít nhất 1 ván ở mỗi trò trong 5 trò khác nhau.' },
      explorer: { name: 'Nhà Thám Hiểm', desc: 'Thắng ít nhất 1 ván ở mỗi trò trong 10 trò khác nhau.' },
      all_rounder: { name: 'Đa Tài', desc: 'Thắng ít nhất 1 ván ở mỗi trò trong 15 trò khác nhau.' },
      quick_thinker: { name: 'Nhanh Trí', desc: 'Thắng 10 ván, mỗi ván trong tối đa 60 giây.' },
      lightning_reflex: { name: 'Phản Xạ Chớp', desc: 'Thắng 50 ván, mỗi ván trong tối đa 60 giây.' },
      arena_rookie: { name: 'Tân Binh PvP', desc: 'Hoàn thành 5 trận PvP có kết quả thắng hoặc thua.' },
      duelist: { name: 'Kiếm Sĩ', desc: 'Thắng tổng cộng 20 trận PvP.' },
      comeback: { name: 'Lội Ngược Dòng', desc: 'Thua ít nhất 5 trận PvP liên tiếp rồi thắng trận PvP kế tiếp.' },
      mine_magnet: { name: 'Nam Châm Mìn', desc: 'Thua 20 ván Dò mìn liên tiếp, tính cả Solo và PvP.' },
      upper_hand: { name: 'Chiếm Ưu Thế', desc: 'Chơi ít nhất 51 trận PvP với tỷ lệ thắng trên 50%.' },
      dominator: { name: 'Áp Đảo', desc: 'Chơi ít nhất 51 trận PvP với tỷ lệ thắng trên 70%.' },
      comebackReady: 'Hãy thắng trận PvP kế tiếp!',
      grand_tour: { name: 'Đại Hành Trình', desc: 'Thắng ít nhất 1 ván ở mỗi trò trong cả 20 trò chơi chính.' },
      polymath: { name: 'Học Giả', desc: 'Thắng tổng cộng 10 ván Solo hoặc PvP.' },
      veteran: { name: 'Lão Tướng', desc: 'Đạt tổng cộng 100 ván thắng.' },
      flawless: { name: 'Hoàn Mỹ', desc: 'Thắng 10 ván liên tiếp, không mắc lỗi, hoàn tác hay đặt lại. Chỉ Sudoku, Minesweeper, Queens, Kakuro, Binairo, Futoshiki và Light Up ghi nhận lỗi. Ván thiếu dữ liệu sẽ ngắt chuỗi.' },
      pioneer: 'Tiên Phong',
      pioneerDesc: 'Dành tặng những người mở đường huyền thoại.',
      tsunami: 'Sóng Thần',
      tsunamiDesc: 'Vượt qua Độ sâu 5 của Ocean Explorer.',
      leviatan: 'Leviathan',
      leviatanDesc: 'Vượt qua Độ sâu 10 của Ocean Explorer.',
      kraken: 'Kraken',
      krakenDesc: 'Chinh phục độ sâu 15 trong chế độ Endless',
      abyss_king: 'Abyss King',
      abyss_kingDesc: 'Chinh phục độ sâu 30 trong chế độ Endless',
      zombie: { name: 'Xác Sống', desc: 'Nhận được khi sống sót qua đại dịch thây ma trong các câu đố.' },
      witch: { name: 'Phù Thủy', desc: 'Nhận được khi làm chủ các thử thách logic ma thuật.' },
      werewolf: { name: 'Người Sói', desc: 'Nhận được khi hoàn thành thử thách Tents & Trees chế độ Spooky.' },
      trick_or_treat: { name: 'Cho Kẹo Hay Bị Ghẹo', desc: 'Nhận được khi khám phá các bí ẩn trong Glyph Match.' },
      dracula: { name: 'Dracula', desc: 'Nhận được khi chinh phục thử thách ma cà rồng Queens.' },
      mummy: { name: 'Xác Ướp', desc: 'Nhận được khi giải mã các bí ẩn của Bridges.' },
      frankenstein: { name: 'Frankenstein', desc: 'Nhận được khi thử nghiệm logic với Light Up.' },
      jack_o_lantern: { name: 'Lồng Đèn Bí Ngô', desc: 'Phần thưởng thần thoại tối thượng khi hoàn thành toàn bộ sự kiện Spooky.' }
    },
    event: {
      midAutumn: {
        title: '🌙 Phá Cỗ Trăng Rằm 🥮',
        description: 'Vượt qua 5 thử thách đẩy bánh Trung Thu vào khay ngọc để nhận danh hiệu độc quyền "Nghệ Nhân Bánh"!',
        playNow: 'Chơi Ngay',
        bannerTitle: '🏮 Sự kiện: Phá Cỗ Trăng Rằm',
        bannerDesc: 'Tham gia ngay để nhận Thẻ danh hiệu giới hạn!',
        level: 'Màn',
        restartLevel: 'Chơi lại màn này',
        nextLevel: 'Qua màn tiếp theo',
        completed: 'Hoàn thành!',
        completedDesc: 'Thỏ Ngọc đã dọn xong bánh!',
        newAchievement: 'Thành tựu mới:',
        returnProfile: 'Trở về Hồ Sơ'
      }
    },
    events: {
      ui: {
        events: 'Sự kiện', levels: 'màn', map: 'Bản đồ', mapTitle: 'Bản đồ màn chơi', rewards: 'Phần thưởng',
        signIn: 'Đăng nhập để chơi', start: 'Bắt đầu', continue: 'Tiếp tục', again: 'Chơi lại',
        depth: 'Độ sâu', level: 'Màn', complete: 'Đã xong', locked: 'Đã khóa', play: 'Chơi',
        cleared: 'Hoàn thành màn chơi!', earned: 'Thẻ đã nhận', how: 'Cách chơi', close: 'Đóng',
        loadError: 'Không tải được tiến độ.', retry: 'Thử lại', seeMap: 'Xem bản đồ',
        oceanHint: 'Nối mỗi chú cá với một cổng và lấp kín bàn chơi.',
        beeHint: 'Nối điểm xanh với điểm đỏ theo gợi ý từ các ô số.',
        ports: 'Cổng', filled: 'Số ô', clues: 'Ô số',
        endless: 'Vô tận', endlessNote: 'Vượt độ sâu 10 để mở khóa', reroll: 'Tải lại bàn chơi',
        invalid: 'Màn chơi không khả dụng', ready: 'Đã hiểu',
        oceanWin: 'Tất cả cá đã đến cổng.', beeWin: 'Đường đi của bạn khớp với tất cả ô số.',
      },
      bee: {
        map: {
          backToHome: 'Về Trang Chủ',
          progress: 'Tiến Độ',
          hiveConquered: 'Đã Chinh Phục Tổ Ong!',
          mastered: 'Bạn đã vượt qua toàn bộ 30 thử thách.',
          loginRequired: 'Vui lòng đăng nhập để lưu tiến độ và nhận thẻ!'
        },
        event: {
          'level 10': 'Ong Thợ',
          'level 20': 'Mật Ngọt',
          'level 30': 'Vua Tổ Ong',
          level: 'Cấp',
          howToPlay: 'Cách Chơi',
          clearPath: 'Xóa đường',
          start: 'Bắt đầu',
          end: 'Đích đến',
          tagUnlocked: 'Đã Mở Khóa Danh Hiệu',
          replay: 'Chơi Lại',
          nextLevel: 'Màn tiếp theo',
          errorHint: 'Chưa đúng — hãy kiểm tra lại các con số!'
        },
        tutorial: {
          rule1: 'Bắt đầu từ ô có dấu chấm màu xanh và kết thúc tại dấu chấm màu đỏ.',
          rule2: 'Vuốt qua các ô tam giác liền kề để tạo thành một đường đi liên tục.',
          rule3: 'Các ô có số là vật cản. Con số chỉ ra chính xác có bao nhiêu ô liền kề với nó nằm trên đường đi.',
          rule4: 'Đường đi không được tự cắt chéo và không được đi vào ô chứa số.'
        },
        banner: {
          title: 'Thử thách tổ ong',
          description: 'Tìm đường qua mê cung tổ ong dựa vào những con số trên ô tam giác.',
          button: 'Tham Gia Ngay'
        }
      },
      ocean: {
        title: 'Khám phá đại dương',
        subtitle: 'Dẫn đàn cá qua rạn san hô. Mỗi đường bơi phải dài đúng bằng số trên cổng.',
        tutorial: {
          step1: { title: "Dòng chảy đại dương", desc: "Kéo từ mỗi chú cá đến một cổng có số. Đi từng ô theo chiều ngang hoặc dọc." },
          step2: { title: "Độ dài đường đi", desc: "Số trên cổng là tổng số ô của đường đi, tính cả ô có cá và ô có cổng." },
          step3: { title: "Lấp kín bàn chơi", desc: "Các đường không được cắt nhau. Lấp kín mọi ô để mở độ sâu tiếp theo." },
          button: "Lặn Xuống!"
        },
        endless: {
          hint15: "Đạt độ sâu 15 để khám phá bí mật đại dương...",
          hint30: "Đạt độ sâu 30 để đánh thức Chúa tể vực thẳm...",
          unlocked: "ĐÃ MỞ KHÓA THẺ!",
          depth: "Độ sâu vô tận"
        }
      }
    }
  },
} as const;

export type Dictionary = typeof dictionaries.en;
