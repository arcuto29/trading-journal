# Trading Journal by Priisma

Premium desktop trading journal for futures and day traders. Same stack as Trading Guardian.

Log your sessions in 30 seconds. Track discipline over profits. Discover AI-powered patterns in your health, psychology, and P&L.

**100% free. No ads. No cloud. No account. Your data never leaves your machine.**

## Stack

- **Electron** — Desktop shell (Windows + Mac + Linux)
- **Vite** — Lightning-fast dev server and bundler
- **React 18** — UI framework
- **TypeScript** — Type safety throughout
- **Tailwind CSS** — Utility-first styling with custom dark theme
- **better-sqlite3** — Local database (no server needed)
- **Zustand** — Lightweight state management
- **Framer Motion** — Premium animations
- **Recharts** — Data visualization
- **Lucide** — Icon system

## Features

- **30-second journal entries** — 4-step modal (Pre-Session → Post-Session → Reflection → Tags)
- **Discipline grading** — A+ through F based on rule-following, not just P&L
- **AI Insights engine** — Discovers patterns (sleep vs P&L, mood vs rules, overconfidence, revenge cost, FOMO impact, trade count optimization)
- **Stats dashboard** — Daily P&L bars, grade distribution, weekday performance, calendar heatmap
- **Journal timeline** — Filterable/searchable history with detailed entry view
- **Streak tracking** — Gamified consistency
- **CSV/JSON export** — Take your data anywhere
- **Trading Guardian connection** — Optional pairing with desktop discipline app (coming soon)
- **Zero infrastructure** — All local, offline-first, no hosting costs

## Development

```bash
npm install
npm run dev
```

## Build

```bash
npm run build
```

Outputs to `release/` directory for your platform.

## Project Structure

```
electron/           # Main process (Electron)
  main.ts           # Window creation, IPC handlers
  preload.ts        # Context bridge (renderer ↔ main)
  database.ts       # SQLite setup + migrations

src/                # Renderer process (React)
  App.tsx           # Root component
  main.tsx          # Entry point
  screens/          # Full-page views
    Dashboard.tsx   # Today view + quick stats
    Journal.tsx     # Timeline with filters
    LogSession.tsx  # 4-step entry modal
    EntryDetail.tsx # Full entry view
    Stats.tsx       # Charts + calendar heatmap
    Insights.tsx    # AI pattern engine
    Settings.tsx    # Export, streaks, TG connection
  components/       # Shared components
    Sidebar.tsx     # Navigation
    TitleBar.tsx    # Custom window controls
  lib/              # Core logic
    db.ts           # IPC database wrapper
    entries.ts      # CRUD operations
    grading.ts      # A+ through F calculation
    stats.ts        # Stat queries
    insights.ts     # Pattern detection
    export.ts       # CSV/JSON generation
  stores/           # Zustand state
  types/            # TypeScript definitions
```

## Privacy

- All data stored locally in SQLite
- No network requests ever
- No analytics, no telemetry
- No account required
- Clear philosophy: your data is yours

## Built by Priisma

Trading Journal is the free companion to [Trading Guardian](https://tradeguardianapp.com) — the desktop discipline enforcement tool for funded futures traders.

The journal provides self-awareness. Trading Guardian provides enforcement. Together: automatic discipline.
