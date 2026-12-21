import * as Clipboard from 'expo-clipboard';
import * as Haptics from 'expo-haptics';
import { useState } from 'react';
import { Linking, StyleSheet, View } from 'react-native';

import { Button, Card, colors, ListRow, radii, Screen, spacing, Text } from '@/design-system';

/** Links a shortcut can open. Each opens a screen in the app; none of them does anything on its own. */
export const SHORTCUT_LINKS = [
  { phrase: 'Ask Nyx', url: 'sentinel://nyx?mode=voice', what: 'Opens Nyx listening' },
  { phrase: 'Morning brief', url: 'sentinel://brief', what: 'Nyx reads your brief' },
  { phrase: 'My tasks', url: 'sentinel://w/tasks', what: 'Opens your task list' },
  { phrase: 'My day', url: 'sentinel://w/day', what: 'Opens your constellation' },
] as const;

const STEPS = [
  'Copy a link below.',
  'Open Shortcuts and tap + to make a new shortcut.',
  'Add the action “Open URLs” and paste the link into it.',
  'Rename the shortcut to what you’ll say, like “Ask Nyx”.',
  'Say “Hey Siri, Ask Nyx”. You can also add it to the Home Screen or the Action button.',
];

/** How to talk to Nyx through Siri: a shortcut that opens one of the app's links. */
export function SiriGuideScreen() {
  const [copied, setCopied] = useState<string | null>(null);

  const copy = async (url: string) => {
    await Clipboard.setStringAsync(url);
    void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    setCopied(url);
  };

  return (
    <Screen eyebrow="Siri & Shortcuts" title="Hey Siri, ask Nyx">
      <Text tone="secondary">
        Siri can open Sentinel with a shortcut you make once. It takes about a minute.
      </Text>

      <Card label="How to set it up">
        {STEPS.map((step, i) => (
          <View key={step} style={styles.step}>
            <View style={styles.num}>
              <Text variant="label">{i + 1}</Text>
            </View>
            <Text style={styles.flex}>{step}</Text>
          </View>
        ))}
      </Card>

      <Card label="Links to copy" flush>
        {SHORTCUT_LINKS.map((link, i) => (
          <ListRow
            key={link.url}
            first={i === 0}
            title={`“${link.phrase}”`}
            subtitle={link.what}
            detail={copied === link.url ? 'Copied' : 'Copy'}
            onPress={() => void copy(link.url)}
            accessibilityHint={`Copies ${link.url}`}
          />
        ))}
      </Card>

      <Button
        label="Open Shortcuts"
        onPress={() => void Linking.openURL('shortcuts://create-shortcut').catch(() => undefined)}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  step: { flexDirection: 'row', gap: spacing.md, alignItems: 'flex-start' },
  num: {
    width: 24,
    height: 24,
    borderRadius: radii.sm,
    borderWidth: 1,
    borderColor: colors.lineStrong,
    alignItems: 'center',
    justifyContent: 'center',
  },
  flex: { flex: 1 },
});
