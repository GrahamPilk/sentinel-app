import { router } from 'expo-router';
import { Alert, Linking, StyleSheet, View } from 'react-native';

import {
  Badge,
  Button,
  Card,
  ListRow,
  Screen,
  SegmentedControl,
  Text,
  TextField,
  Toggle,
  spacing,
} from '@/design-system';
import {
  BRIEF_PROMPT_MAX,
  DEFAULT_BRIEF_PROMPT,
  formatTime,
  scheduleBrief,
  shiftTime,
} from '@/features/brief';
import { useCalendarAccess, useDisconnectGoogle } from '@/features/calendar';
import { hasNyxSync, planLabel, usePlan } from '@/features/code';
import {
  isAppleHealthAvailable,
  useConnectAppleHealth,
  useConnectGoogleHealth,
  useDisconnectGoogleHealth,
  useHealthConnection,
} from '@/features/health';
import { useHomeStore } from '@/features/home';
import { useNyxStore } from '@/features/nyx';
import {
  usePreferences,
  type CalendarSource,
  type HealthSource,
  type TempUnit,
} from '@/features/preferences';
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

  const brief = usePreferences((s) => s.brief);
  const liveActivity = usePreferences((s) => s.liveActivity);
  const setLiveActivity = usePreferences((s) => s.setLiveActivity);
  const healthSource = usePreferences((s) => s.healthSource);
  const setHealthSource = usePreferences((s) => s.setHealthSource);
  const healthConnection = useHealthConnection();
  const connectApple = useConnectAppleHealth();
  const connectGoogleHealth = useConnectGoogleHealth();
  const disconnectGoogleHealth = useDisconnectGoogleHealth();
  const email = session?.user.email ?? '';

  // Every change to the brief reschedules its notification on the phone.
  const updateBrief = async (patch: Partial<typeof brief>) => {
    usePreferences.getState().setBrief(patch);
    const ok = await scheduleBrief(usePreferences.getState().brief);
    if (!ok) {
      usePreferences.getState().setBrief({ enabled: false });
      Alert.alert(
        'Notifications are off for Sentinel',
        'Turn them on in Settings > Notifications > Sentinel to get your morning brief.',
        [
          { text: 'Not now', style: 'cancel' },
          { text: 'Open Settings', onPress: () => void Linking.openSettings() },
        ],
      );
    }
  };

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
          title="Live Activity while talking"
          subtitle="Nyx in the Dynamic Island and on the Lock Screen"
          right={
            <Toggle
              label="Live Activity while talking"
              value={liveActivity}
              onValueChange={setLiveActivity}
            />
          }
        />
        <ListRow
          title="Clear conversation"
          subtitle={messageCount ? `${messageCount} messages on this phone` : 'Nothing to clear'}
          onPress={messageCount ? confirmClearNyx : undefined}
        />
      </Card>

      <Card label="Morning brief" flush>
        <ListRow
          first
          title="Morning brief from Nyx"
          subtitle="A notification each morning; tap it and she reads you your day"
          right={
            <Toggle
              label="Morning brief"
              value={brief.enabled}
              onValueChange={(enabled) => void updateBrief({ enabled })}
            />
          }
        />
        {brief.enabled ? (
          <>
            <ListRow
              title="Time"
              detail={formatTime(brief.hour, brief.minute)}
              right={
                <View style={styles.stepper}>
                  <Button
                    label="−15m"
                    variant="secondary"
                    onPress={() => void updateBrief(shiftTime(brief.hour, brief.minute, -15))}
                  />
                  <Button
                    label="+15m"
                    variant="secondary"
                    onPress={() => void updateBrief(shiftTime(brief.hour, brief.minute, 15))}
                  />
                </View>
              }
            />
            <ListRow
              title="Read it aloud"
              right={
                <Toggle
                  label="Read the brief aloud"
                  value={brief.readAloud}
                  onValueChange={(readAloud) => void updateBrief({ readAloud })}
                />
              }
            />
            <View style={styles.prompt}>
              <TextField
                label="What to ask Nyx"
                placeholder={DEFAULT_BRIEF_PROMPT}
                value={brief.prompt}
                onChangeText={(prompt) => usePreferences.getState().setBrief({ prompt })}
                maxLength={BRIEF_PROMPT_MAX}
                multiline
              />
              <Text variant="caption" tone="faint">
                Leave it blank for the standard brief. Nyx also sees today’s weather, calendar,
                tasks, habits and training.
              </Text>
            </View>
            <ListRow title="Hear it now" onPress={() => router.push('/brief')} />
          </>
        ) : null}
      </Card>

      <Card label="Siri" flush>
        <ListRow
          first
          title="Siri & Shortcuts"
          subtitle="“Hey Siri, ask Nyx” and more: set up in a minute"
          onPress={() => router.push('/siri')}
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
        label="Health"
        right={
          <SegmentedControl<HealthSource>
            segments={[
              { value: 'off', label: 'Off' },
              { value: 'apple', label: 'Apple' },
              { value: 'google', label: 'Google' },
            ]}
            value={healthSource}
            onChange={(source) => {
              setHealthSource(source);
              // Apple's permission sheet comes up as soon as Apple is picked.
              if (source === 'apple' && isAppleHealthAvailable()) connectApple.mutate();
            }}
          />
        }
      >
        <Text variant="footnote" tone="secondary">
          {healthSource === 'off'
            ? 'Read sleep, steps, resting heart rate and HRV for a daily readiness score on Lift and Today. Read only; it stays on your phone.'
            : healthSource === 'apple'
              ? isAppleHealthAvailable()
                ? 'Reading Apple Health. To change what Sentinel can see, use the Health app > Sharing > Apps > Sentinel.'
                : 'Apple Health needs the Sentinel app build, not Expo Go.'
              : healthConnection.data
                ? 'Reading Google Health (Fitbit, Pixel Watch), read-only.'
                : connectGoogleHealth.configured
                  ? 'Connect the Google account your Fitbit or Pixel Watch uses.'
                  : 'This build has no Google client set up.'}
        </Text>
        {healthSource === 'apple' && isAppleHealthAvailable() ? (
          <Button
            label="Allow Apple Health"
            variant="secondary"
            loading={connectApple.isPending}
            onPress={() => connectApple.mutate()}
          />
        ) : null}
        {healthSource === 'google' && connectGoogleHealth.configured ? (
          healthConnection.data ? (
            <Button
              label="Disconnect Google Health"
              variant="secondary"
              loading={disconnectGoogleHealth.isPending}
              onPress={() => disconnectGoogleHealth.mutate()}
            />
          ) : (
            <Button
              label="Connect Google Health"
              variant="secondary"
              disabled={!connectGoogleHealth.ready}
              loading={connectGoogleHealth.busy}
              onPress={connectGoogleHealth.connect}
            />
          )
        ) : null}
        {connectApple.error || connectGoogleHealth.error ? (
          <Text variant="footnote" tone="danger">
            {connectApple.error?.message ?? connectGoogleHealth.error}
          </Text>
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

const styles = StyleSheet.create({
  stepper: { flexDirection: 'row', gap: spacing.xs },
  prompt: { paddingHorizontal: spacing.lg, paddingVertical: spacing.md, gap: spacing.xs },
});
