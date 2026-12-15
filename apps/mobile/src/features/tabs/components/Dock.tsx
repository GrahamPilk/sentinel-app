import * as Haptics from 'expo-haptics';
import { router } from 'expo-router';
import type { BottomTabBarProps } from 'expo-router/js-tabs';
import { Pressable, StyleSheet, View } from 'react-native';
import Animated, { FadeIn, FadeOut } from 'react-native-reanimated';

import {
  CheckButton,
  colors,
  fontFamilies,
  Icon,
  PressableScale,
  radii,
  SortableGrid,
  spacing,
  Text,
} from '@/design-system';

import { MAX_DOCK, TAB_BY_ID, type TabId, type TabInfo } from '../logic/catalog';
import { useDockStore } from '../store/dockStore';

const DOCK_HEIGHT = 56;

/**
 * The tab bar, as a home-screen dock: a panel floating above the page, the open tab sitting in
 * its own raised chip. Hold any tab to edit it, without any wobble: drag tabs to
 * reorder, tap the minus to take one out, or the plus to add one. Today and Settings always stay.
 */
export function Dock({ state, navigateToTab, insets }: BottomTabBarProps) {
  const { dock, editing, setEditing, reorder, remove } = useDockStore();
  const activeName = state.routes[state.index]?.name;
  const routeKey = (route: string) => state.routes.find((r) => r.name === route)?.key;

  const enterEdit = () => {
    if (editing) return;
    void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
    setEditing(true);
  };

  const items = dock.map((id) => ({ key: id, span: { w: 1, h: 1 } }));
  const canAdd = dock.length < MAX_DOCK;

  return (
    <View style={[styles.wrap, { paddingBottom: Math.max(insets.bottom, spacing.sm) }]}>
      {editing ? (
        <Animated.View
          entering={FadeIn.duration(140)}
          exiting={FadeOut.duration(120)}
          style={styles.editBar}
        >
          <Text variant="caption" tone="secondary">
            Drag to reorder · tap × to remove
          </Text>
          <View style={styles.editActions}>
            {canAdd ? (
              <PressableScale
                accessibilityRole="button"
                accessibilityLabel="Add a tab"
                hitSlop={7}
                onPress={() => router.push('/add-tab')}
                style={styles.pill}
              >
                <Icon name="plus" size={12} color={colors.fg} />
                <Text variant="footnote">Add</Text>
              </PressableScale>
            ) : null}
            <CheckButton
              label="Done editing tabs"
              onPress={() => setEditing(false)}
              size={30}
              accent
            />
          </View>
        </Animated.View>
      ) : null}
      <View style={[styles.dock, editing && styles.dockEditing]}>
        <SortableGrid
          items={items}
          columns={dock.length}
          rowHeight={DOCK_HEIGHT}
          gap={0}
          editing={editing}
          dragDelay={120}
          onReorder={(keys) => reorder(keys)}
          renderItem={(item, { dragging }) => {
            const tab = TAB_BY_ID.get(item.key as TabId)!;
            return (
              <DockTab
                tab={tab}
                index={dock.indexOf(tab.id)}
                active={activeName === tab.route}
                editing={editing}
                dragging={dragging}
                onPress={() => {
                  const key = routeKey(tab.route);
                  if (key) {
                    void Haptics.selectionAsync();
                    navigateToTab(key);
                  }
                }}
                onLongPress={enterEdit}
                onRemove={() => {
                  void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                  remove(tab.id);
                }}
              />
            );
          }}
        />
      </View>
    </View>
  );
}

type DockTabProps = {
  tab: TabInfo;
  index: number;
  active: boolean;
  editing: boolean;
  dragging: boolean;
  onPress: () => void;
  onLongPress: () => void;
  onRemove: () => void;
};

function DockTab({
  tab,
  index,
  active,
  editing,
  dragging,
  onPress,
  onLongPress,
  onRemove,
}: DockTabProps) {
  const tint = active ? colors.nyx : colors.faint;
  return (
    <View style={[styles.tabWrap, editing && !dragging && styles.tabEditing]}>
      <Pressable
        accessibilityRole="tab"
        accessibilityLabel={tab.label}
        accessibilityState={{ selected: active }}
        accessibilityHint={editing ? 'Hold and drag to move' : 'Hold to edit the tabs'}
        onPress={editing ? undefined : onPress}
        onLongPress={onLongPress}
        delayLongPress={350}
        style={styles.tab}
      >
        {active && !editing ? <View style={styles.activeChip} /> : null}
        <Icon name={tab.icon} size={20} color={tint} />
        <Text style={[styles.label, { color: tint }]} numberOfLines={1}>
          {tab.label}
        </Text>
      </Pressable>
      {editing && !tab.fixed ? (
        <PressableScale
          accessibilityRole="button"
          accessibilityLabel={`Remove ${tab.label}`}
          onPress={onRemove}
          hitSlop={13}
          style={styles.minus}
        >
          <Icon name="xmark" size={8} color={colors.fg} />
        </PressableScale>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    backgroundColor: colors.bg,
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.xs,
  },
  editBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.sm,
  },
  editActions: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    height: 30,
    paddingHorizontal: spacing.md,
    borderRadius: radii.md,
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: colors.panel,
  },
  dock: {
    borderRadius: radii.md,
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: colors.panel,
    padding: 3,
  },
  dockEditing: { borderStyle: 'dashed', borderColor: colors.lineStrong },
  activeChip: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    margin: 1,
    borderRadius: radii.sm,
    backgroundColor: colors.panelHigh,
    borderWidth: 1,
    borderColor: colors.line,
  },
  tabWrap: { flex: 1 },
  tabEditing: {
    margin: 3,
    borderRadius: radii.md,
    borderWidth: 1,
    borderStyle: 'dashed',
    borderColor: colors.lineStrong,
  },
  tab: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 3 },
  label: { fontFamily: fontFamilies.monoMedium, fontSize: 11, letterSpacing: 0.3 },
  minus: {
    position: 'absolute',
    top: 6,
    right: 6,
    width: 18,
    height: 18,
    borderRadius: radii.sm,
    backgroundColor: colors.panelHigh,
    borderWidth: 1,
    borderColor: colors.lineStrong,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
