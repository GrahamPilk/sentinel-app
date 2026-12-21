import { router } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { Card, colors, Icon, ListRow, radii, Screen, Text } from '@/design-system';

import { usePreferences } from '@/features/preferences';

import { useProductConnections } from '../hooks/useProductConnections';
import { MAX_DOCK, TABS } from '../logic/catalog';
import { useDockStore } from '../store/dockStore';

export function AddTabScreen() {
  /** Products whose data isn't reachable yet can't be added. */
  const connected = useProductConnections();
  const { dock, add } = useDockStore();
  const moneyMode = usePreferences((s) => s.moneyMode);
  const available = TABS.filter(
    (t) => !t.fixed && !dock.includes(t.id) && (moneyMode || !t.moneyMode),
  );
  const full = dock.length >= MAX_DOCK;

  return (
    <Screen eyebrow={`${dock.length} of ${MAX_DOCK} in your dock`} title="Add a tab">
      {full ? (
        <Text tone="secondary">Your dock is full. Remove a tab first, then add this one.</Text>
      ) : null}
      <Card flush>
        {available.length === 0 ? (
          <ListRow first title="Every tab is in your dock" />
        ) : (
          available.map((tab, index) => {
            const offline = tab.product !== undefined && connected[tab.product] === false;
            return (
              <ListRow
                key={tab.id}
                first={index === 0}
                title={tab.name}
                subtitle={offline ? 'Not connected to your account yet' : tab.description}
                left={
                  <View style={styles.icon}>
                    <Icon name={tab.icon} size={18} color={offline ? colors.faint : colors.fg} />
                  </View>
                }
                right={
                  <Icon
                    name="plus.circle"
                    size={20}
                    color={full || offline ? colors.faint : colors.fg}
                  />
                }
                onPress={
                  full || offline
                    ? undefined
                    : () => {
                        add(tab.id);
                        router.back();
                      }
                }
              />
            );
          })
        )}
      </Card>
    </Screen>
  );
}

const styles = StyleSheet.create({
  icon: {
    width: 34,
    height: 34,
    borderRadius: radii.md,
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: colors.panelHigh,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
