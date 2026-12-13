import { router } from 'expo-router';
import { Alert, Linking } from 'react-native';

import {
  Badge,
  Button,
  Card,
  ListRow,
  Screen,
  SegmentedControl,
  Text,
  Toggle,
} from '@/design-system';
import { useCalendarAccess, useDisconnectGoogle } from '@/features/calendar';
import { hasNyxSync, planLabel, usePlan } from '@/features/code';
import { useHomeStore } from '@/features/home';
import { useNyxStore } from '@/features/nyx';
import { usePreferences, type CalendarSource, type TempUnit } from '@/features/preferences';
import { useDockStore } from '@/features/tabs';
import { useSession } from '@/lib/auth';

import { useDeleteAccount, useDisplayName, useSignOut } from '../hooks/useAccount';

const privacyUrl = process.env.EXPO_PUBLIC_PRIVACY_URL;
const supportUrl = process.env.EXPO_PUBLIC_SUPPORT_URL;

export function SettingsScreen() {
  const { session } = useSession();
  const name = useDisplayName();
  const plan = usePlan();
  const signOut = useSignOut();
  const deleteAccount = useDeleteAccount();
  const tempUnit = usePreferences((s) => s.tempUnit);
  const setTempUnit = usePreferences((s) => s.setTempUnit);
  const moneyMode = usePreferences((s) => s.moneyMode);
  const calendarSource = usePreferences((s) => s.calendarSource);
  const setCalendarSource = usePreferences((s) => s.setCalendarSource);
  const calendarAccess = useCalendarAccess();
  const disconnectGoogle = useDisconnectGoogle();
  const speakInChat = useNyxStore((s) => s.speakInChat);
  const setSpeakInChat = useNyxStore((s) => s.setSpeakInChat);
  const clearNyx = useNyxStore((s) => s.clear);
  const messageCount = useNyxStore((s) => s.messages.length);

  const email = session?.user.email ?? '';

  const confirmReset = () =>
    Alert.alert(
      'Reset your layout?',
      'Today goes back to its starting widgets and the dock to Today and Settings. Your tasks and habits stay.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Reset',
          style: 'destructive',
          onPress: () => {
            useHomeStore.getState().reset();
            useDockStore.getState().reset();
          },
        },
      ],
    );

  // Money mode brings its Goals widget and tab with it, and takes them away again.
  const setMoneyMode = (on: boolean) => {
    usePreferences.getState().setMoneyMode(on);
    if (on) {
      useHomeStore.getState().add('money');
      useDockStore.getState().add('money');
    } else {
      useHomeStore.getState().remove('money');
      useDockStore.getState().remove('money');
    }
  };

  const confirmClearNyx = () =>
    Alert.alert('Clear your chat with Nyx?', 'This only clears the conversation on this phone.', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Clear', style: 'destructive', onPress: clearNyx },
    ]);

  const confirmDelete = () =>
    Alert.alert(
      'Delete your Sentinel Account?',
      'This deletes your account and the data every Sentinel product keeps for it: Sentinel Code sync, Nyx, Talos and Peppers. It cannot be undone.',
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Delete', style: 'destructive', onPress: () => deleteAccount.mutate() },
      ],
    );

  return (
    <Screen eyebrow="Sentinel" title="Settings">
      <Card label="Sentinel Account" flush>
        <ListRow
          first
          title={name.data || email || 'Signed in'}
          subtitle={name.data ? email : undefined}
          right={
            plan.data ? (
              <Badge
                label={planLabel(plan.data)}
                tone={hasNyxSync(plan.data) ? 'accent' : 'neutral'}
              />
            ) : null
          }
        />
      </Card>

      <Card label="Layout" flush>
        <ListRow
          first
          title="Edit Today"
          subtitle="Move, resize and add widgets"
          onPress={() => {
            useHomeStore.getState().setEditing(true);
            router.navigate('/');
          }}
        />
        <ListRow
          title="Edit tabs"
          subtitle="Or hold any tab in the dock"
          onPress={() => useDockStore.getState().setEditing(true)}
        />
        <ListRow title="Add a tab" onPress={() => router.push('/add-tab')} />
        <ListRow title="Reset layout" onPress={confirmReset} />
      </Card>

      <Card label="Fun modes" flush>
        <ListRow
          first
          title="Money mode"
          subtitle="Goals on Today and a Goals tab, by project"
          right={<Toggle label="Money mode" value={moneyMode} onValueChange={setMoneyMode} />}
        />
      </Card>

      <Card label="Nyx" flush>
        <ListRow
          first
          title="Read replies aloud in chat"
          subtitle="Voice mode always talks"
          right={
            <Toggle
              label="Read replies aloud in chat"
              value={speakInChat}
              onValueChange={setSpeakInChat}
            />
          }
        />
        <ListRow
          title="Clear conversation"
          subtitle={messageCount ? `${messageCount} messages on this phone` : 'Nothing to clear'}
          onPress={messageCount ? confirmClearNyx : undefined}
        />
      </Card>

      <Card
        label="Calendar"
        right={
          <SegmentedControl<CalendarSource>
            segments={[
              { value: 'google', label: 'Google' },
              { value: 'apple', label: 'iPhone' },
            ]}
            value={calendarSource}
            onChange={setCalendarSource}
          />
        }
      >
        <Text variant="footnote" tone="secondary">
          {calendarSource === 'google'
            ? calendarAccess.data === 'granted'
              ? 'Reading Google Calendar, read-only.'
              : 'Connect Google from the Calendar tab or widget.'
            : 'Reading the calendars on this iPhone.'}
        </Text>
        {calendarSource === 'google' && calendarAccess.data === 'granted' ? (
          <Button
            label="Disconnect Google"
            variant="secondary"
            loading={disconnectGoogle.isPending}
            onPress={() => disconnectGoogle.mutate()}
          />
        ) : null}
      </Card>

      <Card
        label="Units"
        right={
          <SegmentedControl<TempUnit>
            segments={[
              { value: 'F', label: '°F' },
              { value: 'C', label: '°C' },
            ]}
            value={tempUnit}
            onChange={setTempUnit}
          />
        }
      >
        <Text variant="footnote" tone="secondary">
          Temperature
        </Text>
      </Card>

      {privacyUrl || supportUrl ? (
        <Card label="Help" flush>
          {supportUrl ? (
            <ListRow first title="Support" onPress={() => void Linking.openURL(supportUrl)} />
          ) : null}
          {privacyUrl ? (
            <ListRow
              first={!supportUrl}
              title="Privacy policy"
              onPress={() => void Linking.openURL(privacyUrl)}
            />
          ) : null}
        </Card>
      ) : null}

      <Button
        label="Sign out"
        variant="secondary"
        loading={signOut.isPending}
        onPress={() => signOut.mutate()}
      />
      <Button
        label="Delete account"
        variant="danger"
        loading={deleteAccount.isPending}
        onPress={confirmDelete}
      />
      {deleteAccount.error ? (
        <Text variant="footnote" tone="danger" accessibilityRole="alert">
          {deleteAccount.error.message}
        </Text>
      ) : null}
    </Screen>
  );
}
