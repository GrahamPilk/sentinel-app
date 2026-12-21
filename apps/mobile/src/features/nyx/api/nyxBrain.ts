import { supabase } from '@/lib/supabase';

import { failureFromStatus, type BrainFailure, type BrainTurn } from '../logic/conversation';

export type BrainRequest = {
  messages: BrainTurn[];
  /** Plain lines about today from this phone, such as the weather and open tasks. */
  facts: string[];
  /** Nyx's synced memory notes from Sentinel Code (Pro). */
  memory: string[];
  /** Voice replies come back shorter and without formatting. */
  mode: 'chat' | 'voice';
};

export class BrainError extends Error {
  constructor(readonly failure: BrainFailure) {
    super(failure);
  }
}

/**
 * Asks Nyx's cloud brain, the `nyx-chat` function in Sentinel_main (source in the Sentinel-Code
 * repo). It checks the plan, adds her persona and calls Claude; no key ever reaches the phone.
 */
export async function askNyx(request: BrainRequest): Promise<string> {
  const { data, error } = await supabase.functions.invoke<{ reply?: unknown }>('nyx-chat', {
    body: request,
  });
  if (error) {
    // Checked by name: bundlers can end up with two copies of the error classes.
    if (error.name === 'FunctionsHttpError') {
      const status = (error.context as { status?: unknown } | undefined)?.status;
      throw new BrainError(failureFromStatus(typeof status === 'number' ? status : 0));
    }
    if (error.name === 'FunctionsFetchError') throw new BrainError('offline');
    throw new BrainError('unknown');
  }
  const reply = typeof data?.reply === 'string' ? data.reply.trim() : '';
  if (!reply) throw new BrainError('unknown');
  return reply;
}
