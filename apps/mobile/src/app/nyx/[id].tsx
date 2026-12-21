import { useLocalSearchParams } from 'expo-router';

import { NyxSessionScreen } from '@/features/code';

export default function NyxSessionRoute() {
  const { id } = useLocalSearchParams<{ id: string }>();
  return <NyxSessionScreen id={id} />;
}
