import type { ReactNode } from 'react';
import { RefreshControl, ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { PlanetSpinner } from '../planet/Planet';
import { colors, gutter, spacing } from '../tokens';
import { Text } from './Text';

type ScreenProps = {
  /** Small mono line above the title, such as the date. */
  eyebrow?: string;
  title?: string;
  subtitle?: string;
  children: ReactNode;
  /** Pull to refresh. */
  onRefresh?: () => void;
  refreshing?: boolean;
  right?: ReactNode;
};

/** A scrolling page with the big title, the 16px gutter and pull to refresh. */
export function Screen({
  eyebrow,
  title,
  subtitle,
  children,
  onRefresh,
  refreshing,
  right,
}: ScreenProps) {
  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ScrollView
        contentContainerStyle={styles.content}
        refreshControl={
          onRefresh ? (
            <RefreshControl
              refreshing={refreshing ?? false}
              onRefresh={onRefresh}
              // The planet below stands in for the system spinner.
              tintColor={colors.transparent}
            />
          ) : undefined
        }
      >
        {refreshing ? (
          <View style={styles.spinner}>
            <PlanetSpinner size={44} label="Refreshing" />
          </View>
        ) : null}
        {title ? (
          <View style={styles.header}>
            <View style={styles.titles}>
              {eyebrow ? (
                <Text variant="label" tone="secondary">
                  {eyebrow}
                </Text>
              ) : null}
              <Text variant="display" accessibilityRole="header">
                {title}
              </Text>
              {subtitle ? <Text tone="secondary">{subtitle}</Text> : null}
            </View>
            {right}
          </View>
        ) : null}
        {children}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.bg },
  content: { padding: gutter, gap: spacing.lg, paddingBottom: spacing.xxl * 2 },
  header: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: spacing.md,
    paddingTop: spacing.sm,
    paddingBottom: spacing.xs,
  },
  titles: { flex: 1, gap: spacing.xs },
  spinner: { alignItems: 'center', marginBottom: -spacing.sm },
});
