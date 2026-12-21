import * as Sharing from 'expo-sharing';
import { useRef, type ComponentRef } from 'react';
import { Alert, View } from 'react-native';
import { captureRef } from 'react-native-view-shot';

import { Button, Screen } from '@/design-system';

import { RecapCard } from '../components/RecapCard';
import { useWeekRecap } from '../hooks/useDay';

/** The last seven days as a card you can share: Messages, Instagram, wherever. */
export function RecapScreen() {
  const recap = useWeekRecap();
  const card = useRef<ComponentRef<typeof View>>(null);

  const share = async () => {
    try {
      const uri = await captureRef(card, { format: 'png', quality: 1, result: 'tmpfile' });
      await Sharing.shareAsync(uri, { mimeType: 'image/png', UTI: 'public.png' });
    } catch {
      Alert.alert('Couldn’t share the card', 'Try again in a moment.');
    }
  };

  return (
    <Screen eyebrow="Your week" title="Recap">
      <RecapCard ref={card} recap={recap} />
      <Button label="Share" onPress={() => void share()} />
    </Screen>
  );
}
