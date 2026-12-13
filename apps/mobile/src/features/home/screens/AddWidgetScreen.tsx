import * as Haptics from 'expo-haptics';
import { router } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { Card, colors, Icon, ListRow, radii, Screen } from '@/design-system';
import { usePreferences } from '@/features/preferences';
import { useProductConnections } from '@/features/tabs';

import { WIDGETS } from '../logic/widgets';
import { useHomeStore } from '../store/homeStore';

export function AddWidgetScreen() {
  const items = useHomeStore((s) => s.items);
  const add = useHomeStore((s) => s.add);
  const connected = useProductConnections();
  const moneyMode = usePreferences((s) => s.moneyMode);
  const available = WIDGETS.filter(
    (w) => !items.some((i) => i.kind === w.kind) && (moneyMode || !w.moneyMode),
  );

  return (
    <Screen eyebrow="Today" title="Add a widget">
      <Card flush>
        {available.length === 0 ? (
          <ListRow first title="Every widget is already on Today" />
        ) : (
          available.map((widget, index) => {
            const offline = widget.product !== undefined && connected[widget.product] === false;
            return (
              <ListRow
                key={widget.kind}
                first={index === 0}
                title={widget.title}
                subtitle={offline ? 'Not connected to your account yet' : widget.description}
                left={
                  <View style={styles.icon}>
                    <Icon name={widget.icon} size={18} color={offline ? colors.faint : colors.fg} />
                  </View>
                }
                right={
                  <Icon name="plus.circle" size={20} color={offline ? colors.faint : colors.fg} />
                }
                onPress={
                  offline
                    ? undefined
                    : () => {
                        void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
                        add(widget.kind);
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
