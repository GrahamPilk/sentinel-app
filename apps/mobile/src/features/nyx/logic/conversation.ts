export type NyxRole = 'you' | 'nyx';

export type NyxMessage = {
  id: string;
  role: NyxRole;
  text: string;
  at: number;
  /** Set on a Nyx bubble when the brain couldn't answer; it isn't sent back as context. */
  failed?: boolean;
};

export type BrainTurn = { role: 'user' | 'assistant'; content: string };

/** How much of the conversation goes to the brain each time. */
export const CONTEXT_TURNS = 20;
/** How much stays on the phone. */
export const KEEP_MESSAGES = 200;
export const MESSAGE_MAX_CHARS = 2000;

export function cleanMessage(raw: string): string | null {
  const text = raw.trim().slice(0, MESSAGE_MAX_CHARS);
  return text || null;
}

/**
 * The recent conversation in the shape the brain takes: failed replies dropped, neighbours from
 * the same side merged, starting with you and ending with your newest message.
 */
export function toBrainTurns(messages: readonly NyxMessage[], limit = CONTEXT_TURNS): BrainTurn[] {
  const turns: BrainTurn[] = [];
  for (const m of messages) {
    if (m.failed) continue;
    const role = m.role === 'you' ? 'user' : 'assistant';
    const last = turns[turns.length - 1];
    if (last && last.role === role) last.content = `${last.content}\n\n${m.text}`;
    else turns.push({ role, content: m.text });
  }
  let recent = turns.slice(-limit);
  while (recent.length && recent[0]!.role !== 'user') recent = recent.slice(1);
  while (recent.length && recent[recent.length - 1]!.role !== 'user') recent = recent.slice(0, -1);
  return recent;
}

export type BrainFailure = 'offline' | 'not_deployed' | 'needs_pro' | 'busy' | 'unknown';

/** What Nyx says when she can't think. In character, but clear about what to do. */
export function failureLine(failure: BrainFailure): string {
  switch (failure) {
    case 'offline':
      return "I can't reach the internet from here. Try again when you've got signal.";
    case 'not_deployed':
      return "My phone brain isn't switched on yet. Graham has to deploy it first.";
    case 'needs_pro':
      return 'Talking to me on your phone is part of Sentinel Pro. Upgrade in Sentinel Code and I’m all yours.';
    case 'busy':
      return 'Too many questions at once. Give me a minute.';
    default:
      return 'Something broke on my side. Try that again?';
  }
}

export function failureFromStatus(status: number | null): BrainFailure {
  if (status === null) return 'offline';
  if (status === 404) return 'not_deployed';
  if (status === 402 || status === 403) return 'needs_pro';
  if (status === 429) return 'busy';
  return 'unknown';
}

/** Short enough to read aloud: no markdown symbols, no code fences. */
export function speakable(text: string): string {
  return text
    .replace(/```[\s\S]*?```/g, ' (code on screen) ')
    .replace(/[*_`#>]/g, '')
    .replace(/\[(.+?)\]\(.+?\)/g, '$1')
    .replace(/\s+/g, ' ')
    .trim();
}
