---
product: Sentinel App
phase: 1, v1 build
state: building
next: Graham tries v1 in Expo Go, then Sentinel Code starts writing public.devices so PCs show up
blocked_on: none
updated: 2026-12-12
---

## Shipped

- Repo created with the sentinel plugin enabled

## In progress

- v1: Expo app with Apple, Google and email sign-in on the Sentinel Account; tabs Today (Life Dashboard v0 with Nyx's line), Code, Lift, Peppers, You; tab picker; delete account (ADR 0001 to 0003)

## Not started

- v1.1: live agent runs from Sentinel Code (needs a `code_events` table, a production migration)
- App Store listing and first TestFlight build (docs/release)

## Decisions waiting on Graham

1. Create the App Store Connect app (bundle ID `com.grahampilk.sentinel`) and the EAS project when ready to ship
