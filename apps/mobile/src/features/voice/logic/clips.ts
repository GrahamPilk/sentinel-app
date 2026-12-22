/** Enough for the first clip to sound natural, and short enough to come back fast. */
const FIRST_MIN = 40;
/** Later clips are made while the one before plays, so they can be longer. */
const NEXT_MIN = 160;
const MAX = 600;

/** Splits a long run without a full stop at a space. */
function cut(sentence: string): string[] {
  const parts: string[] = [];
  let rest = sentence;
  while (rest.length > MAX) {
    const space = rest.lastIndexOf(' ', MAX);
    const at = space > 0 ? space : MAX;
    parts.push(rest.slice(0, at));
    rest = rest.slice(at).trimStart();
  }
  return rest ? [...parts, rest] : parts;
}

/**
 * What Nyx says, in pieces that end where a sentence does: a short first one so she starts
 * talking quickly, then longer ones.
 */
export function toClips(text: string): string[] {
  const sentences = text
    .trim()
    .split(/(?<=[.!?…]["')\]”’]?)\s+/)
    .filter(Boolean)
    .flatMap(cut);
  const clips: string[] = [];
  let open = '';
  for (const s of sentences) {
    if (open && open.length + s.length + 1 > MAX) {
      clips.push(open);
      open = '';
    }
    open = open ? `${open} ${s}` : s;
    if (open.length >= (clips.length ? NEXT_MIN : FIRST_MIN)) {
      clips.push(open);
      open = '';
    }
  }
  return open ? [...clips, open] : clips;
}
