-- ============================================================
-- MIND GAMES — Supabase SQL Schema
-- Run this in: Supabase Dashboard → SQL Editor → New Query
-- ============================================================

-- ──────────────────────────────────────────────────────────
-- 1. USERS (profiles)
--    Mirrors auth.users. Populated by trigger on sign-up.
-- ──────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS public.users (
  id            UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email         TEXT NOT NULL,
  display_name  TEXT,
  avatar_url    TEXT,

  last_login    TIMESTAMPTZ,
  created_at    TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Auto-create a profile row whenever a new user signs up
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER SET search_path = public
AS $$
BEGIN
  INSERT INTO public.users (id, email, display_name, avatar_url)
  VALUES (
    NEW.id,
    NEW.email,
    COALESCE(NEW.raw_user_meta_data->>'full_name', split_part(NEW.email, '@', 1)),
    NEW.raw_user_meta_data->>'avatar_url'
  )
  ON CONFLICT (id) DO NOTHING;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE PROCEDURE public.handle_new_user();

-- ──────────────────────────────────────────────────────────
-- 2. PUZZLES
--    Pre-generated puzzle definitions (Hard / Extreme levels
--    are stored here; Easy / Medium can be generated client-side).
-- ──────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS public.puzzles (
  id           UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  game_type    TEXT NOT NULL,                        -- 'sudoku' | 'minesweeper' | etc.
  difficulty   TEXT NOT NULL CHECK (difficulty IN ('Easy','Medium','Hard','Extreme')),
  puzzle_data  JSONB NOT NULL,                       -- Initial board state
  solution     JSONB NOT NULL,                       -- Solved board (for validation)
  created_at   TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS puzzles_game_difficulty_idx ON public.puzzles (game_type, difficulty);

-- ──────────────────────────────────────────────────────────
-- 3. GAME_SESSIONS
--    Stores incomplete solo game states for auto-save/resume.
-- ──────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS public.game_sessions (
  id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id       UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  game_type     TEXT NOT NULL,
  difficulty    TEXT NOT NULL CHECK (difficulty IN ('Easy','Medium','Hard','Extreme')),
  puzzle_id     UUID REFERENCES public.puzzles(id),   -- NULL = client-generated puzzle
  current_state JSONB NOT NULL DEFAULT '[]',           -- Array of move events
  time_elapsed  INTEGER NOT NULL DEFAULT 0,            -- Seconds elapsed
  is_completed  BOOLEAN NOT NULL DEFAULT FALSE,
  personal_best INTEGER,                               -- Best completion time in seconds
  created_at    TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at    TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Keep updated_at fresh automatically
CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS TRIGGER LANGUAGE plpgsql AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS game_sessions_updated_at ON public.game_sessions;
CREATE TRIGGER game_sessions_updated_at
  BEFORE UPDATE ON public.game_sessions
  FOR EACH ROW EXECUTE PROCEDURE public.set_updated_at();

CREATE INDEX IF NOT EXISTS game_sessions_user_idx ON public.game_sessions (user_id, is_completed);

-- ──────────────────────────────────────────────────────────
-- 4. PVP_MATCHES
--    Stores PvP history, room status, and results.
-- ──────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS public.pvp_matches (
  id           UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  player_1     UUID NOT NULL REFERENCES public.users(id),
  player_2     UUID REFERENCES public.users(id),      -- NULL while waiting for opponent
  match_type   TEXT NOT NULL DEFAULT 'custom'
                 CHECK (match_type IN ('custom')),
  game_type    TEXT NOT NULL,
  difficulty   TEXT NOT NULL CHECK (difficulty IN ('Easy','Medium','Hard','Extreme')),
  puzzle_id    UUID REFERENCES public.puzzles(id),
  room_code    TEXT UNIQUE,                           -- 6-char code for custom rooms
  status       TEXT NOT NULL DEFAULT 'waiting'
                 CHECK (status IN ('waiting','playing','finished','draw')),
  winner_id    UUID REFERENCES public.users(id),
  round_scores JSONB NOT NULL DEFAULT '{}',            -- { "player1": 0, "player2": 0 }
  board_state  JSONB,                                 -- { puzzle, solution }
  started_at   TIMESTAMPTZ,
  created_at   TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  finished_at  TIMESTAMPTZ
);

CREATE INDEX IF NOT EXISTS pvp_matches_player1_idx ON public.pvp_matches (player_1);
CREATE INDEX IF NOT EXISTS pvp_matches_player2_idx ON public.pvp_matches (player_2);
CREATE INDEX IF NOT EXISTS pvp_matches_room_code_idx ON public.pvp_matches (room_code) WHERE room_code IS NOT NULL;

-- ============================================================
-- ROW LEVEL SECURITY
-- ============================================================

-- Enable RLS on all tables
ALTER TABLE public.users         ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.puzzles       ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.game_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.pvp_matches   ENABLE ROW LEVEL SECURITY;

-- ── users ────────────────────────────────────────────────
-- Anyone can read profiles (leaderboard, opponent info)
CREATE POLICY "Users are publicly readable"
  ON public.users FOR SELECT
  USING (TRUE);

-- Only the owner can update their own profile
CREATE POLICY "Users can update their own profile"
  ON public.users FOR UPDATE
  USING (auth.uid() = id)
  WITH CHECK (auth.uid() = id);

-- ── puzzles ──────────────────────────────────────────────
-- Puzzles are publicly readable (no auth needed to load a board)
CREATE POLICY "Puzzles are publicly readable"
  ON public.puzzles FOR SELECT
  USING (TRUE);

-- ── game_sessions ────────────────────────────────────────
-- Users can only see their own sessions
CREATE POLICY "Users can read their own sessions"
  ON public.game_sessions FOR SELECT
  USING (auth.uid() = user_id);

-- Users can insert their own sessions
CREATE POLICY "Users can create their own sessions"
  ON public.game_sessions FOR INSERT
  WITH CHECK (auth.uid() = user_id);

-- Users can update (auto-save) their own sessions
CREATE POLICY "Users can update their own sessions"
  ON public.game_sessions FOR UPDATE
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- ── pvp_matches ──────────────────────────────────────────
-- Players can read matches they are a participant of
CREATE POLICY "Players can read their own matches"
  ON public.pvp_matches FOR SELECT
  USING (auth.uid() = player_1 OR auth.uid() = player_2);

-- Waiting room: any authenticated user can read open matches for matchmaking
CREATE POLICY "Authenticated users can see waiting matches"
  ON public.pvp_matches FOR SELECT
  USING (auth.role() = 'authenticated' AND status = 'waiting');

-- Only player_1 (host) can create a match
CREATE POLICY "Authenticated users can create matches"
  ON public.pvp_matches FOR INSERT
  WITH CHECK (auth.uid() = player_1);

-- Both players can update their own match (e.g. updating status, winner)
CREATE POLICY "Players can update their own matches"
  ON public.pvp_matches FOR UPDATE
  USING (auth.uid() = player_1 OR auth.uid() = player_2);
