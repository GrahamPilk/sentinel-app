---
product: Sentinel App
phase: 2, v2 build
state: building
next: Graham tries v2 in Expo Go (npm run phone); deploy nyx-chat once he OKs it and sets the key
blocked_on: none
updated: 2026-12-13
---

## Shipped

- Repo created with the sentinel plugin enabled

## In progress

- v1: Expo app with Apple, Google and email sign-in on the Sentinel Account; Code, Lift, Peppers views; delete account (ADR 0001 to 0003)
- v2 (ADR 0004): Today widget grid with edit mode and full-screen pop-outs; movable dock starting with Today + Settings; tasks, habits, weather, calendar; Nyx chat and voice with the chat / talk switch on Today; Settings replaces You
- Nyx cloud brain `nyx-chat` (Sentinel-Code repo), not deployed

## Not started

- v1.1: live agent runs from Sentinel Code (needs a `code_events` table, a production migration)
- Sync tasks, habits and layout across devices (needs tables in Sentinel-Code's public schema)
- App Store listing and first TestFlight build (docs/release)

## Decisions waiting on Graham

1. OK to deploy `nyx-chat` to Sentinel_main, and set its `ANTHROPIC_API_KEY` secret
2. Create the App Store Connect app (bundle ID `com.grahampilk.sentinel`) and the EAS project when ready to ship
