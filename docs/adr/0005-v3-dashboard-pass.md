# 0005: Dashboard pass: calm edit mode, charts, Google Calendar, recovery, money mode

Date: 2026-12-13. Status: accepted (Graham's v3 feedback, thread "Build the Sentinel iOS app").

## Context

Graham tried v2 on his phone. He disliked the load-in bounce and the edit-mode look, wanted a shorter Nyx box, a data-analytics dashboard feel, a nicer Done button, Google Calendar directly (not Apple), habit heatmaps and auto-complete, a recovery body map, and an optional money mode.

## Decision

- **No entrance or wobble animations.** Widgets and dock tabs appear in place. Edit mode is a dashed edge, dimmed content, an x top right and a size chip bottom right. Never add load-in bounce (Graham, 2026-12-13).
- **Grid rows are half a square.** Nyx defaults to a one-row strip; small/wide/large keep their old heights.
- **Done is a round checkmark bubble** (`CheckButton`) everywhere: sheets, Today edit, dock edit.
- **Charts are hand-drawn SVG** (`design-system/TrendChart`, `react-native-svg`, in Expo Go). Weather shows temperature with rain-chance bars when rain is likely in 12 hours, or a UV line when UV reaches 3. Open-Meteo hourly adds `uv_index` and `precipitation_probability`.
- **Google Calendar is read on the phone**, not through Supabase: `expo-auth-session` with PKCE and an iOS OAuth client (no secret), scope `calendar.readonly`, tokens in the iOS keychain (`expo-secure-store`). `app.config.ts` registers the reversed client id as a URL scheme, so it works in development and TestFlight builds, not Expo Go. Settings > Calendar switches Google / iPhone. `calendar.readonly` is a sensitive scope: until Google verifies the app, only test users added in Google Cloud can connect.
- **Habit auto-complete** reads `lift.workouts` (any workout that day) and `peppers.rows` with domain `doses`. Days are only ever added, never removed. Heatmap and stats on `/habit/[id]`.
- **Recovery** reads the last 4 days of completed, non-warm-up `lift.workout_sets` with each exercise's muscles. Primary muscles take a full set of fatigue, secondary half, fading linearly over 36 to 72 hours by muscle; about 10 hard sets leaves a muscle spent. It's a heuristic, not physiology.
- **Money mode** (Settings > Fun modes) adds a Goals widget and tab. Goals live on the phone, grouped by project.

## Not now

- Apple Health metrics on the Lift tab: needs a HealthKit native module and a development build.
- Sentinel Code project dashboards and task sync: needs tables in Sentinel-Code's `public` schema and a production migration.
