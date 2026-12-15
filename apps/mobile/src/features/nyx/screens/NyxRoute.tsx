import { useLocalSearchParams } from 'expo-router';

import { NyxScreen } from './NyxScreen';

/** /nyx?mode=chat|voice, opened from the switch on Today. */
export function NyxRoute() {
  const { mode } = useLocalSearchParams<{ mode?: string }>();
  return (
    <NyxScreen initialMode={mode === 'voice' ? 'voice' : mode === 'chat' ? 'chat' : undefined} />
  );
}
