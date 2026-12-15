import { StyleSheet, View } from 'react-native';

import { Card, EmptyState, spacing, Text } from '@/design-system';

import { latestNotes } from '../logic/code';
import type { NyxNote } from '../logic/types';

export function NyxMemory({ notes }: { notes: NyxNote[] }) {
  return (
    <Card label={`Nyx remembers · ${notes.length}`}>
      {notes.length === 0 ? (
        <EmptyState title="No notes yet" body="Ask Nyx to remember something on your PC." />
      ) : (
        <View style={styles.list}>
          {latestNotes(notes, 5).map((note) => (
            <Text key={note.id} variant="footnote">
              {note.text}
            </Text>
          ))}
        </View>
      )}
    </Card>
  );
}

const styles = StyleSheet.create({ list: { gap: spacing.sm } });
