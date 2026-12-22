# 0008: A free natural voice that runs on the iPhone

Date: 2026-12-22. Status: accepted (Graham, 2026-12-22; thread "Make Nyx a talking assistant").

## Context

Without an ElevenLabs key (ADR 0007), Nyx had only the iPhone's built-in voice. Graham asked for open-source voices too. The desktop Nyx already runs Kokoro on the PC, and he chose to add it to the iPhone app now rather than after launch.

## Decision

- **Kokoro, through `react-native-executorch`** (MIT; the model is Apache 2.0). US English, six voices in one download, Heart by default like the desktop. **Nyx's voice** now offers three: iPhone, Natural and ElevenLabs.
- **Downloaded only when asked**, about 360 MB, from Hugging Face. It asks first on mobile data, goes on after the app was off the screen, stays out of iCloud backups, and can be deleted. Signing out keeps it: it is the same for everyone.
- **Same `speak()` as before.** Kokoro makes one clip ahead, like ElevenLabs. The iPhone's voice takes over when it fails, and also for an answer that would wait more than 8 seconds for the engine to start.
- **Memory.** The engine holds hundreds of megabytes, so it is let go after two minutes without speech or when the app leaves the screen, and started again while the person is talking. If iOS closes the app while the engine is on, Nyx goes back to the iPhone's voice and says why, until the person taps Try again. That prevents a crash on every launch.
- **Not everything in the package ships.** The `react-native-executorch` block in the root `package.json` builds in only Core ML, XNNPACK and the pronunciation library. Its download reports to its maker are switched off.
- **The part-of-speech file is left out.** The package's default setup for English downloads one made from the Brown Corpus, which its own notices call "not cleared for commercial use". Sentinel is a paid product. The cost is that a word like "read" can come out in the wrong tense.

## Consequences

- **The app needs iOS 17** (it was 16.4), because the engine does. That leaves out the iPhone 8, 8 Plus and X.
- It needs a new EAS dev build, the same one ADR 0007 needs. Expo Go and older builds say so and keep the iPhone's voice.
- `npm ci` downloads the engine's iOS libraries from its GitHub release and checks their checksums. CI skips that because it doesn't build the app. npm 12 and later block install scripts unless the package is allowed.
- Speed and memory on a real iPhone are unknown until tried. The engine's own numbers for an earlier version are 0.8 to 1.1 GB on an iPhone 17 Pro.
- Other languages and British voices exist as separate packs and can be added the same way.
