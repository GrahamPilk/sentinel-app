import { StyleSheet, View } from 'react-native';

import { Button, colors, spacing, Text } from '@/design-system';

import { timeLeft, type Approval } from '../logic/approvals';

/** One prompt: who's asking, what they want to run, and the two answers. */
export function ApprovalRow({
  approval,
  busy,
  first,
  onAnswer,
}: {
  approval: Approval;
  busy: boolean;
  first?: boolean;
  onAnswer: (allow: boolean) => void;
}) {
  const who = [approval.agent, approval.project].filter(Boolean).join(' · ') || 'An agent';
  return (
    <View style={[styles.row, !first && styles.divider]}>
      <View style={styles.head}>
        <Text variant="bodyStrong" numberOfLines={1} style={styles.who}>
          {who}
        </Text>
        <Text variant="label" tone="faint">
          {timeLeft(approval)}
        </Text>
      </View>
      <View style={styles.call}>
        <Text variant="mono" numberOfLines={4} selectable>
          {approval.summary || approval.tool}
        </Text>
      </View>
      {approval.reason ? (
        <Text variant="caption" tone="secondary" numberOfLines={2}>
          {approval.reason}
        </Text>
      ) : null}
      <View style={styles.actions}>
        <View style={styles.action}>
          <Button
            label="Deny"
            variant="secondary"
            disabled={busy}
            onPress={() => onAnswer(false)}
          />
        </View>
        <View style={styles.action}>
          <Button label="Approve" disabled={busy} onPress={() => onAnswer(true)} />
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { padding: spacing.lg, gap: spacing.sm },
  divider: { borderTopWidth: 1, borderTopColor: colors.line },
  head: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  who: { flex: 1 },
  call: {
    backgroundColor: colors.panelHigh,
    borderRadius: 4,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
  },
  actions: { flexDirection: 'row', gap: spacing.sm },
  action: { flex: 1 },
});
