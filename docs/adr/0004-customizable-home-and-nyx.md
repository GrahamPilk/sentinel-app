# 0004: Customizable Today, a movable dock, and Nyx on the phone

Date: 2026-12-13. Status: accepted (Graham asked for it, thread "Build the Sentinel iOS app").

## Context

Graham liked Today and asked for: Nyx in the app like on desktop, with a chat / speaking switch at the top right of Today; a sleeker, less generic look; tabs you can reorder and remove like iPhone home-screen icons, with first-time users seeing only Today and Settings; an edit mode to move and customize everything; tasks, habits, weather and Google calendar; and every widget openable full screen.

## Decision

- **Today is a widget grid** (`features/home`): two columns, widgets 1x1, 2x1 or 2x2, packed in order (`design-system/utils/gridPack`). Hold to edit: jiggle, drag (`SortableGrid`, Gesture Handler 3 + Reanimated 4), resize, remove, add. Tap opens `/w/[kind]` as a sheet. Layout is saved on the phone (`sentinel.home`).
- **The dock is a custom tab bar** (`features/tabs`, `expo-router/js-tabs` with `tabBar`). Every tab route exists; the dock shows the ones picked (`sentinel.dock`, default Today + Settings, max 5). Hold to jiggle, drag, minus, Add.
- **Tasks and habits live on the phone** for now. No table exists for them and the app owns no schema; syncing them is a later change in Sentinel-Code's `public` schema with Graham's OK.
- **Calendar reads the iPhone's calendars** (EventKit), which include Google accounts added in iOS Settings. This avoids a Google OAuth app with a restricted calendar scope and its security review.
- **Weather** uses Open-Meteo (no key), with location rounded to about 1 km and asked for only when the person adds weather.
- **Nyx** (`features/nyx`): chat and voice in one full-screen view, switched from Today. Her brain is a Supabase edge function `nyx-chat` (source and deploy in Sentinel-Code) that checks the session and plan and calls Claude with her persona. No model key is on the phone. The phone sends the recent conversation, plain facts from the phone and, on Pro, her synced memory notes. The conversation itself stays on the phone (`sentinel.nyx`). Voice uses on-device iOS speech recognition (`expo-speech-recognition`) and iOS speech (`expo-speech`), loaded lazily so Expo Go falls back to chat.
- Shared values use `.get()` / `.set()` so the React Compiler lint rules pass.

## Consequences

- Voice and the native modules need a dev or TestFlight build; Expo Go covers everything else.
- Until `nyx-chat` is deployed, Nyx answers with a clear in-character note instead of failing.
- A second phone won't see the first one's layout, tasks or habits until sync exists.
