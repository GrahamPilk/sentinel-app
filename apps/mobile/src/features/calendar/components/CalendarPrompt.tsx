import { Linking } from 'react-native';

import { Button, EmptyState } from '@/design-system';
import { usePreferences } from '@/features/preferences';

import { useAskForCalendar, useCalendarAccess } from '../hooks/useCalendar';
import { useGoogleConnect } from '../hooks/useGoogleConnect';

export function CalendarPrompt({ compact }: { compact?: boolean }) {
  const source = usePreferences((s) => s.calendarSource);
  return source === 'google' ? (
    <GooglePrompt compact={compact} />
  ) : (
    <ApplePrompt compact={compact} />
  );
}

function GooglePrompt({ compact }: { compact?: boolean }) {
  const google = useGoogleConnect();
  if (!google.configured) {
    return (
      <EmptyState
        title="Google Calendar isn’t set up yet"
        body={
          compact
            ? undefined
            : 'This build has no Google client. Switch to iPhone calendars in Settings for now.'
        }
      />
    );
  }
  return (
    <EmptyState
      title="Connect Google Calendar"
      body={
        google.error ??
        (compact
          ? undefined
          : google.account
            ? `Uses ${google.account}, the account you signed in with. Read-only: events go straight from Google to this phone.`
            : 'Read-only. Events go straight from Google to this phone.')
      }
      action={
        <Button
          label="Connect Google"
          variant="secondary"
          loading={google.busy}
          disabled={!google.ready}
          onPress={google.connect}
        />
      }
    />
  );
}

function ApplePrompt({ compact }: { compact?: boolean }) {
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
      title="Your iPhone calendars"
      body={compact ? undefined : 'Shows events from the calendars on this iPhone.'}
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
