# Mind Games - Project Architecture

## 1. Tech Stack & Configuration

The project is built on a modern, high-performance web stack focusing on real-time multiplayer capabilities and responsive design.

*   **Framework:** Next.js 16.2.6 (App Router)
*   **Language:** TypeScript (v5.7.3)
*   **Styling:** Tailwind CSS (v4.3.3) paired with `shadcn/ui` (v4.8.0) for accessible, customizable components. Utility libraries include `clsx` and `tailwind-merge`.
*   **State Management:** React Context API (e.g., `auth-provider.tsx`, `language-provider.tsx`) combined with robust custom React Hooks (e.g., `use-lobby.ts`, `useGameEngine.ts`).
*   **Data Visualization:** Recharts (v3.10.1) is used for rendering the dynamic Cognitive Profile radar charts.
*   **Animations:** Framer Motion (v13.1.0) and `tw-animate-css`.
*   **Backend & Infrastructure:** Firebase (v12.18.0). The project deliberately uses a hybrid database approach:
    *   **Firestore:** Used for persistent, long-term storage (User Profiles, Stats, Match Histories, unlocked Tags).
    *   **Realtime Database (RTDB):** Used for low-latency, ephemeral state (PvP Lobby matchmaking, live multiplayer game states, player presence).

---

## 2. Directory Structure

```text
/ (Root)
├── app/                  # Next.js App Router (Pages & Layouts)
│   ├── pvp/              # Player vs Player routing and layouts
│   ├── profile/          # User profile and stats pages
│   ├── lobby/            # Custom room lobbying and matchmaking
│   ├── solo/             # Single-player game routes
│   └── globals.css       # Global Tailwind/CSS variables
├── components/           # Reusable UI Components
│   ├── events/           # Event-specific components (e.g., Ocean, Bee Challenges)
│   ├── profile/          # Profile components (e.g., skill-radar-chart.tsx)
│   └── ...               # shadcn/ui and structural components
├── hooks/                # Custom React Hooks
│   ├── useGameEngine.ts  # Core local game state management
│   ├── useOceanEngine.ts # Event-specific engine
│   └── useUserSettings.ts# Client-side user preferences
├── lib/                  # Core Business Logic & Configurations
│   ├── firebase.ts       # Firebase initialization (Auth, Firestore, RTDB singleton)
│   ├── tags-config.ts    # Central Tag Registry (PLAYER_TAGS mapping & unlocking logic)
│   ├── use-lobby.ts      # Real-time lobby and matchmaking logic
│   ├── locales.ts        # i18n configurations
│   ├── i18n/             # Dictionary files for internationalization
│   ├── services/         # Database wrapper services (user-stats.ts, achievement-service.ts)
│   └── [game-engines].ts # Individual puzzle generation logic (sudoku.ts, kakuro.ts, etc.)
└── types/                # Global TypeScript definitions
```

**Key Configuration Files:**
*   **Firebase Config:** Located at `lib/firebase.ts`. It initializes the app as a singleton to survive Next.js HMR reloads and exports references to `db` (RTDB), `firestore`, and `auth`.
*   **Tag Registry:** Located at `lib/tags-config.ts`. It acts as the central dictionary (`PLAYER_TAGS`) defining requirements, icons, tiers, and rarity for all unlockable player titles/achievements.
*   **i18n:** Localization is managed via `lib/locales.ts` and `lib/i18n/dictionaries.ts`.

---

## 3. Firebase Database Schema

### Firestore (Persistent Storage)
The primary collection is `users`, which acts as the source of truth for player progression.

*   **Collection:** `users`
    *   **Document ID:** Firebase Auth UID
    *   **Fields:**
        *   `totalMatches` (number): Total games played.
        *   `totalPvpMatches` (number): Total PvP games played.
        *   `pvpWins` (number): Total PvP wins.
        *   `logicXP`, `mathXP`, `spatialXP`, `observationXP`, `speedXP`, `memoryXP` (number): Accumulated skill points based on game completions.
        *   `recentMatches` (array of objects): Limited to the 10 most recent matches.
            *   `id` (string), `game` (string), `mode` (string), `result` (string), `opponent` (string), `date` (string).
        *   `unlockedTags` (array of strings): IDs of tags the user has earned.
        *   `equippedTags` (array of strings): Tags currently displayed on the user's profile.
        *   `stats` (map): Granular stats tracking (e.g., `sudoku_extreme_wins`).
        *   `event_ocean_progress`, `hexa_hive_progress` (number): Tracks campaign/event high-water marks.

---

## 4. PvP & Real-Time Systems

The PvP architecture avoids Firestore's pricing/latency overhead for high-frequency updates by leveraging the **Firebase Realtime Database (RTDB)**.

### Matchmaking & Lobby Lifecycle (`lib/use-lobby.ts`)
1.  **Room Creation/Joining:** Lobbies exist at the RTDB path `rooms/{roomCode}`. The first player to initialize the path becomes the `host`.
2.  **Presence System:** Player connections are tracked under `rooms/{roomCode}/players/{uid}`. The hook uses RTDB's `.info/connected` and `onDisconnect()` to automatically mark players as offline or remove their ready state if their connection drops.
3.  **State Syncing:**
    *   The host manages settings at `rooms/{roomCode}/metadata` (Time limit, difficulty, game type).
    *   The guest uses `onValue` listeners to reflect these changes in real-time.
4.  **Match Initialization:**
    *   When both players toggle `isReady`, the host generates the puzzle parameters (seed/board) client-side.
    *   The host atomically updates `rooms/{roomCode}/state/seed` with the puzzle data and changes `metadata/status` to `'playing'`.
    *   Both clients detect the status change and route to `/pvp/{roomCode}`.
5.  **Round Management:** For multi-game formats (e.g., Best of 3), `rooms/{roomCode}/state/roundScores` tracks the current score and handles the sequence of games selected.

---

## 5. User Profile & Cognitive Data

The "Cognitive Profile" visually represents a player's aptitude across different types of logic puzzles.

### Calculation Logic
*   **Skill Weights:** Every puzzle type is mapped to specific cognitive pillars in `lib/services/user-stats.ts` (`getGameSkillWeights`). For example, *Sudoku* grants heavily to Logic (3) and Math (2), while *Shift Maze* grants to Spatial (3) and Observation (2). Speed always receives a baseline weight.
*   **Difficulty Multiplier:** XP scales dynamically. Easy = 1x, Medium = 2x, Hard = 3x, Extreme = 5x.
*   **XP Accrual:** Upon completing a match, `recordMatchResult` calculates: `Total XP = Base (Win/Loss) * Difficulty Multiplier`. This total is then distributed to the specific cognitive pillars based on the game's skill weights and incremented directly in the Firestore user document.

### Visualization
*   The profile page fetches these accumulated XP values from Firestore (`logicXP`, `mathXP`, `spatialXP`, etc.).
*   Using **Recharts** (`components/profile/skill-radar-chart.tsx`), the data is mapped onto a `RadarChart` component, plotting a polygonal shape that immediately communicates whether a player is a mathematical savant, a spatial thinker, or a well-rounded generalist.
