# 0006: Native pass: keychain session, Live Activity, Health, approvals, brief, Siri

Date: 2026-12-15. Status: accepted (Graham's "Do this" list, thread "Build the Sentinel iOS app").

## Context

After the planet logo and the Nyx planet, Graham picked all eight ideas I sent and asked to move the sign-in session to the keychain before launch. Several need native code, so they ship together for one new dev build.

## Decision

- **Session in the keychain.** Supabase's session goes through `secureSessionStorage` (expo-secure-store, after first unlock, this device only), chunked under 2 KB per item. An old AsyncStorage session moves over once and is deleted.
- **Your day** widget: everything finished today lights a constellation on the planet. **Weekly recap** card shares as an image. **Planet spinner** replaces the system spinner and pull-to-refresh.
- **Morning brief**: off by default; a local daily notification at the chosen time opens Nyx, who answers the user's own prompt (or the default) from what's on the phone, read aloud or not. Nothing is scheduled on a server.
- **Siri**: a guide sheet with copyable `sentinel://` links for a Shortcuts "Open URLs" action. No App Intents yet.
- **Health**: Settings > Health picks Off, Apple Health (HealthKit, read only) or Google Health (Google Health API v4, read-only scopes, its own keychain grant). A readiness score from sleep against 8 h plus HRV and resting HR against the user's own week shows on Lift, a Readiness widget and a Health pop-out, and reaches Nyx. Google's health scopes are restricted: test users only until Google verifies the app.
- **Live Activity**: while Nyx's talk mode is open, `expo-widgets` shows her in the Dynamic Island and on the Lock Screen. The app steps the planet through 12 frames rendered from sentinel-core `planet.js` (copied to the App Group folder), faster while she thinks; it holds still in the background. Settings > Nyx turns it off.
- **Approve agents from the phone** (Sentinel-Code ADR 0047): the Code tab and an Approvals sheet list open prompts from the user's PCs; Approve / Deny update `public.agent_approvals` (RLS: own pending rows, status only). A push with Approve / Deny buttons (Approve needs Face ID) arrives when the PC opts in. Sign-out removes this phone's push token.
- Google OAuth is shared in `src/lib/google` so Calendar and Health each keep their own grant.

## Consequences

- One new dev build covers it all: HealthKit, App Group `group.com.grahampilk.sentinel`, widget extension `com.grahampilk.sentinel.widgets`, push. Expo Go still runs and hides what it can't do.
- Approvals need the Sentinel-Code migration and `approval-push` function on Sentinel_main (Graham's OK) and an APNs key on the Expo project.
- The privacy policy must mention health data (read only, stays on the phone) and approval summaries.
