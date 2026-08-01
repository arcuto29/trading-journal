# Trading Journal by Priisma

A premium, free trading journal mobile app built with React Native + Expo. Log your trading sessions in 30 seconds, track discipline over profits, and discover AI-powered patterns connecting your health, psychology, and P&L.

**100% free. No ads. No subscriptions. No paywalls. Your data never leaves your device.**

## Screenshots

The app features 8 premium dark themes (Nebula, Midnight, Ember, Matrix, Ocean, Royal, Stealth, Blood Moon) that traders can switch between.

## Features

### Quick Journal Entry (30 seconds)
- **Pre-Session**: Sleep, mood, confidence ratings + plan check
- **Post-Session**: P&L, trade count, rule following, violations
- **Reflection**: Best decision, biggest mistake, triggers, improvements
- **Extras**: Screenshots, tags, (voice notes in Phase 2)

### AI Insights
- Sleep vs P&L correlations
- Mood vs rule-breaking patterns  
- Overconfidence detection
- Revenge trading cost analysis
- FOMO impact measurement
- Optimal trade count suggestions
- Pre-session check-in value proof

### Stats Dashboard
- Daily P&L bar chart
- Win rate tracking
- Grade distribution (A+ through F)
- Weekday performance analysis
- Calendar heatmap
- Period filtering (week/month/30D/90D/all)

### Discipline Grading System
Grades based on **discipline, not profits**:
- **A+**: Followed all rules + profitable
- **A**: Followed all rules + small loss
- **D**: Broke multiple rules or revenge traded
- **F**: Full breakdown

### 8 Premium Themes
- 🌌 Nebula (Cyan + Purple - signature Priisma)
- 🌑 Midnight (Deep Blue)
- 🔥 Ember (Orange + Gold)
- 💚 Matrix (Terminal Green)
- 🌊 Ocean (Teal + Sea Green)
- 👑 Royal (Purple + Gold)
- ⚫ Stealth (Monochrome)
- 🔴 Blood Moon (Dark Red)

### Additional Features
- Streak tracking with achievements
- 13 default trading tags + custom tags
- Screenshot attachments (up to 5/entry)
- Push notification reminders
- Weekly review generation
- CSV/JSON data export
- Offline-first (SQLite local storage)
- Biometric lock support (Phase 2)

## Tech Stack

- **Framework**: React Native + Expo (SDK 57)
- **Language**: TypeScript (strict mode)
- **Styling**: NativeWind (Tailwind CSS for React Native)
- **Database**: expo-sqlite (local, offline-first)
- **Navigation**: expo-router (file-based)
- **Animations**: react-native-reanimated
- **Charts**: react-native-svg
- **Haptics**: expo-haptics
- **Notifications**: expo-notifications
- **Storage**: @react-native-async-storage (settings)

## Getting Started

```bash
# Install dependencies
npm install

# Start development
npx expo start

# Run on iOS simulator
npx expo run:ios

# Run on Android emulator
npx expo run:android
```

## Project Structure

```
trading-journal/
├── app/                    # Expo Router screens
│   ├── (tabs)/            # Tab navigation
│   │   ├── index.tsx      # Today screen
│   │   ├── journal.tsx    # Journal timeline
│   │   ├── insights.tsx   # AI insights
│   │   ├── stats.tsx      # Stats dashboard
│   │   └── profile.tsx    # Settings & themes
│   ├── entry/
│   │   ├── new.tsx        # New entry flow
│   │   └── [id].tsx       # Entry detail
│   └── _layout.tsx        # Root layout
├── components/
│   ├── journal/           # Journal entry cards
│   ├── stats/             # Chart components
│   └── ui/                # Reusable UI components
├── lib/                   # Core logic
│   ├── database.ts        # SQLite setup
│   ├── entries.ts         # Entry CRUD
│   ├── grading.ts         # Grade calculation
│   ├── stats.ts           # Stats queries
│   ├── streaks.ts         # Streak tracking
│   ├── themes.ts          # Theme definitions
│   ├── ThemeContext.tsx    # Theme provider
│   ├── notifications.ts   # Push notifications
│   ├── tags.ts            # Tag management
│   ├── weeklyReview.ts    # Weekly review gen
│   └── export.ts          # CSV/JSON export
├── types/                 # TypeScript types
├── constants/             # App constants
└── assets/                # Icons, fonts
```

## Development Phases

- [x] **Phase 1 (MVP)**: Core journal, stats, themes, offline storage
- [ ] **Phase 2**: Apple Watch, HealthKit, Oura Ring, voice notes
- [ ] **Phase 3**: Monthly reviews, Trading Guardian integration, export
- [ ] **Phase 4**: Cloud backup, widgets, Siri shortcuts

## Privacy

- All data stored locally on device
- No analytics, no telemetry, no third-party SDKs
- No account required
- No data collection whatsoever
- Future cloud sync will be end-to-end encrypted, opt-in only

## Built by Priisma

Trading Journal is the free companion app to [Trading Guardian](https://tradingguardian.com) — the desktop discipline enforcement tool for futures traders ($50/month).

The journal provides the self-awareness. Trading Guardian provides the enforcement. Together, they make discipline automatic.

---

*Log trades in 30 seconds. See what costs you money.*
