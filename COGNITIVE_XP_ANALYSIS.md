  # Cognitive XP Analysis

  This document provides a detailed breakdown of how the 6 Cognitive XP stats (`logicXP`, `mathXP`, `memoryXP`, `observationXP`, `speedXP`, `spatialXP`) are calculated and awarded in the Mind Games project.

  ## Overview

  The core XP calculation logic is located in the backend service file `lib/services/user-stats.ts`, primarily within the `recordMatchResult` function and its two helper functions: `getDifficultyMultiplier` and `getGameSkillWeights`. 

  The total XP for a match is calculated first, and then distributed to the specific cognitive stats based on predefined game weights.

  ## XP Formulas & Multipliers

  The calculation follows a strict linear formula without dynamic time-scaling or PvP bonuses.

  1. **Base XP Calculation:**
    - **Win:** 10 Base XP
    - **Loss:** 2 Base XP

  2. **Difficulty Multiplier:**
    - **Easy:** 1x
    - **Medium:** 2x
    - **Hard:** 3x
    - **Extreme:** 5x

  3. **Total XP Formula:**
    ```javascript
    Total XP = Base XP * Difficulty Multiplier
    ```

  4. **Specific Stat XP Formula:**
    ```javascript
    Stat XP = Game Skill Weight * Total XP
    ```

  **Notable Absences:**
  - **Time/Speed:** The `timeSpent` variable is recorded but is **not** used to calculate or modify XP (including `speedXP`).
  - **PvP:** While PvP matches are tracked separately in the user's document (`totalPvpMatches`, `pvpWins`), playing in PvP mode does **not** grant any XP multiplier or bonus over Solo mode.

  ## XP by Game (Skill Weights)

  Each game distributes the Total XP using specific weights. **Note:** `speed` always receives a default weight of `1` across all games, meaning every match contributes to `speedXP`.

  * **Sudoku, Kakuro, Futoshiki, Binairo**
    * Logic: 3
    * Math: 2
    * Observation: 1
    * Speed: 1

  * **Minesweeper, Light-up**
    * Observation: 3
    * Logic: 2
    * Speed: 1

  * **Shikaku, Tents and Trees, Queens**
    * Logic: 3
    * Spatial: 2
    * Speed: 1

  * **Water Sort, Pipes, Bridges**
    * Spatial: 3
    * Logic: 2
    * Speed: 1

  * **Shift Maze, Fog Labyrinth**
    * Spatial: 3
    * Observation: 2
    * Speed: 1

  * **Glyph Match**
    * Memory: 3
    * Observation: 2
    * Speed: 1

  * **Default (Fallback)**
    * Logic: 1
    * Observation: 1
    * Speed: 1

  ## Current Averages & Max XP

  Based on the formulas above, here is an estimate of the XP a player earns per match.

  **Minimum XP (Loss on Easy):**
  - Total XP: `2 * 1 = 2`
  - Max Stat Gain (Weight 3): `3 * 2 = 6 XP`

  **Maximum XP (Win on Extreme):**
  - Total XP: `10 * 5 = 50`
  - Max Stat Gain (Weight 3): `3 * 50 = 150 XP`
  - Example (Sudoku Extreme Win): +150 Logic XP, +100 Math XP, +50 Observation XP, +50 Speed XP.

  **Radar Chart Scaling Note:**
  In `components/profile/skill-radar-chart.tsx`, XP is converted into a 0-100 visual score using the following formula:
  ```javascript
  Score = Math.min(100, Math.floor(Math.sqrt(xp) * 10))
  ```
  This formula means that achieving exactly **100 XP** in any stat will yield a perfect 100/100 score on the radar chart (`sqrt(100) * 10 = 100`). Consequently, winning a single Extreme game (which yields up to 150 XP in a primary stat) will instantly max out that specific attribute on the player's profile graph.
