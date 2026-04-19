# SideQuest 🎮

Gamified life-quest web app. Get random quests, complete them, submit photo proof, climb the leaderboard.

## 🚀 Quick Start (for Claude Code)

1. **Read `PLAN.md` first** — it has the full architecture, design system, and phased build order.
2. **Set up Supabase**:
   - Create new project at supabase.com
   - SQL Editor → run `001_init.sql`
   - SQL Editor → run `002_seed.sql`
   - SQL Editor → run `003_expand_quest_pool.sql`
   - Storage → create new bucket called `quest-evidence` → set Public
   - Copy URL + anon key + service role key into `.env.local`
3. **Initialize Next.js** as described in PLAN.md Phase 1
4. **Build phases 1–9 in order** — each phase has a checklist in PLAN.md
5. **Deploy to Vercel**

## 📁 Files in This Repo

- `PLAN.md` — Master build plan. Read this first.
- `001_init.sql` — Full Postgres schema with triggers, RLS, views
- `002_seed.sql` — Starter quest seed set
- `003_expand_quest_pool.sql` — Expands the catalog to 80 approved quests
- `.env.local.example` — Environment variable template

## 🎨 Design Language

Retro 8-bit arcade. Sharp corners only. Pixel fonts (Press Start 2P + VT323). Hard-offset shadows. Neon on deep navy. **Avoid AI-slop tells:** no rounded corners, no purple gradients, no Inter font, no centered everything.

## 🔑 Key Constraint

**No authentication.** Identity is anonymous via UUID stored in `localStorage`. Users pick a handle + emoji on first visit. See PLAN.md §3 for the full identity model.
