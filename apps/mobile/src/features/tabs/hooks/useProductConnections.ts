import { useDevices } from '@/features/code';
import { useLift } from '@/features/lift';
import { usePeppers } from '@/features/peppers';

export type ProductId = 'code' | 'lift' | 'peppers';

/** False when a product's data isn't reachable for this account yet; undefined while checking. */
export function useProductConnections(): Record<ProductId, boolean | undefined> {
  const devices = useDevices();
  const lift = useLift();
  const peppers = usePeppers();
  return {
    code: devices.isSuccess ? true : devices.isError ? false : undefined,
    lift: lift.connected,
    peppers: peppers.connected,
  };
}
