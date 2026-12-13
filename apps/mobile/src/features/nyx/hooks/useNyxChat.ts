import { useMutation } from '@tanstack/react-query';

import { latestNotes, useNyxNotes } from '@/features/code';

import { askNyx, BrainError } from '../api/nyxBrain';
import { cleanMessage, failureLine, toBrainTurns } from '../logic/conversation';
import { useNyxStore, type NyxMode } from '../store/nyxStore';
import { useTodaySignals } from './useTodaySignals';

/**
 * Sends a message to Nyx with what this phone knows about today, and adds both sides to the
 * conversation. A failed reply shows up as Nyx explaining what went wrong, never as a crash.
 */
export function useNyxChat() {
  const { facts } = useTodaySignals();
  const notes = useNyxNotes();
  const append = useNyxStore((s) => s.append);

  return useMutation({
    mutationFn: async ({ text, mode }: { text: string; mode: NyxMode }) => {
      const clean = cleanMessage(text);
      if (!clean) return null;
      append('you', clean);
      const messages = toBrainTurns(useNyxStore.getState().messages);
      try {
        const reply = await askNyx({
          messages,
          facts,
          memory: latestNotes(notes.data ?? [], 12).map((n) => n.text),
          mode,
        });
        append('nyx', reply);
        return { reply, failed: false };
      } catch (error) {
        const line = failureLine(error instanceof BrainError ? error.failure : 'unknown');
        append('nyx', line, true);
        return { reply: line, failed: true };
      }
    },
  });
}
