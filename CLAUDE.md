# Sentinel App: notes for Claude

Read `README.md` first. Its structure rules and secrets rules are strict; follow them exactly and do not invent a parallel pattern.

- Run `npm run check` from the repo root before calling any change done.
- Add Expo packages with `npx expo install <pkg>` from `apps/mobile`, never a bare `npm install`, so versions match the SDK. Expo-specific guidance is in `apps/mobile/AGENTS.md`.
- iOS only. Do not add Android config or assets.
- The app reads Sentinel_main; it does not own any schema. `public` belongs to Sentinel-Code, `lift` to Talos, `peppers` to PeppersAI. A new table or policy goes in the owning repo, and production migrations need Graham's OK.
- Never write a real key, token or user detail into code, tests, fixtures or commit messages, even temporarily.
- Stay within the scope of your task. Work through pull requests and do not merge your own.
