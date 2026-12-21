import * as Haptics from 'expo-haptics';
import { router, useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { ScrollView } from 'react-native-gesture-handler';
import Animated, { FadeIn, FadeOut, LinearTransition } from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';

import {
  BrandMark,
  Button,
  CheckButton,
  colors,
  EmptyState,
  gutter,
  Icon,
  PressableScale,
  radii,
  SortableGrid,
  spacing,
  Text,
} from '@/design-system';
import { editLine, greeting, NyxModeToggle, useNyxStore } from '@/features/nyx';

import { TodayPulse } from '../components/TodayPulse';
import { WidgetFrame } from '../components/WidgetFrame';
import { SIZE_SPAN, WIDGET_BY_KIND, WIDGETS, type HomeItem } from '../logic/widgets';
import { removeWidget, useHomeStore } from '../store/homeStore';
import { WidgetBody } from '../widgets/WidgetBody';

/** Half a square: a small widget is two rows, Nyx's strip is one. */
const ROW_HEIGHT = 68;
const GAP = 12;

/**
 * Today: a home screen of widgets. Tap one to open it full screen, hold one to rearrange,
 * resize or remove them. Nyx sits top right, as a chat / talk switch.
 */
export function TodayScreen() {
  const { items, editing, setEditing, resize, reorder } = useHomeStore();
  const nyxMode = useNyxStore((s) => s.mode);
  const [dragging, setDragging] = useState(false);
  const [seed] = useState(() => Date.now());
  const now = new Date();
  const canAdd = items.length < WIDGETS.length;

  // Leaving Today ends edit mode, like going back to the home screen.
  useFocusEffect(useCallback(() => () => setEditing(false), [setEditing]));

  const startEditing = () => {
    if (editing) return;
    void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
    setEditing(true);
  };

  const open = (item: HomeItem) => {
    if (item.kind === 'nyx') router.push({ pathname: '/nyx', params: { mode: nyxMode } });
    else router.push({ pathname: '/w/[kind]', params: { kind: item.kind } });
  };

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ScrollView contentContainerStyle={styles.content} scrollEnabled={!dragging}>
        <View style={styles.brandRow}>
          <BrandMark width={52} />
          {editing ? null : <NyxModeToggle />}
        </View>
        <View style={styles.header}>
          <View style={styles.titles}>
            <Text variant="label" tone="secondary">
              {now.toLocaleDateString(undefined, {
                weekday: 'long',
                month: 'short',
                day: 'numeric',
              })}
            </Text>
            <Text variant="display" accessibilityRole="header">
              {editing ? 'Edit Today' : greeting(now)}
            </Text>
          </View>
        </View>
        {editing ? null : <TodayPulse />}

        {editing ? (
          <Animated.View
            entering={FadeIn.duration(160)}
            exiting={FadeOut.duration(120)}
            style={styles.editBar}
          >
            <Text variant="footnote" tone="secondary" style={styles.flex}>
              {editLine(seed)}
            </Text>
            {canAdd ? (
              <PressableScale
                accessibilityRole="button"
                accessibilityLabel="Add a widget"
                hitSlop={7}
                onPress={() => router.push('/add-widget')}
                style={styles.pill}
              >
                <Icon name="plus" size={12} color={colors.fg} />
                <Text variant="footnote">Widget</Text>
              </PressableScale>
            ) : null}
            <CheckButton
              label="Done editing Today"
              onPress={() => setEditing(false)}
              size={30}
              accent
            />
          </Animated.View>
        ) : null}

        {items.length === 0 ? (
          <EmptyState
            title="A blank Today"
            body="Bold. Add a widget to bring something back."
            action={
              <Button
                label="Add a widget"
                variant="secondary"
                onPress={() => router.push('/add-widget')}
              />
            }
          />
        ) : (
          <Animated.View layout={LinearTransition.duration(180)}>
            <SortableGrid
              items={items.map((item) => ({ ...item, key: item.id, span: SIZE_SPAN[item.size] }))}
              columns={2}
              rowHeight={ROW_HEIGHT}
              gap={GAP}
              editing={editing}
              onDragChange={setDragging}
              testID="today-grid"
              onReorder={reorder}
              renderItem={(item, { dragging: isDragging }) => {
                const info = WIDGET_BY_KIND.get(item.kind)!;
                return (
                  <WidgetFrame
                    title={info.title}
                    icon={info.icon}
                    accent={item.kind === 'nyx'}
                    editing={editing}
                    dragging={isDragging}
                    size={item.size}
                    canResize={info.sizes.length > 1}
                    onOpen={() => open(item)}
                    onLongPress={startEditing}
                    onRemove={() => {
                      void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                      removeWidget(item.id);
                    }}
                    onResize={() => {
                      void Haptics.selectionAsync();
                      resize(item.id);
                    }}
                  >
                    <WidgetBody kind={item.kind} size={item.size} editing={editing} />
                  </WidgetFrame>
                );
              }}
            />
          </Animated.View>
        )}

        {!editing && items.length > 0 ? (
          <PressableScale
            accessibilityRole="button"
            accessibilityLabel="Edit Today"
            onPress={startEditing}
            style={styles.editHint}
          >
            <Icon name="square.grid.2x2" size={12} color={colors.faint} />
            <Text variant="caption" tone="faint">
              Hold any widget to rearrange
            </Text>
          </PressableScale>
        ) : null}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.bg },
  content: { padding: gutter, gap: spacing.lg, paddingBottom: spacing.xxl * 2 },
  brandRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  header: { flexDirection: 'row', alignItems: 'flex-end', gap: spacing.md, marginTop: -spacing.xs },
  titles: { flex: 1, gap: spacing.xs },
  flex: { flex: 1 },
  editBar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    padding: spacing.sm,
    paddingLeft: spacing.md,
    borderRadius: radii.md,
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: colors.panel,
  },
  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    height: 30,
    paddingHorizontal: spacing.md,
    borderRadius: radii.md,
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: colors.panelHigh,
  },
  editHint: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.xs + 2,
    paddingVertical: spacing.sm,
  },
});
