import { useMutation } from '@tanstack/react-query';
import * as Speech from 'expo-speech';
import { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';

import { Button, Planet, Screen, Text } from '@/design-system';
import { askNyx, BrainError, failureLine, speakable, useTodaySignals } from '@/features/nyx';
import { usePreferences } from '@/features/preferences';

import { briefPrompt } from '../logic/brief';

/**
 * Nyx's morning brief: your prompt plus what the phone knows about today, answered by her cloud
 * brain, shown and (if you like) read aloud while the planet talks.
 */
export function BriefScreen() {
  const brief = usePreferences((s) => s.brief);
  const { facts } = useTodaySignals();
  const ask = useMutation({
    mutationFn: () =>
      askNyx({
        messages: [{ role: 'user', content: briefPrompt(brief) }],
        facts,
        memory: [],
        mode: brief.readAloud ? 'voice' : 'chat',
      }),
    onSuccess: (reply) => {
      if (brief.readAloud) Speech.speak(speakable(reply), { rate: 1.0 });
    },
  });

  useEffect(() => {
    // Wait a moment for today's data (weather, Talos) to arrive before asking.
    const timer = setTimeout(() => ask.mutate(), 1200);
    return () => {
      clearTimeout(timer);
      void Speech.stop();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const state = ask.isPending ? 'thinking' : ask.isSuccess && brief.readAloud ? 'speaking' : 'idle';

  return (
    <Screen eyebrow="Nyx" title="Morning brief">
      <View style={styles.planet}>
        <Planet size={260} state={state} />
      </View>
      {ask.isSuccess ? (
        <Text variant="heading">{ask.data}</Text>
      ) : ask.isError ? (
        <Text tone="secondary">
          {ask.error instanceof BrainError ? failureLine(ask.error.failure) : 'Nyx is unreachable.'}
        </Text>
      ) : (
        <Text tone="secondary" style={styles.center}>
          Pulling your day together…
        </Text>
      )}
      <View style={styles.actions}>
        {ask.isSuccess ? (
          <Button
            label="Read it again"
            variant="secondary"
            onPress={() => {
              void Speech.stop();
              Speech.speak(speakable(ask.data), { rate: 1.0 });
            }}
          />
        ) : null}
        {ask.isError ? <Button label="Try again" onPress={() => ask.mutate()} /> : null}
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  planet: { alignItems: 'center', marginVertical: -16 },
  center: { textAlign: 'center' },
  actions: { gap: 8 },
});
