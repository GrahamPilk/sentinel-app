# Sentinel App

The iOS app for the Sentinel ecosystem: one app where each user switches on the products they use as tabs, with Nyx over all of them. It signs in with the shared Sentinel Account (Supabase project Sentinel_main), the same login as Sentinel Code, Talos and Peppers.

Built with Expo (React Native + TypeScript), iOS only. The brand, Nyx, glossary and stack rules come from the shared `sentinel` plugin in [sentinel-core](https://github.com/GrahamPilk/sentinel-core), which `.claude/settings.json` turns on for every Claude Code session in this repo.

Current state: [STATUS.md](STATUS.md). Decisions: [docs/adr](docs/adr). Shipping: [docs/release](docs/release).

## What's in it (v2)

**Today** is a home screen of widgets: Nyx, weather, calendar, tasks, habits, and Sentinel Code, Talos Lift and Peppers when connected. Tap a widget to pop it out full screen. Hold one to edit: drag to move, the size chip to resize (strip, small, wide, large), x to remove, `+ Widget` to add. Nothing wobbles or bounces. Top right is the **Nyx chat / talk switch**.

**The dock** (tab bar) works like an iPhone dock. A new account starts with Today and Settings only. Hold any tab to edit it: drag to reorder, tap x to remove, Add for more (up to five). Today and Settings always stay.

| Tab or widget | What it shows                                                    | Data                                          |
| ------------- | ---------------------------------------------------------------- | --------------------------------------------- |
| Today         | Widgets, Nyx's line, the Nyx switch                              | everything below                              |
| Tasks, Habits | A quick list; habits with heatmaps, auto-done from Talos/Peppers | on the phone; `lift.workouts`, `peppers.rows` |
| Calendar      | Next two weeks from Google Calendar (or iPhone calendars)        | Google Calendar API on the phone, or EventKit |
| Weather       | Now, charts (temp + UV or rain), 7 days                          | Open-Meteo with rough location, no key        |
| Code          | PCs running Sentinel Code, plan, Nyx memory and history (Pro)    | `public.devices`, `my_plan()`, `public.nyx_*` |
| Lift          | Talos Lift week, streak, recovery body map                       | `lift.workouts`, `lift.workout_sets`          |
| Goals         | Money mode: savings goals by project (Settings > Fun modes)      | on the phone (AsyncStorage)                   |
| Peppers       | Peppers entries today and this week                              | `peppers.rows` (kind and time only)           |
| Settings      | Account, layout, Nyx, units, help, sign out, delete account      | `public.profiles`, `lift-delete-account`      |

**Nyx** opens as chat or voice. Chat sends the conversation plus plain facts from this phone (time, weather, tasks, habits, calendar, products) to her cloud brain, the `nyx-chat` function in Sentinel_main (source in Sentinel-Code). Voice listens, sends when you pause, reads the answer aloud and listens again; tap the orb to stop or cut in. Voice needs a development or TestFlight build: Expo Go has no speech recognition, so it offers chat there. She speaks with the iPhone's voice, with Kokoro (free and open source, a 360 MB download that then runs on the iPhone itself), or with a voice from your own ElevenLabs account (the key stays in the iPhone's keychain and can be scanned from Sentinel Code). Pick one in Settings > Nyx > Nyx's voice. See [ADR 0004](docs/adr/0004-customizable-home-and-nyx.md), [ADR 0007](docs/adr/0007-own-elevenlabs-voice.md) and [ADR 0008](docs/adr/0008-natural-voice-on-the-phone.md).

The app only reads product data, and row level security limits every read to the user's own rows.

## Getting started

Requirements: Node 22 (see `.nvmrc`) and npm. No Mac is needed: run the dev server on Windows and open the app on an iPhone with Expo Go.

```powershell
npm install                                   # first time only: installs and sets up git hooks
Copy-Item apps/mobile/.env.example apps/mobile/.env.local   # then fill in the Supabase pair
npm run phone                                 # pull main, npm ci, open in Expo Go over a tunnel
```

`npm run phone` throws away local lockfile changes, pulls main, runs `npm ci` and starts Metro in Expo Go mode over a tunnel. The tunnel matters for Google sign-in: Supabase refuses to redirect to a LAN IP, and the tunnel's `exps://….on.expo.app` address matches the `exps://**` redirect URL already set for Talos. Apple sign-in needs a development build (see [docs/release/releasing.md](docs/release/releasing.md)).

## Scripts

Run from the repo root.

| Command             | What it does                                       |
| ------------------- | -------------------------------------------------- |
| `npm run check`     | Everything CI runs: format, lint, typecheck, tests |
| `npm run phone`     | Pull main, `npm ci`, open in Expo Go via tunnel    |
| `npm run lint`      | ESLint, fails on any warning                       |
| `npm run format`    | Prettier, rewrites files                           |
| `npm run typecheck` | TypeScript in strict mode                          |
| `npm test`          | Jest                                               |

## Repo layout

```
apps/mobile/              Expo app (Expo Router, TypeScript strict)
  src/app/                Routes only. Each file re-exports a screen from a feature.
  src/features/           One folder per feature: auth, home, tabs, nyx, voice, tasks, habits, calendar, weather, preferences, code, lift, peppers, account
  src/design-system/      Brand tokens and shared UI. The only place raw hex is allowed (tokens/colors.ts).
  src/lib/                Plumbing with no UI: Supabase client, session, React Query, time, links, testing
docs/adr/                 Decisions
docs/release/             How to build, ship and list the app
```

## Code structure rules

- **Routes are thin.** Files in `src/app/` only wire a URL to a screen exported from `src/features/<feature>`.
- **Feature folders.** Each feature owns `screens/`, `components/`, `hooks/`, `api/` and `logic/` (pure, tested functions with no React or network) and exposes its public pieces through `index.ts`. Features import each other only through that `index.ts`.
- **Server data goes through React Query.** Query keys start with the feature name, such as `['code', 'devices']`.
- **Colors, spacing and type come from tokens.** `noRawHex.test.js` fails the build on raw hex anywhere else.
- **Brand rules.** Dark, flat, 1px borders, 4–6px corners, one `--nyx` accent per screen, mono for data and labels (sentinel-brand).
- **Imports use the `@/` alias** for anything under `src/`.

## Secrets and environment

- Never commit secrets. Real values live in `apps/mobile/.env.local` (git-ignored) and in EAS environment variables for builds.
- `apps/mobile/.env.example` lists every variable name with no values. Only `EXPO_PUBLIC_` variables reach the app, and only keys designed to be public may use that prefix. The Supabase service role key never goes in the app.
- Gitleaks runs in the pre-commit hook and on every PR.
