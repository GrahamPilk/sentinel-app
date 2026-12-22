import * as Haptics from 'expo-haptics';
import { useState } from 'react';
import { Alert, StyleSheet, View } from 'react-native';

import { Button, Card, ListRow, spacing, Text, TextField } from '@/design-system';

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
import { Chosen } from './Chosen';
import { CodeScanner } from './CodeScanner';

/** The person's own ElevenLabs key, voice and model. */
export function ElevenLabsSection() {
  const hasKey = useHasVoiceKey().data;
  const [scanning, setScanning] = useState(false);
  const [note, setNote] = useState<string | null>(null);
  const apply = useApplyVoiceCode();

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

  if (scanning) {
    return (
      <Card label="Scan from Sentinel Code">
        <CodeScanner onCode={scanned} onCancel={() => setScanning(false)} />
      </Card>
    );
  }
  return (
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
  const voiceId = useVoiceStore((s) => s.voiceId);
  const set = useVoiceStore((s) => s.set);
  const [search, setSearch] = useState('');
  const [find, setFind] = useState('');
  const [pasted, setPasted] = useState('');
  const [wrong, setWrong] = useState(false);
  const voices = useVoices(find, true);
  const list = voices.data?.voices ?? [];

  const pick = (id: string, name: string) => set({ voiceId: id, voiceName: name });
  const paste = () => {
    const id = pasted.trim();
    setWrong(!isVoiceId(id));
    if (!isVoiceId(id)) return;
    pick(id, list.find((v) => v.id === id)?.name ?? '');
    setPasted('');
  };

  return (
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
