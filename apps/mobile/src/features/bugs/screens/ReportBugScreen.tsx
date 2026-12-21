import { useState } from 'react';
import { Pressable, StyleSheet, TextInput, View } from 'react-native';

import {
  Button,
  Card,
  colors,
  fontFamilies,
  ListRow,
  radii,
  Screen,
  spacing,
  Text,
} from '@/design-system';
import { isNotConnectedError } from '@/lib/supabase';
import { timeAgo } from '@/lib/time';

import { useMyBugReports, useSendBugReport } from '../hooks/useBugReports';
import {
  BUG_MAX,
  BUG_PRODUCTS,
  checkBug,
  productLabel,
  statusLabel,
  type BugProduct,
} from '../logic/bugs';

/** Report a bug in any Sentinel product, and see what happened to the ones you sent. */
export function ReportBugScreen() {
  const [product, setProduct] = useState<BugProduct | null>(null);
  const [draft, setDraft] = useState('');
  const [problem, setProblem] = useState<string | null>(null);
  const [sent, setSent] = useState(false);
  const send = useSendBugReport();
  const mine = useMyBugReports();

  const submit = () => {
    setSent(false);
    if (!product) return setProblem('Pick the product first.');
    const checked = checkBug(draft);
    if (!checked.ok) return setProblem(checked.reason);
    setProblem(null);
    send.mutate(
      { product, body: checked.body },
      {
        onSuccess: () => {
          setDraft('');
          setProduct(null);
          setSent(true);
        },
        onError: (error) =>
          setProblem(
            isNotConnectedError(error)
              ? "Bug reports aren't switched on yet. Try again soon."
              : error.message.includes('Too many')
                ? error.message
                : "Couldn't send that. Check your connection and try again.",
          ),
      },
    );
  };

  return (
    <Screen title="Report a bug" subtitle="It goes straight to the person who builds Sentinel.">
      <Card label="Which product?">
        <View style={styles.chips} accessibilityRole="radiogroup">
          {BUG_PRODUCTS.map((p) => {
            const on = product === p.value;
            return (
              <Pressable
                key={p.value}
                accessibilityRole="radio"
                accessibilityState={{ checked: on }}
                accessibilityLabel={p.label}
                onPress={() => setProduct(p.value)}
                style={[styles.chip, on && styles.chipOn]}
              >
                <Text variant="footnote" tone={on ? 'onAccent' : 'primary'}>
                  {p.label}
                </Text>
              </Pressable>
            );
          })}
        </View>
      </Card>
      <Card label="What went wrong?">
        <TextInput
          value={draft}
          onChangeText={setDraft}
          multiline
          maxLength={BUG_MAX}
          placeholder="What you did, what you expected, and what happened instead."
          placeholderTextColor={colors.faint}
          selectionColor={colors.nyx}
          accessibilityLabel="Describe the bug"
          style={styles.input}
        />
        {problem ? <Text tone="danger">{problem}</Text> : null}
        {sent ? <Text tone="success">Sent. Thanks, that really helps.</Text> : null}
        <Button label="Send report" onPress={submit} loading={send.isPending} />
      </Card>
      {mine.connected && (mine.data?.length ?? 0) > 0 ? (
        <Card label="Your reports" flush>
          {mine.data!.map((r, i) => (
            <ListRow
              key={r.id}
              first={i === 0}
              title={r.body.split('\n')[0]!.slice(0, 80)}
              subtitle={`${productLabel(r.product)} · ${r.createdAt ? timeAgo(r.createdAt) : ''}`}
              right={
                <Text variant="label" tone={r.status === 'fixed' ? 'success' : 'secondary'}>
                  {statusLabel(r.status)}
                </Text>
              }
            />
          ))}
        </Card>
      ) : null}
    </Screen>
  );
}

const styles = StyleSheet.create({
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  chip: {
    minHeight: 36,
    justifyContent: 'center',
    paddingHorizontal: spacing.md,
    borderRadius: radii.md,
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: colors.panelHigh,
  },
  chipOn: { backgroundColor: colors.nyx, borderColor: colors.nyx },
  input: {
    minHeight: 140,
    textAlignVertical: 'top',
    borderRadius: radii.md,
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: colors.panelHigh,
    color: colors.fg,
    padding: spacing.md,
    fontFamily: fontFamilies.sans,
    fontSize: 15,
  },
});
