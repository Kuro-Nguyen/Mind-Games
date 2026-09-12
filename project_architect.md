# Mind Games - Project Architect Knowledge Base

This file serves as the core knowledge base and architectural reference for the Mind Games project. It provides a highly structured, technical breakdown of the system to guide future development, onboarding, and AI assistance.

## 1. CORE TECH STACK

The project is built on a modern, high-performance web stack focusing on real-time multiplayer capabilities, cognitive training, and responsive design.

- **Framework:** Next.js (App Router). Configured for server-side rendering (SSR), static site generation (SSG), and API routes where necessary.
- **Language:** TypeScript (Strict Mode)
- **UI Library:** React (v19)
- **Styling:** Tailwind CSS (v4) paired with `shadcn/ui` for accessible, customizable, and themeable components.
- **Database & Backend:** Firebase
  - **Firebase Realtime Database (RTDB):** Used for low-latency, ephemeral state management. This includes PvP Lobby matchmaking, live multiplayer game states, round events, and player presence.
  - **Firestore:** Used for persistent, long-term storage such as User Profiles, Cognitive Stats, Match Histories, and unlocked Tags/Achievements.
- **Deployment:** Google Cloud Run. The Next.js application is containerized (via Dockerfile) and deployed to Cloud Run for scalable, serverless execution.
- **Data Visualization:** Recharts for rendering the dynamic Cognitive Profile radar charts.
- **Animations:** Framer Motion and `tw-animate-css` for micro-interactions and smooth state transitions.

---

## 2. DIRECTORY STRUCTURE

The repository follows a feature-based, scalable architecture suited for Next.js App Router:

```text
/ (Root)
├── app/                  # Next.js App Router (Pages, Layouts, and API Routes)
│   ├── pvp/              # Player vs Player routing and layouts
│   ├── profile/          # User profile and stats pages
│   ├── lobby/            # Custom room lobbying and matchmaking
│   ├── solo/             # Single-player game routes
│   └── globals.css       # Global Tailwind/CSS variables and root theme
├── components/           # Reusable UI Components
│   ├── pvp/              # PvP-specific UI (e.g., opponent status, round timers, matchmaking views)
│   ├── solo/             # Solo-specific UI (e.g., toolbars, solo game boards, pause menus)
│   ├── games/            # Shared game board components (e.g., Sudoku, Minesweeper, Kakuro)
│   └── ui/               # shadcn/ui and base primitive components
├── hooks/                # Custom React Hooks
│   ├── useGameEngine.ts  # Core state management for local and PvP gameplay
│   └── useUserSettings.ts# Client-side user preferences and accessibility settings
├── lib/                  # Core Business Logic & Configurations
│   ├── firebase.ts       # Firebase initialization (Auth, Firestore, RTDB singleton)
│   ├── use-lobby.ts      # Real-time lobby and matchmaking logic
│   ├── services/         # Database wrapper services (user-stats, achievements)
│   └── [game_logic].ts   # Individual puzzle generation and validation logic (sudoku.ts, etc.)
└── types/                # Global TypeScript definitions and interfaces
```

---

## 3. GAME ENGINE ARCHITECTURE

The core of the gameplay experience is managed by the unified `useGameEngine.ts` hook, which abstracts the complexities of state management for both `solo` and `pvp` modes.

### `useGameEngine` Core Loop
- **Initialization:** Determines the active game mode. For solo, it restores any pending session from Firebase. For PvP, it connects to the RTDB room reference to fetch the initial seed and match metadata.
- **State Validation:** Every action (e.g., placing a number in Sudoku, revealing a cell in Minesweeper) triggers an immutable state update. Win conditions are checked locally via pure functions (e.g., `checkMinesweeperWin`, `isBoardComplete`).
- **Solo Auto-Save:** In solo mode, game state is debounced and synced to Firebase to allow players to resume later.

### PvP Sync & State Handling
PvP relies heavily on Firebase RTDB to maintain a synchronized state without polling:
1. **Event Sourcing Model:** Instead of syncing the entire board state on every keystroke, PvP relies on distinct game events pushed to `rooms/{roomCode}/state/events`.
2. **Event Types:** Events include `round_win`, `round_draw`, `next_round_start`, `forfeit`, and `do_rematch`.
3. **Transactions:** When a player wins a round, a Firebase `runTransaction` is executed on `rooms/{roomCode}/state/claimedRounds/{currentRound}`. This guarantees that in the event of a tie/simultaneous win, only one player can claim the round victory.
4. **Listeners:** The hook uses `onChildAdded` to listen for events pushed by the opponent and reacts accordingly (e.g., setting `opponentStatus` to 'finished' or 'disconnected').

---

## 4. LOBBY & SOCIAL SYSTEM

The social layer prioritizes real-time connectivity and low-latency matchmaking using Firebase RTDB.

### PvP Matchmaking Architecture
1. **Lobby Creation (`rooms/{roomCode}`):** A host initializes a lobby. The RTDB schema for a room includes:
   - `metadata`: Contains `hostId`, `difficulty`, `timeLimit`, and `status` ('waiting', 'playing', 'finished').
   - `players`: A map of user IDs to presence data (displayName, online status, `isReady`, `wantsRematch`).
   - `state`: Holds the active `seed` (the puzzle data), `roundScores`, and `events` node.
2. **Presence & Disconnects:** Handled via Firebase `.info/connected` and `onDisconnect()`. If a player drops, their `players/{uid}/online` flag is set to false. The engine detects this and can trigger a `forfeit` event if they disconnect mid-match.
3. **Invites System:** Real-time invites can be pushed to an `invites/{uid}` node. Clients listen to this node to display toast notifications for incoming PvP challenges.
4. **Match Initialization:** When both players flag `isReady = true`, the host generates the initial puzzle locally, writes the `seed` to the room, and updates the status to `playing`. Both clients detect this transition and navigate to the arena.

---

## 5. UI/UX PATTERNS

Mind Games employs a premium, highly responsive design system tailored for intense puzzle-solving.

### Styling Conventions
- **Tailwind Variables:** Core colors, radiuses, and themes are defined in `globals.css` using CSS variables (e.g., `--background`, `--primary`, `--pastel-red`). Tailwind is configured to consume these variables for theming (e.g., dark/light mode support).
- **Responsive Design:** A mobile-first approach is strictly enforced. Game boards use flexible sizing (e.g., `w-full max-w-md`) and scale appropriately on larger displays.
- **Layouts & Grids:** 
  - **Flexbox** is primarily used for structural page layouts (sidebars, navbars, toolbars).
  - **CSS Grid** is heavily utilized for rendering complex game boards (e.g., Sudoku 9x9 grids, Minesweeper dynamic grids). Inline styles for `gridTemplateColumns` are often used when dimensions are dynamic based on difficulty.

### Component Design
- **Micro-Animations:** Interactive elements (buttons, cells) utilize Framer Motion or Tailwind transitions (e.g., `hover:scale-105`, `active:scale-95`) to provide immediate, tactile feedback.
- **Iconography:** A mix of inline, optimized SVG icons and `lucide-react` icons are used. Inline SVGs are often preferred in hot-paths (like game toolbars) for performance and strict stylistic control.
- **Accessibility:** Components are built with ARIA attributes where applicable (leveraging `shadcn/ui`), ensuring high contrast and keyboard navigability (e.g., arrow key navigation in Sudoku boards).
