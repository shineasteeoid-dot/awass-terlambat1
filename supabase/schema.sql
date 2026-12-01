-- ============================================================
-- SCHOOL SURVIVAL - Supabase Leaderboard Schema & RLS Policies
-- Run this script in your Supabase Project -> SQL Editor.
-- ============================================================

-- 1. Create the leaderboard table
CREATE TABLE IF NOT EXISTS public.leaderboard (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  username TEXT NOT NULL,
  score INTEGER NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),

  -- Basic data integrity constraints
  CONSTRAINT leaderboard_username_length CHECK (char_length(trim(username)) BETWEEN 1 AND 20),
  CONSTRAINT leaderboard_score_non_negative CHECK (score >= 0 AND score <= 1000000)
);

-- 2. Index for fast Top-10 descending queries
CREATE INDEX IF NOT EXISTS idx_leaderboard_score_desc
  ON public.leaderboard (score DESC, created_at ASC);

-- 3. Enable Row Level Security (RLS)
ALTER TABLE public.leaderboard ENABLE ROW LEVEL SECURITY;

-- 4. Safe Public Read Policy (anyone can view the Top 10 leaderboard)
DROP POLICY IF EXISTS "Public can read leaderboard" ON public.leaderboard;
CREATE POLICY "Public can read leaderboard"
  ON public.leaderboard
  FOR SELECT
  TO anon, authenticated
  USING (true);

-- 5. Safe Public Insert Policy (players can submit valid new scores only)
-- Note: UPDATE and DELETE are intentionally NOT granted to anon/authenticated
-- so existing scores cannot be tampered with from the frontend.
DROP POLICY IF EXISTS "Public can insert valid scores" ON public.leaderboard;
CREATE POLICY "Public can insert valid scores"
  ON public.leaderboard
  FOR INSERT
  TO anon, authenticated
  WITH CHECK (
    char_length(trim(username)) BETWEEN 1 AND 20
    AND score >= 0
    AND score <= 1000000
  );
