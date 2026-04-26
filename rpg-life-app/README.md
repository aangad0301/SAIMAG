# LifeQuest — Real-Life RPG (MVP scaffold)

Turn daily activities into a role-playing game. Users have stats, levels, and
quests. Completing real tasks rewards XP and stat boosts.

This folder contains a runnable MVP scaffold with three packages:

```
rpg-life-app/
├── shared/   TypeScript types + XP/leveling formulas (shared by client & server)
├── server/   Node.js + Express + Prisma (PostgreSQL) REST API
└── mobile/   Expo (React Native) app, Zustand state, React Navigation
```

The MVP is intentionally small but laid out so each piece can grow
independently: pluggable AI provider, swappable DB (Firestore variant noted
below), additional quest categories, etc.

---

## 1. Architecture

### High level

```
┌──────────────────┐    HTTPS/JSON    ┌──────────────────────────┐
│  Expo Mobile App │ ───────────────▶ │  Express API + Prisma    │
│  (Zustand store) │ ◀─────────────── │  PostgreSQL              │
└──────────────────┘                  │  (optional Firestore)    │
        │                             └──────────────┬───────────┘
        │                                            │
        ▼                                            ▼
   Apple Health /                              OpenAI / Anthropic
   Google Fit (opt-in)                         (quest generation)
```

### Mobile layout (`mobile/src/`)

| Folder        | Purpose                                                    |
| ------------- | ---------------------------------------------------------- |
| `api/`        | Thin fetch client wrapping `EXPO_PUBLIC_API_URL`           |
| `store/`      | Zustand stores (`userStore`, `questStore`)                 |
| `navigation/` | React Navigation root stack + tab navigator                |
| `screens/`    | Login, Dashboard, Quests, Profile, Achievements            |
| `components/` | `XPBar`, `StatBar`, `QuestCard`, `Avatar`                  |
| `lib/`        | Theme tokens; re-exports shared leveling formulas          |

### Server layout (`server/src/`)

| Folder         | Purpose                                                      |
| -------------- | ------------------------------------------------------------ |
| `routes/`      | `auth`, `users`, `quests`, `stats`, `achievements`           |
| `services/`    | `xp` (apply rewards), `questGenerator`, `ai` (LLM adapter)   |
| `middleware/`  | JWT auth guard                                               |
| `prisma/`      | `schema.prisma` — single source of truth for the DB          |

### State management

Zustand was chosen over Redux Toolkit for the MVP — fewer files, no
boilerplate, easy migration later. Two slices:

- `userStore`  — auth token, profile, stats, level, XP
- `questStore` — today's quests + completion mutations (optimistic update)

---

## 2. Database schema (PostgreSQL via Prisma)

See `server/prisma/schema.prisma`. Summary:

- **User** — id, email, password hash (nullable for OAuth), googleId, displayName,
  avatarTier (1..5), level, xp, createdAt
- **Stat** — userId + statKey (`HEALTH` | `INTELLIGENCE` | `DISCIPLINE` | `SOCIAL`),
  value (int). Unique on (userId, statKey).
- **Goal** — userId, category, weight (used to bias quest generation)
- **Quest** — userId, title, description, category, type (`MAIN` | `SIDE`),
  difficulty (1..5), xpReward, statRewards JSON, dueDate, status
  (`PENDING` | `COMPLETED` | `MISSED`), completedAt
- **Streak** — userId, current, longest, lastCheckIn
- **Achievement** — userId, code, unlockedAt
- **DailyChallenge** — global daily quest template id + bonus

### Why not Firestore?

Firestore works fine and is faster to ship. Trade-offs:

- ✅  Real-time sync, no server to host, generous free tier
- ❌  Harder to enforce relational invariants (stat caps, dedupe quests)

A `firestore-rules-sample.txt` is included to make swapping easier later.

---

## 3. Core API endpoints

All endpoints (except `/auth/*`) require `Authorization: Bearer <jwt>`.

| Method | Path                              | Purpose                                    |
| ------ | --------------------------------- | ------------------------------------------ |
| POST   | `/auth/register`                  | Email + password signup                    |
| POST   | `/auth/login`                     | Email + password login → JWT               |
| POST   | `/auth/google`                    | Verify Google ID token → JWT               |
| GET    | `/users/me`                       | Profile, stats, level, XP, streak          |
| PATCH  | `/users/me`                       | Update display name, goals                 |
| GET    | `/quests/today`                   | Today's generated quests                   |
| POST   | `/quests/generate`                | Force-regenerate today's quest list        |
| POST   | `/quests/:id/complete`            | Mark complete → apply XP + stat boosts     |
| POST   | `/quests/:id/skip`                | Mark missed (applies optional penalty)     |
| GET    | `/stats`                          | Current stat values                        |
| GET    | `/achievements`                   | Unlocked + locked achievement list         |
| GET    | `/ai/mission-brief`               | One-paragraph daily summary from LLM       |

---

## 4. XP, leveling, and stat formulas

All formulas live in `shared/src/leveling.ts` so the client can preview rewards
without a round-trip and the server stays authoritative.

### XP curve

Quadratic — gentle early, steeper later:

```
xpForLevel(L) = floor(50 * L^2 + 50 * L)        // XP needed to GO FROM L → L+1
totalXpToReach(L) = sum(xpForLevel(i) for i in 1..L-1)
```

| Level | XP for next | Cumulative |
| ----- | ----------: | ---------: |
| 1     | 100         | 0          |
| 2     | 300         | 100        |
| 5     | 1,500       | 2,000      |
| 10    | 5,500       | 12,750     |
| 20    | 21,000      | 73,500     |

### Quest XP reward

```
baseXp(difficulty)    = 20 * difficulty                  // d in 1..5
typeMultiplier(MAIN)  = 1.5
typeMultiplier(SIDE)  = 1.0
streakBonus(days)     = 1 + min(days, 30) * 0.02         // up to +60%
xpReward = round(baseXp * typeMultiplier * streakBonus)
```

### Stat gains

Each quest declares one or more stat rewards (e.g. `{ HEALTH: +2 }`). On
completion the server clamps each stat to `[0, 9999]`. The avatar tier is
derived from level:

```
tier = min(5, 1 + floor(level / 10))   // tiers unlock at L1, L10, L20, L30, L40
```

### Penalty (optional, configurable per user)

```
missed.xp   = -round(baseXp * 0.5)
missed.stat = -1 (only DISCIPLINE)
```

### Streaks

A streak increments by 1 for each calendar day in which **at least one main
quest** is completed. Missing a day resets to 0; the longest streak is
preserved separately.

---

## 5. AI personalization

`server/src/services/ai.ts` is a thin adapter. Default implementation reads
the user's goals, recent completion rate, and stat balance to:

1. **Generate quests** — produce 1 main + 3 side quests biased toward weakest
   stats and least-active goal categories.
2. **Adjust difficulty** — completion rate > 80% bumps difficulty by +1; < 40%
   drops by 1 (clamped 1..5).
3. **Mission brief** — single paragraph in second person summarizing today.

The adapter ships with a deterministic offline fallback so the app runs with
zero API keys. Set `OPENAI_API_KEY` (or `ANTHROPIC_API_KEY`) to enable LLM
mode.

---

## 6. Sample UI screens (in `mobile/src/screens/`)

- **DashboardScreen** — character header (avatar, level, XP bar), 4 stat
  bars, "Today's Quests" preview, mission brief.
- **QuestsScreen** — full list of today's quests grouped by Main/Side with
  one-tap complete.
- **ProfileScreen** — stats, streak, achievements grid, settings.

Visual direction: dark slate background (`#0B1020`), neon-cyan accent
(`#5EE3FF`), gold for XP (`#F4C430`), red for penalties. Typography uses
system fonts only (no asset shipping required for MVP).

---

## 7. Avatar evolution (bonus)

`Avatar.tsx` renders one of five SVG silhouettes by `tier`. Tiers:

| Tier | Levels | Visual                      |
| ---- | ------ | --------------------------- |
| 1    | 1–9    | Plain adventurer            |
| 2    | 10–19  | + cape                      |
| 3    | 20–29  | + glow aura                 |
| 4    | 30–39  | + crown                     |
| 5    | 40+    | + wings                     |

Production swap: replace the SVG composition with a sprite sheet or Lottie.

---

## 8. Monetization ideas (bonus)

1. **Freemium core** — unlimited base quests, 4 stats, manual check-ins free.
2. **LifeQuest+ ($4.99/mo)** —
   - AI-generated personalized quest packs (themed: Athlete, Scholar, Founder)
   - Custom stats beyond the 4 defaults
   - Health integrations (Apple Health / Google Fit auto-credit)
   - Premium avatar skins / animated tiers
3. **Quest Packs (one-time, $1.99–$4.99)** — themed multi-week journeys
   ("30-Day Discipline", "Marathon Prep") with dedicated badges.
4. **Friends & Guilds** — free 1:1 friends; Guilds (group leaderboards,
   shared quests) gated behind LifeQuest+.
5. **Cosmetic gems** — earned from streaks; purchasable to skip cooldowns
   on regenerating today's quests. Avoid pay-to-win on actual progression.

---

## 9. Running locally

### Server

```bash
cd server
cp .env.example .env       # set DATABASE_URL, JWT_SECRET, optional OPENAI_API_KEY
npm install
npx prisma migrate dev --name init
npm run dev                # http://localhost:4000
```

### Mobile

```bash
cd mobile
cp .env.example .env       # EXPO_PUBLIC_API_URL=http://localhost:4000
npm install
npx expo start
```

---

## 10. What's intentionally NOT in the MVP

- Push notifications (Expo Notifications stub left in `mobile/src/lib/`)
- Social/friends/guilds
- Background health-data sync (manual check-in only)
- In-app purchases (RevenueCat is the recommended add)
- Web dashboard

These are the natural next milestones; current code leaves seams for each.
