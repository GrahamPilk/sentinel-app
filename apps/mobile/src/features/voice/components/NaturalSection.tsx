import NetInfo from '@react-native-community/netinfo';
import { Alert, StyleSheet, View } from 'react-native';

import { Button, Card, colors, ListRow, radii, spacing, Text } from '@/design-system';

import { cancelNatural, getNatural, removeNatural } from '../api/naturalDownload';
import { canRunNatural } from '../api/naturalVoice';
import { useNatural } from '../hooks/useVoice';
import { DOWNLOAD_SIZE, NATURAL_VOICES } from '../logic/naturalVoices';
import { useVoiceStore } from '../store/voiceStore';
import { Chosen } from './Chosen';

/** Kokoro, the open-source voice that runs on the iPhone itself. */
export function NaturalSection() {
  const { installed, step, progress, problem } = useNatural();
  const natural = useVoiceStore((s) => s.natural);
  const set = useVoiceStore((s) => s.set);

  if (!canRunNatural()) {
    return (
      <Card>
        <Text tone="secondary">
          The natural voice needs a newer build of Sentinel. Until then Nyx uses the iPhone’s voice.
        </Text>
      </Card>
    );
  }
  if (step === 'downloading') {
    const percent = Math.floor(progress * 100);
    return (
      <Card label="Downloading">
        <Text variant="mono">{percent}%</Text>
        <View
          accessible
          accessibilityRole="progressbar"
          accessibilityLabel="Download"
          accessibilityValue={{ min: 0, max: 100, now: percent }}
          style={styles.track}
        >
          <View style={[styles.done, { width: `${percent}%` }]} />
        </View>
        <Text tone="secondary">
          Keep Sentinel open. If you leave, it goes on when you come back.
        </Text>
        <Button label="Cancel" variant="secondary" onPress={cancelNatural} />
      </Card>
    );
  }
  if (step === 'starting') {
    return (
      <Card label="Almost there">
        <Text tone="secondary">
          Getting the voice ready for this iPhone. This can take a minute.
        </Text>
      </Card>
    );
  }
  if (installed === null) return null;
  if (!installed) {
    return (
      <Card label="Download">
        <Text tone="secondary">
          Kokoro is a free, open-source voice that runs on your iPhone. It works offline and what
          Nyx says isn’t sent anywhere to be spoken. It may be slow on older iPhones.
        </Text>
        {problem ? <Text tone="danger">{problem}</Text> : null}
        <Button label={`Download (${DOWNLOAD_SIZE})`} onPress={() => void askThenGet()} />
      </Card>
    );
  }
  return (
    <>
      {problem ? <Text tone="danger">{problem}</Text> : null}
      <Card label="Voice" flush>
        {NATURAL_VOICES.map((v, i) => (
          <ListRow
            key={v.value}
            first={i === 0}
            title={v.label}
            subtitle={v.detail}
            right={v.value === natural ? <Chosen /> : undefined}
            accessibilityHint="Uses this voice"
            onPress={() => set({ natural: v.value })}
          />
        ))}
      </Card>
      <Card flush>
        <ListRow
          first
          title="Delete download"
          subtitle={`Frees at least ${DOWNLOAD_SIZE}`}
          onPress={confirmDelete}
        />
      </Card>
    </>
  );
}

async function askThenGet() {
  const { type } = await NetInfo.fetch();
  if (type !== 'cellular') return getNatural();
  Alert.alert('Use mobile data?', `The voice is a ${DOWNLOAD_SIZE} download.`, [
    { text: 'Cancel', style: 'cancel' },
    { text: 'Download', onPress: () => void getNatural() },
  ]);
}

function confirmDelete() {
  Alert.alert('Delete the natural voice?', 'Nyx goes back to the iPhone’s voice.', [
    { text: 'Cancel', style: 'cancel' },
    { text: 'Delete', style: 'destructive', onPress: () => void removeNatural() },
  ]);
}

const styles = StyleSheet.create({
  track: { height: spacing.xs, borderRadius: radii.sm, backgroundColor: colors.line },
  done: { height: spacing.xs, borderRadius: radii.sm, backgroundColor: colors.fg },
});
