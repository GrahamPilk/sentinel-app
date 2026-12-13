import { requireOptionalNativeModule } from 'expo';
import * as Speech from 'expo-speech';
import { useCallback, useEffect, useRef, useState } from 'react';
import { useSharedValue } from 'react-native-reanimated';

import type { OrbState } from '../components/NyxOrb';
import { speakable } from '../logic/conversation';

type SpeechRecognitionPackage = typeof import('expo-speech-recognition');

/**
 * Speech recognition is a native module that Expo Go doesn't include, so it's loaded lazily:
 * in Expo Go voice mode explains that it needs the Sentinel build instead of crashing.
 */
function loadRecognition(): SpeechRecognitionPackage['ExpoSpeechRecognitionModule'] | null {
  // Check first: requiring the package without its native half throws inside Metro and shows
  // a red error even when caught.
  if (!requireOptionalNativeModule('ExpoSpeechRecognition')) return null;
  try {
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const pkg = require('expo-speech-recognition') as SpeechRecognitionPackage;
    return pkg.ExpoSpeechRecognitionModule ?? null;
  } catch {
    return null;
  }
}

export type VoiceProblem = 'needs_build' | 'no_permission' | 'unavailable' | null;

type Options = {
  /** Called with what you said once you pause. Resolve with Nyx's answer to read it out. */
  onUtterance: (text: string) => Promise<string | null>;
  /** Keep listening after Nyx answers, like the desktop notch. */
  handsFree: boolean;
};

const LOCALE = Intl.DateTimeFormat().resolvedOptions().locale || 'en-US';

/**
 * The voice loop: listen, send when you pause, read the answer aloud, then listen again.
 * Tap the orb to start, to interrupt her, or to stop.
 */
export function useNyxVoice({ onUtterance, handsFree }: Options) {
  const [state, setState] = useState<OrbState>('idle');
  const [heard, setHeard] = useState('');
  const [problem, setProblem] = useState<VoiceProblem>(null);
  const level = useSharedValue(0);
  const [module] = useState(loadRecognition);
  const recognition = useRef(module);
  const transcript = useRef('');
  const active = useRef(false);
  const live = useRef({ onUtterance, handsFree });
  useEffect(() => {
    live.current = { onUtterance, handsFree };
  });

  const listen = useCallback(async () => {
    const module = recognition.current;
    if (!module) {
      setProblem('needs_build');
      return;
    }
    if (!module.isRecognitionAvailable()) {
      setProblem('unavailable');
      return;
    }
    const permission = await module.requestPermissionsAsync();
    if (!permission.granted) {
      setProblem('no_permission');
      return;
    }
    setProblem(null);
    transcript.current = '';
    setHeard('');
    active.current = true;
    setState('listening');
    module.start({
      lang: LOCALE,
      interimResults: true,
      continuous: false,
      addsPunctuation: true,
      volumeChangeEventOptions: { enabled: true, intervalMillis: 80 },
    });
  }, []);

  const stop = useCallback(() => {
    active.current = false;
    recognition.current?.abort();
    void Speech.stop();
    level.set(0);
    setState('idle');
  }, [level]);

  const speak = useCallback(
    (text: string) =>
      new Promise<void>((resolve) => {
        setState('speaking');
        Speech.speak(speakable(text), {
          language: LOCALE,
          rate: 1.02,
          pitch: 1.05,
          onDone: resolve,
          onStopped: resolve,
          onError: () => resolve(),
        });
      }),
    [],
  );

  useEffect(() => {
    const module = recognition.current;
    if (!module) return;
    const subs = [
      module.addListener('result', (event) => {
        const text = event.results[0]?.transcript ?? '';
        transcript.current = text;
        setHeard(text);
      }),
      module.addListener('volumechange', (event) => {
        level.set(Math.min(1, Math.max(0, (event.value + 2) / 12)));
      }),
      module.addListener('error', (event) => {
        // "no-speech" and "aborted" are normal: you went quiet or tapped stop.
        if (event.error === 'not-allowed') setProblem('no_permission');
      }),
      module.addListener('end', () => {
        level.set(0);
        const said = transcript.current.trim();
        if (!active.current) return;
        if (!said) {
          active.current = false;
          setState('idle');
          return;
        }
        setState('thinking');
        void (async () => {
          const reply = await live.current.onUtterance(said);
          if (!active.current) return;
          if (reply) await speak(reply);
          if (!active.current) return;
          if (live.current.handsFree) void listen();
          else {
            active.current = false;
            setState('idle');
          }
        })();
      }),
    ];
    return () => {
      subs.forEach((s) => s.remove());
      active.current = false;
      module.abort();
      void Speech.stop();
    };
  }, [level, listen, speak]);

  /** The orb's single button: start, interrupt, or stop. */
  const tap = useCallback(() => {
    if (state === 'idle') void listen();
    else if (state === 'speaking') {
      void Speech.stop();
      void listen();
    } else if (state === 'listening') {
      // Stop listening now and send what was heard.
      recognition.current?.stop();
    } else stop();
  }, [state, listen, stop]);

  return { state, heard, level, problem, tap, stop, speak };
}
