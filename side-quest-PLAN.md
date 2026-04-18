# 🎮 Side Quest Generator — Build Plan

> **Project name (working):** SideQuest
> **Inspired by:** mylifeisboringandiwanttodoasidequestbutdontknowwhattodo.com
> **Goal:** A gamified life-quest web app where users get random "side quests" to do in real life, submit photo proof, vote on each other's completions, and climb an XP leaderboard.
> **MVP scope:** No authentication required. Anyone can browse, generate quests, submit completions, and vote. Identity is handled via a lightweight anonymous-username system stored in `localStorage`.

---

## 0. TL;DR for Claude Code

You are building a **Next.js 14 (App Router) + TypeScript + Tailwind + Supabase** web app. Aesthetic is **retro 8-bit arcade** — pixel fonts, chunky borders, neon colors, no rounded corners, hard-offset shadows. Build it in the **phases below in order**. The full Supabase SQL is in `migrations/001_init.sql`. After Phase 1, run the seed script to populate quests. Don't add auth — use a `localStorage`-based anonymous handle system instead. Deploy target is Vercel.

---

## 1. What We're Building

A gamified life-quest app with this core loop:

1. **Quest Generator (homepage)** → Random quest card appears with title, description, difficulty, category, XP reward. User taps NEXT/REFRESH for another, or filters by difficulty (Easy/Medium/Hard) and category (Mental/Creative/Adventure/Social/Physical).
2. **Save Quest** → Stored in browser `localStorage` (no login).
3. **Submit a Quest** → Anyone can propose new quests; they enter a "pending" pool until upvoted into the main pool.
4. **Submit Completion** → Upload a photo as proof, attach to a quest.
5. **Community Feed** → Browse all completions, vote "LEGIT?" or "SUS", comment.
6. **Leaderboard** → Top users by XP earned (XP only credited after ≥5 LEGIT votes).
7. **Identity** → On first visit, user picks a pixelated username + avatar emoji. Stored in `localStorage` + a `users` table keyed by a UUID also in `localStorage`.

---

## 2. Tech Stack

| Layer | Choice | Notes |
|---|---|---|
| Framework | **Next.js 14 (App Router) + TypeScript** | SSR + RSC for SEO and speed |
| Styling | **Tailwind CSS 3.4** + custom pixel fonts | `Press Start 2P`, `VT323` from Google Fonts |
| UI Primitives | **shadcn/ui** (restyled pixelated) | Just the headless primitives, restyled |
| Backend | **Supabase** (Postgres + Storage + Realtime) | No Supabase Auth — see identity model below |
| File uploads | Supabase Storage bucket `quest-evidence` | Public read, anon write with size limit |
| State management | React Server Components + `zustand` for client state | Keep it minimal |
| Deployment | **Vercel** | One-click |
| Analytics | Vercel Analytics (free tier) | Optional |

**Why no Supabase Auth?** User asked to keep it open to all. We use a UUID stored in `localStorage` as a pseudo-identity. Trade-off: users lose their identity if they clear browser data. That's acceptable for an MVP.

---

## 3. Identity Model (No-Auth)

```ts
// On first visit to the app:
// 1. Check localStorage for `sq_user_id`
// 2. If missing: generate UUID v4, prompt user for handle + emoji avatar
// 3. POST /api/users to create the row
// 4. Store { id, handle, emoji } in localStorage

// On every API call:
// Send `x-user-id: <uuid>` header
// Server validates the UUID exists in `users` table
```

**Anti-abuse:**
- Rate-limit votes/submissions per `user_id` AND per IP (use Vercel Edge middleware)
- One vote per `(user_id, completion_id)` enforced by composite PK
- Profanity filter on usernames (use `bad-words` npm package)

---

## 4. Database Schema

Full SQL in `migrations/001_init.sql`. Summary:

```
users           — anonymous identities (id, handle, emoji, total_xp, created_at)
quests          — quest templates (title, desc, difficulty, category, xp_reward, status)
saved_quests    — handled in localStorage only (no DB table needed for MVP)
completions     — user submissions with photo evidence
completion_votes — LEGIT/SUS votes
quest_votes     — upvotes on submitted quests (to promote pending → approved)
comments        — comments on completions
```

Row-Level Security (RLS) is enabled but with permissive policies since we have no auth. Server-side API routes do the validation.

---

## 5. File Structure

```
sidequest/
├── app/
│   ├── layout.tsx                  # Root layout, fonts, providers
│   ├── page.tsx                    # Quest Generator (home)
│   ├── feed/page.tsx               # Community Feed
│   ├── leaderboard/page.tsx        # Leaderboard
│   ├── submit/page.tsx             # Submit a Quest form
│   ├── quest/[id]/page.tsx         # Quest detail + completion submission
│   ├── profile/[handle]/page.tsx   # User profile
│   ├── api/
│   │   ├── users/route.ts          # POST create user
│   │   ├── quests/
│   │   │   ├── route.ts            # GET list, POST submit
│   │   │   ├── random/route.ts     # GET random quest with filters
│   │   │   └── [id]/vote/route.ts  # POST vote on submitted quest
│   │   ├── completions/
│   │   │   ├── route.ts            # GET feed, POST submit
│   │   │   ├── [id]/vote/route.ts  # POST LEGIT/SUS vote
│   │   │   └── [id]/comments/route.ts
│   │   └── upload/route.ts         # POST photo to Supabase Storage
├── components/
│   ├── quest/
│   │   ├── QuestCard.tsx           # The hero card
│   │   ├── DifficultyFilter.tsx
│   │   ├── CategoryFilter.tsx
│   │   └── ArrowControls.tsx       # D-pad style controls
│   ├── feed/
│   │   ├── CompletionCard.tsx
│   │   ├── VoteButtons.tsx
│   │   └── FeedFilters.tsx
│   ├── leaderboard/
│   │   ├── LeaderboardRow.tsx
│   │   └── TopThreePodium.tsx
│   ├── shared/
│   │   ├── PixelButton.tsx
│   │   ├── XPBadge.tsx
│   │   ├── DifficultyBadge.tsx
│   │   ├── CategoryBadge.tsx
│   │   ├── PixelDialog.tsx
│   │   └── Header.tsx
│   └── onboarding/
│       └── HandlePrompt.tsx        # First-visit username modal
├── lib/
│   ├── supabase.ts                 # Server + browser clients
│   ├── identity.ts                 # localStorage helpers
│   ├── xp.ts                       # XP calculation logic
│   ├── api.ts                      # Typed fetch wrappers
│   └── types.ts                    # Shared TypeScript types
├── hooks/
│   ├── useUser.ts                  # Returns { id, handle, emoji } from localStorage
│   ├── useSavedQuests.ts           # localStorage-backed
│   └── useRandomQuest.ts
├── store/
│   └── filters.ts                  # zustand store for filter state
├── public/
│   ├── fonts/                      # Self-hosted pixel fonts (optional)
│   └── sounds/                     # 8-bit SFX (click, level-up, fail)
├── styles/
│   └── globals.css                 # Tailwind + custom CSS variables
├── migrations/
│   ├── 001_init.sql                # Full schema
│   └── 002_seed.sql                # Starter quests
├── tailwind.config.ts
├── next.config.js
├── .env.local.example
└── README.md
```

---

## 6. Routes & Pages

| Route | Renders | API calls |
|---|---|---|
| `/` | Hero quest card with filters, leaderboard preview, feed preview | `GET /api/quests/random?difficulty=&category=` |
| `/feed` | Full community feed, filterable | `GET /api/completions?sort=newest&category=` |
| `/leaderboard` | Top 100 users by total_xp | `GET /api/users?sort=xp&limit=100` |
| `/submit` | Form to propose a new quest | `POST /api/quests` |
| `/quest/[id]` | Quest detail + "I did this!" button → upload form | `GET /api/quests/[id]`, `POST /api/completions` |
| `/profile/[handle]` | User's completions, total XP, badges | `GET /api/users?handle=` |

---

## 7. Component Specs

### `<QuestCard />`
The hero of the homepage. Pixelated bordered card with:
- Difficulty badge (top-left, color-coded)
- Category badge (top-right, with emoji icon)
- Title (Press Start 2P, large)
- Description (VT323, body)
- XP reward (large, glowing yellow)
- "SEE RULES & PROOF" expandable
- "SAVE QUEST" button
- Submitter handle below

### `<ArrowControls />`
4-direction D-pad style controls:
- ▲ ▼ → cycle difficulty
- ◀ ▶ → previous/next quest
- Center button → REFRESH (random)

### `<CompletionCard />`
Feed card with:
- User avatar (emoji in pixel circle) + handle
- XP earned chip
- Difficulty + category badges
- Quest title (clickable → quest detail)
- Quest description
- Photo (clickable → lightbox)
- "LEGIT?" button (counter) + "SUS" button (counter)
- Comment count + share button
- Time ago ("3d ago")

### `<PixelButton />`
```tsx
// Variants: 'primary' | 'secondary' | 'danger' | 'ghost'
// Sharp corners, 4px solid border, 4px-offset shadow (no blur)
// On hover: shadow shrinks to 2px (button "presses down")
// On click: shadow → 0px
```

### `<HandlePrompt />`
Modal on first visit:
- Pick an emoji avatar (grid of 24 options: 🎮 🚀 🦊 🐉 ⚔️ 🎯 etc.)
- Type a handle (3–20 chars, alphanumeric + underscore)
- Profanity-checked client-side
- "ENTER THE GAME" button

---

## 8. Design System

### Color Tokens (CSS variables)
```css
:root {
  --bg: #0a0e27;            /* Deep navy background */
  --surface: #151a3d;        /* Card backgrounds */
  --surface-2: #1f2554;      /* Elevated surface */
  --border: #2d3675;         /* Default border */

  --text: #ffffff;
  --text-muted: #8a92c4;

  --accent-yellow: #FFD700;  /* XP, primary CTA */
  --accent-cyan: #00FFFF;    /* Interactive accents */
  --accent-pink: #FF00FF;    /* Highlights, success */
  --accent-green: #4ADE80;   /* Easy / verified */

  --easy: #4ADE80;
  --medium: #FBBF24;
  --hard: #EF4444;

  --shadow-offset: 4px;
}
```

### Typography
```css
.font-display { font-family: 'Press Start 2P', monospace; }  /* Headings */
.font-body    { font-family: 'VT323', monospace; }           /* Body */
.font-mono    { font-family: 'JetBrains Mono', monospace; }  /* Numbers */
```

### Borders & Shadows
- **No border radius anywhere** — sharp corners only
- Borders: 2px (small) or 4px (cards) solid
- Shadows: `box-shadow: 4px 4px 0 0 var(--border);` (hard offset, no blur)
- On hover: shadow shrinks; on active: shadow → 0

### Animation
- Quest card transitions: slide-out + slide-in (300ms ease-out)
- XP gain: number tick animation + screen flash (cyan)
- Vote success: button shake + emoji burst (use `framer-motion`)

### Sound (optional, off by default with toggle)
- `click.mp3` — UI click
- `next.mp3` — quest swap
- `levelup.mp3` — XP awarded
- `fail.mp3` — error toast

---

## 9. XP & Game Logic

### XP awarded by difficulty (when quest is created)
| Difficulty | Range |
|---|---|
| Easy | 10 – 500 XP |
| Medium | 500 – 2,000 XP |
| Hard | 2,000 – 10,000 XP |

When a user submits a quest, XP is auto-suggested based on difficulty (random within range), but they can adjust within bounds.

### Completion verification flow
```
1. User submits completion with photo  → status: 'pending'
2. Other users vote LEGIT or SUS
3. When legit_votes >= 5 AND legit_votes / (legit_votes + sus_votes) >= 0.7
   → status: 'verified'
   → users.total_xp += quests.xp_reward (via Postgres trigger)
4. If sus_votes > legit_votes after 10 total votes
   → status: 'rejected'
   → no XP awarded
```

### Quest promotion flow
```
1. User submits a quest         → status: 'pending'
2. Other users upvote it
3. When upvotes >= 10           → status: 'approved'
                                → enters generator pool
```

### Random quest algorithm
```sql
SELECT * FROM quests
WHERE status = 'approved'
  AND ($1::text IS NULL OR difficulty = $1)
  AND ($2::text IS NULL OR category = $2)
ORDER BY random()
LIMIT 1;
```

For variety, optionally weight by `1 / (times_shown + 1)` — track in a separate counter.

---

## 10. API Contracts

All API routes return JSON. Errors use `{ error: string, code: string }` shape.

### `POST /api/users`
```ts
Request: { handle: string, emoji: string }
Response: { id: string, handle: string, emoji: string }
Errors: HANDLE_TAKEN, INVALID_HANDLE, PROFANITY
```

### `GET /api/quests/random?difficulty=easy&category=mental`
```ts
Response: { quest: Quest } | { quest: null }
```

### `POST /api/quests`
```ts
Headers: { 'x-user-id': string }
Request: { title, description, difficulty, category, xp_reward, rules?, proof_required? }
Response: { quest: Quest }
```

### `POST /api/completions`
```ts
Headers: { 'x-user-id': string }
Request: { quest_id, evidence_urls: string[], caption?: string }
Response: { completion: Completion }
```

### `POST /api/completions/[id]/vote`
```ts
Headers: { 'x-user-id': string }
Request: { vote: 'legit' | 'sus' }
Response: { legit_votes: number, sus_votes: number, status: string }
```

### `POST /api/upload`
```ts
Request: multipart/form-data with `file` field (max 5MB, jpg/png/webp)
Response: { url: string, path: string }
```

---

## 11. Build Phases (Execute in order)

### **Phase 1 — Foundation** (1–2h)
- [ ] `npx create-next-app@latest sidequest --typescript --tailwind --app --src-dir=false --import-alias "@/*"`
- [ ] Install deps: `pnpm add @supabase/supabase-js zustand framer-motion bad-words date-fns lucide-react clsx tailwind-merge`
- [ ] Install dev deps: `pnpm add -D @types/bad-words`
- [ ] Set up shadcn/ui: `pnpm dlx shadcn@latest init` → choose New York style, neutral, CSS variables
- [ ] Add components: `pnpm dlx shadcn@latest add dialog button toast input textarea select`
- [ ] Add Google Fonts via `next/font` in `app/layout.tsx`: Press Start 2P, VT323
- [ ] Configure Tailwind with the color tokens from §8
- [ ] Create `.env.local` with Supabase keys (template in `.env.local.example`)

### **Phase 2 — Database** (30 min)
- [ ] Create new Supabase project
- [ ] Create Storage bucket `quest-evidence` (public)
- [ ] Run `migrations/001_init.sql` in Supabase SQL editor
- [ ] Run `migrations/002_seed.sql` to load 50 starter quests
- [ ] Create `lib/supabase.ts` with browser + server clients
- [ ] Create `lib/types.ts` with TypeScript interfaces matching schema

### **Phase 3 — Identity & Layout** (1h)
- [ ] Build `<Header />` with logo, nav (HOME, FEED, LEADERBOARD, SUBMIT)
- [ ] Build `<HandlePrompt />` modal
- [ ] Build `lib/identity.ts` (localStorage helpers + `useUser()` hook)
- [ ] Build `POST /api/users` route with profanity check
- [ ] Wire up first-visit detection in root layout

### **Phase 4 — Quest Generator (Core Loop)** (2–3h)
- [ ] Build `<PixelButton />`, `<DifficultyBadge />`, `<CategoryBadge />`, `<XPBadge />`
- [ ] Build `<QuestCard />` (the hero component)
- [ ] Build `<DifficultyFilter />`, `<CategoryFilter />`, `<ArrowControls />`
- [ ] Build `GET /api/quests/random` route
- [ ] Wire homepage with filters + animation between quests (framer-motion)
- [ ] Wire SAVE QUEST → localStorage

### **Phase 5 — Submit Flows** (2h)
- [ ] Build `/submit` page with `<SubmitQuestForm />`
- [ ] Build `POST /api/quests` route
- [ ] Build `/quest/[id]` detail page
- [ ] Build photo upload component (`<PhotoUpload />` with preview, compression)
- [ ] Build `POST /api/upload` route → Supabase Storage
- [ ] Build `POST /api/completions` route

### **Phase 6 — Community Feed** (2h)
- [ ] Build `<CompletionCard />` with photo lightbox
- [ ] Build `<FeedFilters />` (sort: random/newest/trending; category tabs)
- [ ] Build `/feed` page with infinite scroll (or "LOAD MORE" button)
- [ ] Build `<VoteButtons />` (LEGIT/SUS)
- [ ] Build `POST /api/completions/[id]/vote` route
- [ ] Add Postgres trigger to auto-award XP at 5+ legit votes

### **Phase 7 — Leaderboard & Profiles** (1h)
- [ ] Build `<LeaderboardRow />` and `<TopThreePodium />`
- [ ] Build `/leaderboard` page (top 100)
- [ ] Build `/profile/[handle]` page (completed quests, total XP)
- [ ] Add leaderboard preview on homepage (top 10)
- [ ] Add feed preview on homepage (latest 5)

### **Phase 8 — Polish** (1–2h)
- [ ] Mobile responsive pass (test at 375px, 768px, 1280px)
- [ ] Loading states (pixel-art spinner)
- [ ] Empty states (when no quests match filters)
- [ ] Toast notifications (`<PixelToast />`)
- [ ] Sound toggle in header (saves to localStorage)
- [ ] Add OG meta tags + favicon (pixel art)
- [ ] Vercel Analytics
- [ ] Rate limiting middleware (Vercel Edge)

### **Phase 9 — Deploy** (30 min)
- [ ] Push to GitHub
- [ ] Connect to Vercel
- [ ] Add env vars
- [ ] Deploy
- [ ] Smoke test all flows in production
- [ ] Hand off URL to user

---

## 12. Environment Variables

```bash
# .env.local.example
NEXT_PUBLIC_SUPABASE_URL=https://xxxxxxxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJ...
SUPABASE_SERVICE_ROLE_KEY=eyJ...   # Server-only, never expose
NEXT_PUBLIC_SITE_URL=http://localhost:3000
```

---

## 13. Avoid These "AI-Slop" Tells

When designing:
- ❌ Excessive centered layouts → ✅ asymmetric, comic-book grid
- ❌ Purple/pink gradients → ✅ flat neon on deep navy
- ❌ Rounded corners everywhere → ✅ **sharp corners, no exceptions**
- ❌ Inter / system-ui fonts → ✅ Press Start 2P + VT323
- ❌ Generic placeholder copy → ✅ playful, in-character ("WIMPED OUT? TRY EASY MODE.")
- ❌ Soft drop shadows → ✅ hard offset shadows (no blur)

---

## 14. Out of Scope (V2 ideas)

- Auth (Google OAuth via Supabase Auth) — for users who want to keep identity across devices
- Follow system + activity feed
- Daily/weekly quest challenges
- Streak tracking
- Achievement badges (e.g., "10 EASY quests in a week")
- Quest collections / themed packs
- Mobile app (React Native)
- Anti-bot CAPTCHA on submissions

---

## 15. Definition of Done

- ✅ Anyone can land on the site, get a random quest, and feel the arcade vibe
- ✅ Anyone can pick a handle and start submitting quests + completions
- ✅ Photo uploads work end-to-end
- ✅ Voting awards XP and surfaces on leaderboard
- ✅ Mobile + desktop both look intentional, not generic
- ✅ Deployed to Vercel with custom domain (or `*.vercel.app`)
- ✅ Lighthouse score ≥ 90 on Performance, Accessibility, Best Practices

Hand back the live URL + GitHub repo link. Done.
