# Releasing the Sentinel App

Built and submitted in the cloud with EAS, so no Mac is needed. Run every command from `apps/mobile` in PowerShell. Listing copy, privacy labels and review notes are in [app-store.md](app-store.md).

**Nothing gets submitted to App Review without Graham's go.**

## One-time setup

1. **Expo project.** `npx eas-cli@latest login`, then `npx eas-cli@latest init`. It writes `extra.eas.projectId` and `owner` into `app.json`. Commit that (it's not a secret).
2. **Environment variables.** Expo dashboard > Project > Environment variables, in `development`, `preview` and `production`:

   | Name                               | Value                                       |
   | ---------------------------------- | ------------------------------------------- |
   | `EXPO_PUBLIC_SUPABASE_URL`         | The Sentinel_main URL (same as Talos)       |
   | `EXPO_PUBLIC_SUPABASE_ANON_KEY`    | Sentinel_main's anon (publishable) key      |
   | `EXPO_PUBLIC_PRIVACY_URL`          | The privacy policy page on sentinelcode.dev |
   | `EXPO_PUBLIC_SUPPORT_URL`          | The support page or a `mailto:` link        |
   | `EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID` | Google Cloud iOS OAuth client (Calendar)    |

   Never add the service role key. A `preview` or `production` build missing these stops early with their names (`assertBuildEnv` in `app.config.ts`).

3. **Supabase Auth.** Sentinel_main > Authentication:
   - URL configuration > Redirect URLs: add `sentinel://**` (Expo Go's `exps://**` is already there for Talos).
   - Providers > Apple: add `com.grahampilk.sentinel` to the client IDs, comma-separated with Talos's. Never replace the list.
   - Providers > Google: nothing new; the web client is shared.
4. **App Store Connect.** Apps > + > bundle ID `com.grahampilk.sentinel`, name "Sentinel" (or "Sentinel: Life + Code" if taken), primary language English (U.S.). Let the first `eas build` register the bundle ID with Sign in with Apple and manage signing.
5. **Submit config.** Put the app's Apple ID (App Information > Apple ID) in `eas.json` under `submit.production.ios.ascAppId`.
6. **Review account.** Create a Sentinel Account by email for App Review, give it a few Talos workouts and Peppers entries, and put the login in App Review Information (never in this repo).

## Build profiles

| Profile       | Use                                        | Command                                                 |
| ------------- | ------------------------------------------ | ------------------------------------------------------- |
| `development` | Your iPhone, with Apple sign-in working    | `npx eas-cli@latest build -p ios --profile development` |
| `preview`     | A release-like build installed from a link | `npx eas-cli@latest build -p ios --profile preview`     |
| `production`  | TestFlight and the App Store               | `npx eas-cli@latest build -p ios --profile production`  |

Register your iPhone once with `npx eas-cli@latest device:create`.

## Shipping

1. `main` is green; bump `expo.version` in `app.json` for a store release.
2. `npx eas-cli@latest build -p ios --profile production --auto-submit` sends it to TestFlight.
3. Run the smoke test below on the TestFlight build.
4. With Graham's go: attach the build in App Store Connect and Submit for Review.

## Smoke test

- [ ] Sign in with Apple, with Google, and with email. Sign out and back in.
- [ ] Today: Nyx's line shows; tiles match Talos and Peppers.
- [ ] Code: your PC shows online while Sentinel Code runs, and goes to "Xm ago" five minutes after closing it. Pro account: Nyx memory and a conversation open.
- [ ] Lift: this week's count and the recent list match Talos; Open Talos opens it.
- [ ] Peppers: entries match after turning on "Show in Sentinel" in Peppers.
- [ ] You: switching a tab off hides it; switching it on brings it back after a restart too.
- [ ] Privacy and Support links open.
- [ ] Delete account on a throwaway account: it signs out and the account can't sign in again.
