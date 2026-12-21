import { useState } from 'react';
import { StyleSheet, TextInput, View } from 'react-native';

import { colors, fontFamilies, IconButton, radii, spacing } from '@/design-system';

import { MESSAGE_MAX_CHARS } from '../logic/conversation';

type ComposerProps = {
  onSend: (text: string) => void;
  busy: boolean;
};

export function Composer({ onSend, busy }: ComposerProps) {
  const [text, setText] = useState('');
  const canSend = text.trim().length > 0 && !busy;
  const send = () => {
    if (!canSend) return;
    onSend(text);
    setText('');
  };
  return (
    <View style={styles.wrap}>
      <TextInput
        accessibilityLabel="Message Nyx"
        placeholder="Ask Nyx anything"
        placeholderTextColor={colors.faint}
        selectionColor={colors.nyx}
        value={text}
        onChangeText={setText}
        maxLength={MESSAGE_MAX_CHARS}
        multiline
        style={styles.input}
        returnKeyType="send"
        submitBehavior="submit"
        onSubmitEditing={send}
      />
      <IconButton icon="arrow.up" label="Send" onPress={send} accent={canSend} size={36} />
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: spacing.sm,
    padding: spacing.sm,
    borderTopWidth: 1,
    borderTopColor: colors.line,
    backgroundColor: colors.bg,
  },
  input: {
    flex: 1,
    minHeight: 36,
    maxHeight: 120,
    paddingHorizontal: spacing.md,
    paddingTop: 9,
    paddingBottom: 9,
    borderRadius: radii.md,
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: colors.panel,
    color: colors.fg,
    fontFamily: fontFamilies.sans,
    fontSize: 15,
  },
});
