import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useEffect } from 'react';

import { fetchVoices } from '../api/elevenLabsApi';
import { cancelNatural, lookForNatural } from '../api/naturalDownload';
import { stopSpeaking } from '../api/speak';
import { deleteVoiceKey, readVoiceKey, writeVoiceKey } from '../api/voiceKey';
import { isApiKey, VoiceError } from '../logic/elevenLabs';
import { NATURAL_VOICES } from '../logic/naturalVoices';
import type { VoiceCode } from '../logic/voiceCode';
import { useNaturalStore } from '../store/naturalStore';
import { useVoiceStore } from '../store/voiceStore';

/** Whether a key is saved. The key itself never enters the query cache. */
export function useHasVoiceKey() {
  return useQuery({
    queryKey: ['voice', 'hasKey'],
    queryFn: async () => (await readVoiceKey()) !== null,
    networkMode: 'always',
  });
}

/** The voices in the person's ElevenLabs account. */
export function useVoices(search: string, enabled: boolean) {
  return useQuery({
    queryKey: ['voice', 'voices', search],
    queryFn: async () => {
      const key = await readVoiceKey();
      if (!key) return { voices: [], more: false };
      return fetchVoices(key, search);
    },
    enabled,
    retry: (count, error) => !(error instanceof VoiceError && error.lasting) && count < 1,
    placeholderData: (last) => last,
  });
}

/** Saves a typed key, unless ElevenLabs says it isn't one of theirs. */
export function useSaveVoiceKey() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: async (typed: string) => {
      const key = typed.trim();
      if (!isApiKey(key)) throw new Error('That doesn’t look like an ElevenLabs API key.');
      try {
        await fetchVoices(key, '', 1);
      } catch (e) {
        // A key that may only speak can't list voices, and no signal says nothing about the key.
        if (e instanceof VoiceError && e.why === 'key') throw e;
      }
      await writeVoiceKey(key);
      useVoiceStore.getState().retry();
    },
    onSuccess: () => client.invalidateQueries({ queryKey: ['voice'] }),
    networkMode: 'always',
    // The key is in this mutation's input: forget it as soon as nothing shows it.
    gcTime: 0,
  });
}

/** Takes the key and voice out of a scanned Sentinel Code code. */
export function useApplyVoiceCode() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: async ({ key, voiceId, voiceName, model }: VoiceCode) => {
      await writeVoiceKey(key);
      const { set, retry } = useVoiceStore.getState();
      // A code without a voice still brings the key; a voice picked here before stays.
      if (voiceId) set({ source: 'elevenlabs', voiceId, voiceName, model });
      else retry();
    },
    onSuccess: () => client.invalidateQueries({ queryKey: ['voice'] }),
    networkMode: 'always',
    gcTime: 0,
  });
}

/**
 * Forgets the key and every voice choice on this phone. Runs on sign-out. A downloaded natural
 * voice stays: it's the same for everyone, and big.
 */
export async function forgetVoice(): Promise<void> {
  stopSpeaking();
  cancelNatural();
  useVoiceStore.setState(useVoiceStore.getInitialState(), true);
  await deleteVoiceKey();
}

/** Forgets the ElevenLabs key and voice, and goes back to the iPhone's if Nyx was using them. */
export function useRemoveVoiceKey() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: async () => {
      stopSpeaking();
      const { source, set } = useVoiceStore.getState();
      const { voiceId, voiceName, model } = useVoiceStore.getInitialState();
      set({ source: source === 'elevenlabs' ? 'phone' : source, voiceId, voiceName, model });
      await deleteVoiceKey();
    },
    onSuccess: () => {
      client.removeQueries({ queryKey: ['voice', 'voices'] });
      return client.invalidateQueries({ queryKey: ['voice', 'hasKey'] });
    },
    networkMode: 'always',
  });
}

/** Where the natural voice is at on this phone. */
export function useNatural() {
  useEffect(lookForNatural, []);
  return useNaturalStore();
}

/** The voice Nyx has now, in one line for Settings. */
export function useVoiceLabel(): string {
  const { source, natural, voiceId, voiceName, problem } = useVoiceStore();
  const hasKey = useHasVoiceKey().data === true;
  const { installed } = useNatural();
  if (source === 'elevenlabs' && hasKey && voiceId) {
    return problem ?? `ElevenLabs: ${voiceName || voiceId}`;
  }
  if (source === 'natural' && installed) {
    return problem ?? `Natural: ${NATURAL_VOICES.find((v) => v.value === natural)?.label}`;
  }
  return 'The iPhone’s voice. Tap to change it';
}
