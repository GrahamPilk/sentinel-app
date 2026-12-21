import { Badge, Card, EmptyState, ListRow } from '@/design-system';
import { timeAgo } from '@/lib/time';

import { isOnline, sortDevices } from '../logic/code';
import type { Device } from '../logic/types';

export function DeviceList({ devices }: { devices: Device[] }) {
  const now = new Date();
  if (devices.length === 0) {
    return (
      <Card label="Your PCs">
        <EmptyState
          title="No PCs yet"
          body="Sign in to Sentinel Code on your PC with this account and it shows up here."
        />
      </Card>
    );
  }
  return (
    <Card label="Your PCs" flush>
      {sortDevices(devices, now).map((device, index) => {
        const online = isOnline(device, now);
        return (
          <ListRow
            key={device.id}
            first={index === 0}
            title={device.name}
            subtitle={[device.platform, device.appVersion && `v${device.appVersion}`]
              .filter(Boolean)
              .join(' · ')}
            right={
              <Badge
                label={online ? 'Online' : timeAgo(device.lastSeenAt, now)}
                tone={online ? 'ok' : 'neutral'}
              />
            }
          />
        );
      })}
    </Card>
  );
}
