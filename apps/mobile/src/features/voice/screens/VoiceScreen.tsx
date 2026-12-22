import * as Haptics from 'expo-haptics';
import { useEffect, useState } from 'react';
import { Alert, StyleSheet, View } from 'react-native';

import {
  Button,
  Card,
  colors,
  Icon,
  ListRow,
  Screen,
  spacing,
  Text,
  TextField,
  Toggle,
} from '@/design-system';

import { speak, stopSpeaking } from '../api/speak';
import { CodeScanner } from '../components/CodeScanner';
import {
  useApplyVoiceCode,
  useHasVoiceKey,
  useRemoveVoiceKey,
  useSaveVoiceKey,
  useVoices,
} from '../hooks/useVoice';
import { isVoiceId, MODELS } from '../logic/elevenLabs';
import type { VoiceCode } from '../logic/voiceCode';
import { useVoiceStore } from '../store/voiceStore';

const Chosen = () => (
  <View accessibilityLabel="Selected">
    <Icon name="checkmark" size={16} color={colors.fg} />
  </View>
);

/** Nyx's voice: the iPhone's own, or one from the person's ElevenLabs account. */
export function VoiceScreen() {
  const hasKey = useHasVoiceKey().data;
  const [scanning, setScanning] = useState(false);
  const [note, setNote] = useState<string | null>(null);
  const apply = useApplyVoiceCode();
  useEffect(() => () => stopSpeaking(), []);

  const scanned = (code: VoiceCode) => {
    setScanning(false);
    apply.mutate(code, {
      onSuccess: () => {
        void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
        setNote(
          code.voiceId
            ? `Got it. Nyx now speaks with ${code.voiceName || 'your voice'}.`
            : 'Got your key. Now pick a voice.',
        );
      },
    });
  };

  return (
    <Screen
      title="Nyx’s voice"
      subtitle="Nyx can speak with a voice from your own ElevenLabs account. It uses your credits."
    >
      {scanning ? (
        <Card label="Scan from Sentinel Code">
          <CodeScanner onCode={scanned} onCancel={() => setScanning(false)} />
        </Card>
      ) : (
        <>
          {note ? <Text tone="success">{note}</Text> : null}
          {apply.isError ? (
            <Text tone="danger">Couldn’t save the key on this iPhone. Try again.</Text>
          ) : null}
          {hasKey === undefined ? null : hasKey ? (
            <>
              <VoiceCard />
              <ModelCard />
              <KeyCard onScan={() => setScanning(true)} onRemoved={() => setNote(null)} />
            </>
          ) : (
            <AddKey onScan={() => setScanning(true)} />
          )}
        </>
      )}
    </Screen>
  );
}

function AddKey({ onScan }: { onScan: () => void }) {
  const [draft, setDraft] = useState('');
  const save = useSaveVoiceKey();
  return (
    <>
      <Card label="From your computer">
        <Text tone="secondary">
          If your key is in Sentinel Code, scan it. The key goes straight from screen to phone.
        </Text>
        <Button label="Scan from Sentinel Code" onPress={onScan} />
      </Card>
      <Card label="Or type it">
        <TextField
          label="ElevenLabs API key"
          value={draft}
          onChangeText={setDraft}
          secureTextEntry
          autoCapitalize="none"
          autoCorrect={false}
          autoComplete="off"
          textContentType="none"
        />
        {save.isError ? <Text tone="danger">{save.error.message}</Text> : null}
        <Button
          label="Save key"
          variant="secondary"
          loading={save.isPending}
          disabled={!draft.trim()}
          onPress={() => save.mutate(draft, { onSuccess: () => setDraft('') })}
        />
        <Text variant="caption" tone="faint">
          From elevenlabs.io, under API keys. Limit it to Text to Speech and Voices: Read, and give
          it a credit limit. It’s kept in this iPhone’s keychain.
        </Text>
      </Card>
    </>
  );
}

function VoiceCard() {
  const { on, voiceId, voiceName, problem, set } = useVoiceStore();
  const [search, setSearch] = useState('');
  const [find, setFind] = useState('');
  const [pasted, setPasted] = useState('');
  const [wrong, setWrong] = useState(false);
  const [talking, setTalking] = useState(false);
  const voices = useVoices(find, true);
  const list = voices.data?.voices ?? [];

  const pick = (id: string, name: string) => set({ on: true, voiceId: id, voiceName: name });
  const paste = () => {
    const id = pasted.trim();
    setWrong(!isVoiceId(id));
    if (!isVoiceId(id)) return;
    pick(id, list.find((v) => v.id === id)?.name ?? '');
    setPasted('');
  };
  const hear = async () => {
    setTalking(true);
    await speak('Hi, it’s Nyx. This is how I sound now.');
    setTalking(false);
  };

  return (
    <>
      <Card flush>
        <ListRow
          first
          title="Use my ElevenLabs voice"
          subtitle={voiceId ? voiceName || voiceId : 'Pick a voice below'}
          right={
            <Toggle
              label="Use my ElevenLabs voice"
              value={on}
              disabled={!voiceId}
              onValueChange={(next) => set({ on: next })}
            />
          }
        />
        <ListRow
          title={talking ? 'Stop' : 'Hear Nyx'}
          onPress={() => (talking ? stopSpeaking() : void hear())}
        />
      </Card>
      {problem ? (
        <Text tone="danger">{problem} Nyx is using the iPhone’s voice for now.</Text>
      ) : null}

      <Card label="Voice" flush>
        {voices.data?.more || find ? (
          <View style={styles.pad}>
            <TextField
              label="Find a voice"
              value={search}
              onChangeText={setSearch}
              onSubmitEditing={() => setFind(search.trim())}
              returnKeyType="search"
              autoCorrect={false}
              maxLength={80}
            />
          </View>
        ) : null}
        {list.map((v) => (
          <ListRow
            key={v.id}
            title={v.name}
            subtitle={v.detail || undefined}
            right={v.id === voiceId ? <Chosen /> : undefined}
            accessibilityHint="Uses this voice"
            onPress={() => pick(v.id, v.name)}
          />
        ))}
        <View style={styles.pad}>
          {voices.isPending ? <Text tone="secondary">Getting your voices…</Text> : null}
          {voices.isError ? (
            <Text tone="secondary">{voices.error.message} You can paste a voice ID.</Text>
          ) : null}
          {voices.isSuccess && list.length === 0 ? (
            <Text tone="secondary">No voices found.</Text>
          ) : null}
          <TextField
            label="Or paste a voice ID"
            value={pasted}
            onChangeText={(t) => {
              setPasted(t);
              setWrong(false);
            }}
            onSubmitEditing={paste}
            returnKeyType="done"
            autoCapitalize="none"
            autoCorrect={false}
            maxLength={64}
          />
          {wrong ? (
            <Text tone="danger">That voice ID doesn’t look right. Copy it from ElevenLabs.</Text>
          ) : null}
          {pasted.trim() ? (
            <Button label="Use this voice" variant="secondary" onPress={paste} />
          ) : null}
        </View>
      </Card>
    </>
  );
}

function ModelCard() {
  const model = useVoiceStore((s) => s.model);
  const set = useVoiceStore((s) => s.set);
  return (
    <Card label="Model" flush>
      {MODELS.map((m, i) => (
        <ListRow
          key={m.value}
          first={i === 0}
          title={m.label}
          subtitle={m.detail}
          right={m.value === model ? <Chosen /> : undefined}
          accessibilityHint="Uses this model"
          onPress={() => set({ model: m.value })}
        />
      ))}
    </Card>
  );
}

function KeyCard({ onScan, onRemoved }: { onScan: () => void; onRemoved: () => void }) {
  const remove = useRemoveVoiceKey();
  const confirm = () =>
    Alert.alert('Remove your ElevenLabs key?', 'Nyx goes back to the iPhone’s voice.', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Remove',
        style: 'destructive',
        onPress: () => remove.mutate(undefined, { onSuccess: onRemoved }),
      },
    ]);
  return (
    <Card label="Your key" flush>
      <ListRow
        first
        title="Scan from Sentinel Code"
        subtitle="Replaces the key and voice on this phone"
        onPress={onScan}
      />
      <ListRow
        title="Remove key"
        subtitle="It’s in this iPhone’s keychain"
        onPress={remove.isPending ? undefined : confirm}
      />
    </Card>
  );
}

const styles = StyleSheet.create({
  pad: { padding: spacing.lg, gap: spacing.md },
});
