# 0007: Nyx speaks with your own ElevenLabs voice

Date: 2026-12-22. Status: accepted (Graham, 2026-12-21; thread "Make Nyx a talking assistant").

## Context

Nyx used the iPhone's built-in voice. Graham wants people to use their own ElevenLabs key and voice, and to bring over the ones they set in Sentinel Code. He chose a QR code over typing it twice or syncing it through our servers.

## Decision

- **Settings > Nyx > Nyx's voice** opens a sheet: add a key (scan or type), pick a voice from the account or paste a voice ID, pick a model, hear it, remove it. Off, or without a key, Nyx keeps the iPhone's voice.
- **The key stays on this iPhone.** It is in the keychain (this device only) and goes nowhere but `api.elevenlabs.io`, straight from the phone, with no redirects followed. It never enters a store, the query cache, Sentinel_main or a log. Signing out or deleting the account removes it.
- **Scan from Sentinel Code** (Sentinel-Code ADR 0051): the scanner reads only `sentinel-voice:1:` codes, which hold the key, voice and model and an end time two minutes after they were shown. A late code is refused.
- **One way to speak.** Talk mode, replies read aloud in chat and the morning brief all go through `speak()` in `features/voice`. It asks for a short first sentence so Nyx starts quickly, then stays one clip ahead.
- **When ElevenLabs can't answer**, the iPhone's voice says the rest, from that sentence on, and the app says why. A refusal (key, credits, voice) isn't asked again until the voice settings change; a network problem gets another try after a minute.
- New native modules: `expo-audio` (playback only, no background audio) and `expo-camera` (QR codes only).

## Consequences

- It needs one new EAS dev build. An older build keeps the iPhone's voice and says scanning needs a newer build. Expo Go has both modules.
- What Nyx says goes to ElevenLabs under the person's own account when this is on. The privacy policy and App Privacy labels have to name it.
- expo-audio switches the audio session off shortly after its player is removed, which would cut the microphone in talk mode. So one player lives as long as the conversation, and listening waits for a removed one to let go.
