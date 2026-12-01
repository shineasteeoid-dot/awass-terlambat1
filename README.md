# awass-terlambat

## SCHOOL SURVIVAL — 2D School Catching Arcade Game

A responsive HTML5 Canvas pixel-art arcade game where you control a student dodging trouble and catching useful school supplies!

## Controls
- **Desktop:** `Arrow Left` / `Arrow Right` or `A` / `D` to move · `P` or `Escape` to Pause/Resume
- **Mobile / Touch:** Touch & drag anywhere on the game screen

## Gameplay Rules
- **Start with 3 lives**
- **Good Items (Catch to score):**
  - Pencil: `+5` points
  - Golden Star: `+10` points
  - Lunch Snack: `+15` points
  - A+ Report Card: `+20` points
- **Bad Items (Avoid!):**
  - Homework Book: `-1` life
  - Late Bell: `-1` life
  - Broken Test Paper: `-1` life
- **Missing a good item** costs `1` life. **Missing a bad item** has no penalty.
- Falling speed and spawn rate increase progressively as your score climbs.

## Supabase Online Leaderboard Setup
1. Create a free project at [supabase.com](https://supabase.com).
2. Open the **SQL Editor** in your Supabase dashboard and run [`supabase/schema.sql`](supabase/schema.sql). This creates the `leaderboard` table (`id`, `username`, `score`, `created_at`) and enables safe Row Level Security (`RLS`) policies (`SELECT` and validated `INSERT` for `anon`, no `UPDATE`/`DELETE`, never exposing `service_role`).
3. Copy your **Project URL** and **`anon` public key** from *Project Settings → API*.
4. Either:
   - Paste them into `js/config.js` under `CONFIG.SUPABASE.URL` and `CONFIG.SUPABASE.ANON_KEY`, **or**
   - Click the **Leaderboard → ⚙** button inside the game to enter them directly, **or**
   - Set `SUPABASE_URL` and `SUPABASE_ANON_KEY` in **Vercel Project Settings → Environment Variables** (served safely via `/api/config`).
5. If Supabase is not configured or offline, the game gracefully falls back to a local `localStorage` leaderboard.

## Deploy to Vercel
This project is pre-configured (`vercel.json`, `.vercelignore`, `api/config.js`) for direct zero-build deployment on [Vercel](https://vercel.com):
1. Import the GitHub repository in Vercel.
2. Keep Framework Preset as **Other** (no build command needed; root directory `.`).
3. *(Optional)* Add `SUPABASE_URL` and `SUPABASE_ANON_KEY` in **Environment Variables** to enable the global leaderboard automatically.
4. Click **Deploy**.
