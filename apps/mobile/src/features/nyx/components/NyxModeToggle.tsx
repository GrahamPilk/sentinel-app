import { router } from 'expo-router';

import { SegmentedControl, type Segment } from '@/design-system';

import { useNyxStore, type NyxMode } from '../store/nyxStore';

const SEGMENTS: readonly Segment<NyxMode>[] = [
  { value: 'chat', label: 'Chat with Nyx', icon: 'bubble.left.and.text.bubble.right' },
  { value: 'voice', label: 'Talk to Nyx', icon: 'waveform' },
];

/**
 * The chat / talk switch at the top right of Today. It remembers your side, and either side
 * opens Nyx straight into that mode.
 */
export function NyxModeToggle({ inline }: { inline?: boolean }) {
  const mode = useNyxStore((s) => s.mode);
  const setMode = useNyxStore((s) => s.setMode);
  return (
    <SegmentedControl
      compact
      // On Today the two sides are buttons that open Nyx; inside Nyx it's the real switch.
      actions={!inline}
      segments={SEGMENTS}
      value={mode}
      onChange={(next) => {
        setMode(next);
        if (!inline) router.push({ pathname: '/nyx', params: { mode: next } });
      }}
    />
  );
}
