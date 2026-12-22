# App Store listing

Draft copy for Graham to edit. Follow the brand voice: plain, short, concrete.

## Name and subtitle

- Name: **Sentinel**
- Subtitle (30 max): **Your code, training and Nyx**

## Promotional text (170 max)

Everything you run on Sentinel in one app: your PCs running Sentinel Code, your week in Talos, your Peppers log, and Nyx joining the dots.

## Description

Sentinel puts your whole stack on your phone.

- Today: one screen with what matters right now. PCs online, sessions this week, your streak, what you logged, and a line from Nyx.
- Code: see which PCs are running Sentinel Code and when they were last on. On Pro, read what Nyx remembers and your conversations with her.
- Lift: your Talos training week at a glance, with your recent workouts.
- Peppers: what you logged in Peppers Coaching today and this week.
- Pick your tabs: switch on only the products you use.

One Sentinel Account works across Sentinel Code, Talos and Peppers. Sign in with Apple, Google or email.

## Keywords (100 max)

dashboard,developer,coding,workout,gym,tracker,productivity,ai,assistant,habits

## Category

Primary: Productivity. Secondary: Health & Fitness.

## Privacy labels (App Privacy)

Data linked to the user, used for App Functionality only, no tracking:

| Type                 | What                                                    |
| -------------------- | ------------------------------------------------------- |
| Contact Info: Email  | Sign-in                                                 |
| Identifiers: User ID | The Sentinel Account ID                                 |
| Health & Fitness     | Workout times and names from Talos; Peppers entry kinds |
| User Content         | Nyx notes and conversations synced from Sentinel Code   |

If someone adds their own ElevenLabs key, the words Nyx says go to ElevenLabs under their account, straight from the phone. The privacy policy must say so.

The natural voice (Kokoro) runs on the iPhone. Its files come from Hugging Face, which sees the phone's IP address like any website does; what Nyx says is not sent anywhere to be spoken. The speech engine can report downloads to its maker, and the app turns that off, so Xcode's privacy report lists "Product Interaction" for `react-native-executorch` although nothing is collected.

Minimum version: iOS 17.

No ads, no analytics SDKs, no crash reporting in v1.

## App Review notes

Sentinel is the companion app for Sentinel Code (a Windows app) and our iOS apps Talos and Peppers. It reads the signed-in user's data from those products; it does not sell anything in the app.

Demo account: email sign-in, credentials in App Review Information. It has sample workouts and log entries. The Code tab shows "No PCs yet" because the reviewer has no Windows PC running Sentinel Code; that is expected.

Account deletion: You tab > Delete account.

## Screenshots

6.9" iPhone, five shots: Today, Code, Lift, Peppers, You. Take them from a TestFlight build on the demo account.
