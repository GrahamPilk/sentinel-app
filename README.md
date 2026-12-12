# Sentinel App

The iOS app for the Sentinel ecosystem: one app where each user switches on the products they use as tabs, with Nyx over all of them. It signs in with the shared Sentinel Account (Supabase project Sentinel_main), the same login as Sentinel Code, Talos and Peppers.

Built with Expo (React Native + TypeScript), iOS only. The brand, Nyx, glossary and stack rules come from the shared `sentinel` plugin in [sentinel-core](https://github.com/GrahamPilk/sentinel-core), which `.claude/settings.json` turns on for every Claude Code session in this repo.

Current state: [STATUS.md](STATUS.md). Decisions: [docs/adr](docs/adr). Shipping: [docs/release](docs/release).

## v1 tabs

| Tab     | What it shows                                                                         | Reads                                            |
| ------- | ------------------------------------------------------------------------------------- | ------------------------------------------------ |
| Today   | The Life Dashboard v0: Nyx's line for today, PCs online, training week, Peppers today | everything below                                 |
| Code    | Your PCs running Sentinel Code, your plan, Nyx's memory and history (Pro)             | `public.devices`, `my_plan()`, `public.nyx_*`    |
| Lift    | Talos Lift: sessions and time this week, week streak, recent workouts                 | `lift.workouts`                                  |
| Peppers | Peppers Coaching: entries today and this week, by kind                                | `peppers.rows` (kind and time only)              |
| You     | Account, plan, pick your tabs, support, sign out, delete account                      | `public.profiles`, `lift-delete-account` (scope) |

The app only reads in v1, and row level security limits every read to the user's own rows. A product tab hides itself while its schema isn't reachable.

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
  src/features/           One folder per feature: auth, tabs, today, code, lift, peppers, account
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
