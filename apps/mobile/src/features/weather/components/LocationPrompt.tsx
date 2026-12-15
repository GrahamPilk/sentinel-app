import { Linking } from 'react-native';

import { Button, EmptyState } from '@/design-system';

import { useAskForLocation, useLocationAccess } from '../hooks/useWeather';

/** Asks for location only when the person chooses weather, never on launch. */
export function LocationPrompt({ compact }: { compact?: boolean }) {
  const access = useLocationAccess();
  const ask = useAskForLocation();
  if (access.data === 'denied') {
    return (
      <EmptyState
        title="Location is off"
        body={compact ? undefined : 'Turn it on in Settings to see the weather where you are.'}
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
      title="Local weather"
      body={compact ? undefined : 'Uses your rough location, about a kilometre. Nothing is saved.'}
      action={
        <Button
          label="Use my location"
          variant="secondary"
          loading={ask.isPending}
          onPress={() => ask.mutate()}
        />
      }
    />
  );
}
