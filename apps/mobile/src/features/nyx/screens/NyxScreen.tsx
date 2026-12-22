import { router } from 'expo-router';
import { useEffect, useRef } from 'react';
import {
  FlatList,
  KeyboardAvoidingView,
  StyleSheet,
  useWindowDimensions,
  View,
} from 'react-native';
import Animated, { FadeIn } from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';

import {
  Button,
  colors,
  gutter,
  IconButton,
  PressableScale,
  radii,
  spacing,
  Text,
} from '@/design-system';

import { useNyxIsland } from '@/features/island';
import { speak, stopSpeaking, useVoiceStore } from '@/features/voice';

import { Composer } from '../components/Composer';
import { MessageBubble } from '../components/MessageBubble';
import { NyxModeToggle } from '../components/NyxModeToggle';
import { NyxOrb } from '../components/NyxOrb';
import { useNyxChat } from '../hooks/useNyxChat';
import { useNyxVoice, type VoiceProblem } from '../hooks/useNyxVoice';
import { greeting, nyxLine } from '../logic/nyxLine';
import { useNyxStore, type NyxMode } from '../store/nyxStore';
import { speakable } from '../logic/conversation';
import { useTodaySignals } from '../hooks/useTodaySignals';

const STARTERS = [
  'How does my day look?',
  'What should I do next?',
  'Plan my training week',
  'Anything I’m forgetting?',
];

export function NyxScreen({ initialMode }: { initialMode?: NyxMode }) {
  const mode = useNyxStore((s) => s.mode);
  const setMode = useNyxStore((s) => s.setMode);

  useEffect(() => {
    if (initialMode) setMode(initialMode);
  }, [initialMode, setMode]);

  return (
    <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
      <View style={styles.header}>
        <IconButton icon="xmark" label="Close Nyx" onPress={() => router.back()} size={34} />
        <View style={styles.headerTitle}>
          <Text variant="heading">Nyx</Text>
          <Text variant="label" tone="faint">
            {mode === 'chat' ? 'chat' : 'voice'}
          </Text>
        </View>
        <NyxModeToggle inline />
      </View>
      {mode === 'chat' ? <ChatMode /> : <VoiceMode onUseChat={() => setMode('chat')} />}
    </SafeAreaView>
  );
}

function ChatMode() {
  const messages = useNyxStore((s) => s.messages);
  const speakInChat = useNyxStore((s) => s.speakInChat);
  const chat = useNyxChat();
  const { signals } = useTodaySignals();
  const list = useRef<FlatList>(null);
  const reversed = [...messages].reverse();
  useEffect(() => () => stopSpeaking(), []);

  const send = (text: string) =>
    chat.mutate(
      { text, mode: 'chat' },
      {
        onSuccess: (result) => {
          if (result && speakInChat && !result.failed) void speak(speakable(result.reply));
        },
      },
    );

  return (
    <KeyboardAvoidingView style={styles.flex} behavior="padding">
      {messages.length === 0 ? (
        <View style={styles.empty}>
          <NyxOrb size={88} state={chat.isPending ? 'thinking' : 'idle'} />
          <Text variant="title" style={styles.center}>
            {greeting(new Date())}.
          </Text>
          <Text tone="secondary" style={styles.center}>
            {nyxLine(signals)}
          </Text>
          <View style={styles.starters}>
            {STARTERS.map((s) => (
              <PressableScale
                key={s}
                accessibilityRole="button"
                onPress={() => send(s)}
                style={styles.starter}
              >
                <Text variant="footnote">{s}</Text>
              </PressableScale>
            ))}
          </View>
        </View>
      ) : (
        <FlatList
          ref={list}
          inverted
          data={reversed}
          keyExtractor={(m) => m.id}
          renderItem={({ item }) => <MessageBubble message={item} />}
          contentContainerStyle={styles.messages}
          keyboardDismissMode="interactive"
          ListHeaderComponent={
            chat.isPending ? (
              <Animated.View entering={FadeIn} style={styles.thinking}>
                <NyxOrb size={22} state="thinking" />
                <Text variant="caption" tone="faint">
                  Nyx is thinking
                </Text>
              </Animated.View>
            ) : undefined
          }
        />
      )}
      <Composer onSend={send} busy={chat.isPending} />
    </KeyboardAvoidingView>
  );
}

const PROBLEM_TEXT: Record<Exclude<VoiceProblem, null>, string> = {
  needs_build:
    'Talking needs the Sentinel app build. Expo Go can’t run speech recognition, so chat for now.',
  no_permission: 'Sentinel needs the microphone and speech recognition. Turn them on in Settings.',
  unavailable: 'Speech recognition isn’t available on this iPhone right now.',
};

function VoiceMode({ onUseChat }: { onUseChat: () => void }) {
  const chat = useNyxChat();
  const messages = useNyxStore((s) => s.messages);
  const voice = useNyxVoice({
    handsFree: true,
    onUtterance: async (text) => {
      const result = await chat.mutateAsync({ text, mode: 'voice' });
      return result?.reply ?? null;
    },
  });
  const ownVoiceProblem = useVoiceStore((s) => s.problem);
  const lastNyx = [...messages].reverse().find((m) => m.role === 'nyx');
  useNyxIsland(
    voice.state,
    voice.state === 'listening' && voice.heard ? voice.heard : (lastNyx?.text ?? 'Go ahead.'),
    true,
  );

  useEffect(() => {
    // Opening voice mode starts listening, like pressing the notch's hotkey.
    void voice.tap();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const { width } = useWindowDimensions();
  // The planet fills the width: the ring and its ripples need the room.
  const planetSize = Math.min(width, 440);

  const hint = {
    idle: 'Tap to talk',
    listening: 'Listening. Tap when you’re done.',
    thinking: 'Thinking',
    speaking: 'Tap to cut in',
  }[voice.state];

  return (
    <View style={styles.voice}>
      <View style={styles.voiceTop}>
        {voice.state === 'listening' && voice.heard ? (
          <Text variant="title" style={styles.center}>
            {voice.heard}
          </Text>
        ) : lastNyx ? (
          <Text variant="heading" tone="secondary" style={styles.center} numberOfLines={8}>
            {lastNyx.text}
          </Text>
        ) : (
          <Text variant="title" style={styles.center}>
            {greeting(new Date())}. What’s up?
          </Text>
        )}
      </View>
      <PressableScale
        accessibilityRole="button"
        accessibilityLabel={hint}
        onPress={voice.tap}
        scaleTo={0.94}
        style={styles.orbButton}
      >
        <NyxOrb size={planetSize} state={voice.state} level={voice.level} />
      </PressableScale>
      <View style={styles.voiceBottom}>
        {voice.problem ? (
          <>
            <Text tone="secondary" style={styles.center}>
              {PROBLEM_TEXT[voice.problem]}
            </Text>
            <Button label="Chat instead" variant="secondary" onPress={onUseChat} />
          </>
        ) : (
          <Text variant="label" tone={voice.state === 'idle' ? 'faint' : 'accent'}>
            {hint}
          </Text>
        )}
        {ownVoiceProblem ? (
          <Text variant="caption" tone="faint" style={styles.center}>
            {ownVoiceProblem} Using the iPhone’s voice for now.
          </Text>
        ) : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.bg },
  flex: { flex: 1 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    paddingHorizontal: gutter,
    paddingVertical: spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: colors.line,
  },
  headerTitle: { flex: 1, alignItems: 'center', gap: 1 },
  center: { textAlign: 'center' },
  empty: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.md,
    paddingHorizontal: spacing.xl,
  },
  starters: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: spacing.sm,
    marginTop: spacing.md,
  },
  starter: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: radii.md,
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: colors.panel,
  },
  messages: { paddingHorizontal: gutter, paddingVertical: spacing.md },
  thinking: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingVertical: spacing.sm,
  },
  voice: { flex: 1, alignItems: 'center', justifyContent: 'space-between', padding: spacing.xl },
  voiceTop: { flex: 1, justifyContent: 'center', alignSelf: 'stretch' },
  orbButton: { marginHorizontal: -spacing.xl },
  voiceBottom: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: spacing.md },
});
