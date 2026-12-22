---
product: Sentinel App
phase: 4, native pass
state: building
next: Graham makes one new EAS dev build and tests the native pass
blocked_on: none
updated: 2026-12-22
---

## Shipped

- Repo created with the sentinel plugin enabled

## In progress

- v1: Expo app with Apple, Google and email sign-in on the Sentinel Account; Code, Lift, Peppers views; delete account (ADR 0001 to 0003)
- v2 (ADR 0004): Today widget grid with edit mode and full-screen pop-outs; movable dock starting with Today + Settings; tasks, habits, weather, calendar; Nyx chat and voice with the chat / talk switch on Today; Settings replaces You
- Nyx cloud brain `nyx-chat` (Sentinel-Code repo), deployed 2026-12-13
- v3 (ADR 0005): no bounce or wobble, calm edit mode, Nyx strip, checkmark Done; weather charts (UV / rain); Google Calendar on the phone; habit heatmaps + auto-complete from Talos and Peppers; Lift recovery body map; Money mode goals

- New Sentinel planet logo (sentinel-core b5200ef): app icon, splash, sign-in wordmark
- UI pass after the logo: planet mark + day readout on Today, floating dock, stat panels with hairline dividers, habit rows with full-width days, mini charts in Lift / Code / Habits widgets
- Nyx: badge is the Sentinel logo inverted (dark planet on a light disc); talk mode is the live planet, turning (speeds up to think, swells with your voice, sends rings out while speaking)
- Native pass (ADR 0006): session in the keychain; Your day constellation + weekly recap + planet spinner; morning brief; Siri guide; Health (Apple or Google) readiness; Nyx Live Activity; approve agents from the phone (waits on Sentinel-Code ADR 0047 migration + function)

- Break-it checks A3, A4, A5, A7, A9, A10 automated (docs/testing/break-it.md). New: Undo after deleting a task or habit or removing a widget. Fixed: weekly recap, Your day, Lift week streak and Peppers' week were off by a day around daylight-saving changes; sign-out now also cancels the brief and drops a pending Undo

- Graham's Dec 21 list: clearer remove button in edit mode; Money mode parked (out of Settings, catalogs and saved layouts); Report a bug sheet (Settings > Help, writes public.bug_reports, Sentinel-Code ADR 0049, migration waiting on Graham's OK); Google Calendar/Health linking opens the Google account you signed in with; sheets show one clean checkmark beside the title (no system header)

- Nyx's natural voice (ADR 0008): Kokoro runs on the iPhone itself, free and offline, after a 360 MB download from Settings > Nyx > Nyx's voice. Same EAS dev build as the ElevenLabs voice. The app now needs iOS 17. Speed and memory on a real iPhone are untested
- Nyx's voice (ADR 0007): your own ElevenLabs key, voice and model in Settings > Nyx, scanned from Sentinel Code by QR code or typed; used in talk mode, chat read-aloud and the morning brief, with the iPhone's voice as the fallback. Needs a new EAS dev build (expo-audio, expo-camera) and the Sentinel-Code side (its ADR 0051)

## Not started

- v1.1: live agent runs from Sentinel Code (needs a `code_events` table, a production migration)
- Sync tasks, habits and layout across devices (needs tables in Sentinel-Code's public schema)
- Sentinel Code project dashboards and task sync (Graham: later)
- App Store listing and first TestFlight build (docs/release)

## Decisions waiting on Graham

1. Create a Google Cloud iOS OAuth client for bundle `com.grahampilk.sentinel`, add yourself as a test user, put its id in `EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID`

2. Create the App Store Connect app (bundle ID `com.grahampilk.sentinel`) and the EAS project when ready to ship
