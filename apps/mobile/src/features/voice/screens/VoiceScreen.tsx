import { useEffect, useState } from 'react';

import { Button, Card, ListRow, Screen, Text } from '@/design-system';

import { tryNaturalAgain } from '../api/naturalVoice';
import { speak, stopSpeaking } from '../api/speak';
import { Chosen } from '../components/Chosen';
import { ElevenLabsSection } from '../components/ElevenLabsSection';
import { NaturalSection } from '../components/NaturalSection';
import { useVoiceStore, type VoiceSource } from '../store/voiceStore';

const SOURCES: readonly { value: VoiceSource; title: string; subtitle: string }[] = [
  { value: 'phone', title: 'iPhone', subtitle: 'Built in' },
  { value: 'natural', title: 'Natural', subtitle: 'Free, runs on this iPhone, big download' },
  { value: 'elevenlabs', title: 'ElevenLabs', subtitle: 'Your own key, voice and credits' },
];

/** Nyx's voice: the iPhone's own, a natural one that runs on it, or the person's ElevenLabs. */
export function VoiceScreen() {
  const { source, problem, set, retry } = useVoiceStore();
  const [talking, setTalking] = useState(false);
  useEffect(() => () => stopSpeaking(), []);

  const hear = async () => {
    setTalking(true);
    await speak('Hi, it’s Nyx. This is how I sound now.', { patient: true });
    setTalking(false);
  };
  const tryAgain = () => {
    if (source === 'natural') tryNaturalAgain();
    retry();
    void hear();
  };

  return (
    <Screen title="Nyx’s voice" subtitle="Pick how Nyx sounds when she speaks.">
      <Card flush>
        {SOURCES.map((s, i) => (
          <ListRow
            key={s.value}
            first={i === 0}
            title={s.title}
            subtitle={s.subtitle}
            right={s.value === source ? <Chosen /> : undefined}
            accessibilityHint="Uses this voice"
            onPress={() => set({ source: s.value })}
          />
        ))}
        <ListRow
          title={talking ? 'Stop' : 'Hear Nyx'}
          onPress={() => (talking ? stopSpeaking() : void hear())}
        />
      </Card>
      {problem ? (
        <>
          <Text tone="danger">{problem} Nyx is using the iPhone’s voice for now.</Text>
          <Button label="Try again" variant="secondary" disabled={talking} onPress={tryAgain} />
        </>
      ) : null}
      {source === 'natural' ? <NaturalSection /> : null}
      {source === 'elevenlabs' ? <ElevenLabsSection /> : null}
    </Screen>
  );
}
