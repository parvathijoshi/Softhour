# Softhour

**A calm planner for your whole life — habits, a growing garden, budget, reading list and calendar in one soft place.**

Inspired by the *Softhour Planner* reel ([@codewithimrannn](https://www.instagram.com/reels/DhLxAIrhddp/)): one quiet dashboard, a dusk-meadow hero, and a garden that grows when you show up. Everything here — code, copy and illustrations — is original and built from scratch.

**Live app (installable PWA):** https://softhour.web.app

![Softhour in the Plum night theme](docs/preview-plum.png)

| Morning light theme | Plum night theme |
| --- | --- |
| ![Softhour in the Morning light theme](docs/preview-light.png) | Switch anytime from the top bar or **Your space** (the avatar). |

## Use it on your iPhone

1. Open **https://softhour.web.app** in **Safari** (iOS 16.4+ lets any site be added from Share).
2. Tap **Share → Add to Home Screen → Add**. The flower icon becomes a home-screen shortcut that opens full-screen, like an app.
3. First launch asks your name and lets you **Start fresh** (a clean planner for your own habits) or **Explore the sample day**.

On Android/Chrome use the install prompt or **⋮ → Install app**. On a computer, use the install icon in the address bar (Chrome/Edge) or **File → Add to Dock** (Safari 17+).

The app is an installable PWA: it keeps working offline (app shell cached by `public/sw.js`), remembers your planner on the device, and syncs when you're back online.

## Run it

```bash
npm install
npm run dev        # http://127.0.0.1:5173
```

```bash
npm run build      # type-check + production bundle in dist/
npm run preview    # serve the production build
```

No account is needed to use Softhour. Everything you write is stored in this browser's `localStorage` under `softhour.v1`, and also in Firestore's offline cache when you sign in.

## Deploy

The app is hosted on Firebase Hosting in the `softhour` project.

```bash
npm run build
firebase deploy --only hosting,firestore:rules
```

## What's inside

### Today
- **A living hero.** An illustrated meadow with your name, the date, and how many habits are in bloom. One plant in the meadow stands for each habit, and it sprouts, buds and blooms as you log progress. The sky follows the hour (morning, day, dusk, night) — or pick a mood in **Your space**.
- **Habits.** A 5-column grid of softly tinted tiles, each with a progress ring, a streak pill, a little plant, and a "done today" check. Habit kinds:
  - **Count habits** (Drink water, Sleep, Read, Walk, …) with step buttons and a detail panel. Drink water gets a measuring glass that fills as you log glasses; other habits get a bloom dial.
  - **Timer habits** (Gym / workout, Meditation, Deep work, …). Press play on a tile or in the detail panel: the timer counts down the minutes left to today's goal, keeps running while you switch tabs, can be paused (your minutes stay logged) or finished early, and auto-completes when it reaches the target. Only one timer runs at a time.
  - **Plant a new habit** with the `+` next to the progress thread — count or timer, your own target and unit.
  - A 7-day strip and streak in each habit's detail panel, plus a gentle two-step remove.
- **Life cards.** Up next from the calendar, the book on your nightstand, this month's budget, and a daily note with a five-mood check-in.

### Garden
- The garden grows when you show up: every completed habit-day is a **bloom**; days with at least one bloom count as days you showed up.
- Levels: *First seeds → Sprouting → Budding meadow → Full bloom → Wildflower sanctuary*.
- Milestones unlock decorations that appear in the meadow illustration: **evening fireflies** (4 days), **visiting butterflies** (10 blooms), a **blossom tree** (25 blooms) and **cabin lanterns** (45 blooms).
- A 14-day "showing up" strip, a card per plant with today's stage, and a level meter.

### Budget
- Month switcher, KPI stat tiles (left in budget, spent, income, safe to spend per day) and **Where it goes** — spent against each category's limit.
- Bars are single-hue meters that shift to the reserved warning/critical colours as a category nears or passes its limit, always paired with an icon and a written label ("Near limit — $63.00 left", "Over budget by $13.00"). Hover or keyboard-focus a bar for an exact readout.
- **Edit limits** changes category budgets inline; recent activity lists every entry for the month, hover to delete. Add income or expenses from the **Add transaction** dialog.
- **Connect MoneyFlo.** Tap **Connect MoneyFlo** and sign in with your MoneyFlo email and password to mirror your real household budget here — live and read-only: categories with their monthly limits and spending (in the household's base currency), income, safe-to-spend and recent activity, with the same **Me / Partner / Household** scope switch as MoneyFlo. While connected, editing limits and adding or deleting entries are hidden (those happen in MoneyFlo), and the Today **This month** card shows the same MoneyFlo numbers. **Disconnect** signs out of MoneyFlo on this browser whenever you like.

### Reading list
- **Reading now** cards with hand-styled covers, progress and "+10 pages" / "Finish" actions; **Up next** shelf with "Start reading"; **Finished** shelf. Add your own books.

### Calendar
- Month grid with event pills, today and selected-day states, a gentle sprout on days when habits bloomed, and a legend. Selecting a day shows its plans, blooms for that day, and an inline form to add an event (title, optional time for an all-day note, and a colour from six categories).

### Your space (avatar, top right)
- Change your name, switch between **Plum night** and **Morning light**, choose the sky mood.
- **Sync across devices** — create an account (email + password) or sign in to keep a private cloud copy of your planner that follows you between iPhone and computer. The status line shows *Synced*, *Syncing…*, *Offline — changes will sync…* or a sync error. Sign out at any time; your planner stays on the device.
- **Your data** — **Start fresh** clears everything and begins a clean planner; **Restore the sample day** brings back the filled-in demo. Both ask before replacing anything.

### Welcome & first run
- On a first visit, a welcome dialog asks your name and whether to **Start fresh** (no sample habits, logs, money, books or events — just your own) or **Explore the sample day**. The choice is remembered.
- On iPhone/iPad Safari, a dismissible tip explains how to add Softhour to the Home Screen.

## Notes on the details

- **Sample data** is generated relative to the day you first open the app (a six-day streak, three habits in bloom today, Drink water at 5 of 8, a populated month of budget entries, six books, a dozen calendar events). Restoring the sample day regenerates it around today.
- **Cloud sync** is local-first: every change stamps the device clock and is written to `users/{uid}` in Firestore after a short pause. On sign-in, the cloud copy is adopted when it is newer, or when this device is still untouched (fresh welcome choice, no edits, or an empty meadow) — so signing in on a new phone never overwrites real history; otherwise the device's planner is uploaded. A live listener follows changes from other devices. Cloud documents are readable and writable only by their owner (`firestore.rules`). While offline, changes queue in Firestore's persistent cache and upload when the connection returns.
- **MoneyFlo connection** — Softhour opens a second, read-only Firebase connection to the `moneyflo-household` project (see `src/firebase.ts`) using the person's own MoneyFlo sign-in. It follows `users/{uid}` → `households/{householdID}` and listens to `categories`, `budgets`, `transactions` and `members`; MoneyFlo's own security rules decide what is visible. Budget maths mirror MoneyFlo's (`personalBudgetProgress` / `householdBudgetProgress`): limits are per owner, category and month; spending counts expenses for the same owner and month in the household's base currency. Nothing is copied into Softhour's cloud — if you disconnect, only the local Firestore cache on that device is left. Amounts are shown in the household's base currency (CAD / EUR / INR).
- **Home-screen app** — `public/manifest.webmanifest` (standalone, plum theme colours, 192/512/maskable icons), `apple-touch-icon`, `apple-mobile-web-app-*` meta tags, safe-area padding for the notch and home indicator, and a service worker (`public/sw.js`) that serves the app shell offline. Google Fonts need a connection; offline the app falls back to system serif/sans.
- **Toast messages** confirm completions, garden unlocks and level-ups ("Stretch is in bloom.", "Your garden reached “Full bloom”.").
- **Motion** is gentle and respects `prefers-reduced-motion`.
- **Layout** is desktop-first (the hero, habits and detail panel fit above the fold on a laptop) and adapts down to phones, where the navigation becomes a fixed bottom bar.
- **Accessibility**: visible focus states, labelled icon buttons, dialogs close on Escape or backdrop click and are portalled to `<body>`, the calendar and habit tiles are keyboard-operable buttons.

## Tech & structure

- [React 19](https://react.dev) + TypeScript + [Vite](https://vite.dev), [lucide-react](https://lucide.dev) icons, no CSS framework.
- [Firebase](https://firebase.google.com) — Hosting, Auth (email/password) and Cloud Firestore for optional sync; Firebase web config is public client configuration.
- Fonts: [Fraunces](https://fonts.google.com/specimen/Fraunces) (display serif) and [DM Sans](https://fonts.google.com/specimen/DM+Sans) via Google Fonts, with system fallbacks.
- All illustrations (meadow, plants, glass, book covers) are hand-written SVG/CSS — no image assets. The app icon is an SVG rendered to PNG (`public/icons/`).

```
public/
  manifest.webmanifest       PWA manifest (standalone, icons, theme)
  sw.js                      app-shell service worker (offline)
  icons/                     SVG source + PNG icons (192, 512, maskable, apple-touch)
src/
  App.tsx                    shell, hash routing, toasts, welcome + install hint
  firebase.ts                Firebase app, Auth and Firestore clients
  types.ts                   data model
  state/
    planner.tsx              context store: persistence, habits, timers, garden, budget, books, calendar, notes,
                             onboarding, auth + Firestore sync
    moneyflo.tsx             read-only MoneyFlo connection: sign-in, household listeners, scope
    seed.ts                  sample day (relative to today) and the clean "start fresh" planner
  lib/
    date.ts                  date keys, formatting, sky mood + greeting
    garden.ts                progress, streaks, levels, milestones
    moneyflo.ts              MoneyFlo document normalisers and budget math for the mirror
    theme.ts                 tile, sky, book-cover and event palettes
    icons.ts                 icon maps
    money.ts                 currency formatting
  components/
    Landscape.tsx            illustrated meadow (sky, hills, pines, cabin, plants, unlocks)
    Plant.tsx                parametric plant art (seed → sprout → bud → bloom, 5 flower shapes)
    Glass.tsx                measuring glass for water
    BookCover.tsx            generated book covers
    Hero.tsx, TopBar.tsx, HabitsPanel.tsx, HabitDetail.tsx, MiniCards.tsx
    Modal.tsx, SettingsModal.tsx, WelcomeModal.tsx, InstallHint.tsx, MoneyfloStrip.tsx
  views/
    TodayView.tsx, GardenView.tsx, BudgetView.tsx, ReadingView.tsx, CalendarView.tsx
  styles/
    index.css                tokens/themes, reset, shell, shared components
    today.css                hero, habits, detail panel, mini cards
    views.css                garden, budget, reading, calendar
```

## Firebase

- Project: `softhour` — Hosting serves `dist/` at https://softhour.web.app
- Firestore database `(default)` in `nam5`; rules in [`firestore.rules`](firestore.rules): each signed-in person can read and write only `users/{uid}` (their planner payload plus sync metadata) and nothing else.
- Auth: Email/Password provider.
- Headers in [`firebase.json`](firebase.json) keep `index.html`, `sw.js` and the manifest fresh (`no-cache`) and cache hashed assets immutably.

## Design decisions worth knowing

- **Two tokens per theme** drive everything (`:root[data-theme="plum"]` and `[data-theme="light"]`); tile and sky palettes live in `src/lib/theme.ts`, so re-theming is a palette edit.
- **The habit log** is the single source of truth: `logs[habitId][YYYY-MM-DD] = amount` (glasses, pages, minutes, seconds-of-focus banked as minutes). Garden blooms, streaks, the hero count, calendar sprouts and tile states are all derived from it.
- **Budget meters** use one brand series hue per theme (`#f2a273` on plum, `#c2603a` on light — 8.15:1 and 4.11:1 on their card surfaces), the fixed status colours `#fbb315` (warning) and `#dc3c3d` (critical) for near/over-limit states, and a track that is a lighter step of the current hue. Values never rely on colour alone: every row prints its figures and status words.
- **Sync is last-write-wins per planner** keyed on a client timestamp stored beside the data (`softhour.sync.v1`): simple, predictable, and good for one person across a phone and a laptop. Restoring the sample day or starting fresh is a normal change and syncs like any other.
