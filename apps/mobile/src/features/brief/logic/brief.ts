import type { BriefPreferences } from '@/features/preferences';

export type BriefSettings = BriefPreferences;

export const DEFAULT_BRIEF_PROMPT =
  'Give me my morning brief: the weather, what’s on my calendar, my open tasks and habits, and ' +
  'how training is going. Lead with the one thing that matters most today. Keep it under 30 seconds.';

export const BRIEF_PROMPT_MAX = 600;

/** Moves the brief's time by `minutes`, wrapping round midnight. */
export function shiftTime(hour: number, minute: number, minutes: number) {
  const total = (((hour * 60 + minute + minutes) % 1440) + 1440) % 1440;
  return { hour: Math.floor(total / 60), minute: total % 60 };
}

/** "7:30 AM" in the phone's own style. */
export function formatTime(hour: number, minute: number): string {
  const d = new Date(2000, 0, 1, hour, minute);
  return d.toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' });
}

/** The prompt that goes to Nyx: yours, or the default if you left it blank. */
export function briefPrompt(settings: Pick<BriefSettings, 'prompt'>): string {
  const own = settings.prompt.trim().slice(0, BRIEF_PROMPT_MAX);
  return own || DEFAULT_BRIEF_PROMPT;
}
