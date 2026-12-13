import { Linking } from 'react-native';

import { Button, EmptyState } from '@/design-system';

import { useAskForCalendar, useCalendarAccess } from '../hooks/useCalendar';

export function CalendarPrompt({ compact }: { compact?: boolean }) {
  const access = useCalendarAccess();
  const ask = useAskForCalendar();
  if (access.data === 'denied') {
    return (
      <EmptyState
        title="Calendar is off"
        body={compact ? undefined : 'Turn on Calendars for Sentinel in Settings.'}
        action={
          <Button
            label="Open Settings"
            variant="secondary"
            onPress={() => void Linking.openSettings()}
          />
        }
      />
    );
  }
  return (
    <EmptyState
      title="Your calendar"
      body={
        compact
          ? undefined
          : 'Shows events from your iPhone calendars, including Google. Add Google in iOS Settings > Calendar > Accounts.'
      }
      action={
        <Button
          label="Show my calendar"
          variant="secondary"
          loading={ask.isPending}
          onPress={() => ask.mutate()}
        />
      }
    />
  );
}
