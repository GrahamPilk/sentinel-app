import { router } from 'expo-router';
import type { ComponentType } from 'react';

import { SheetContext } from '@/design-system';

const close = () => router.back();

/**
 * Wraps a route shown as a sheet: the screen inside draws its own Done checkmark beside its
 * title, so the sheet needs no system header (which on iOS 26 puts a glass circle round it).
 */
export function asSheet<P extends object>(Screen: ComponentType<P>) {
  function SheetRoute(props: P) {
    return (
      <SheetContext.Provider value={close}>
        <Screen {...props} />
      </SheetContext.Provider>
    );
  }
  SheetRoute.displayName = `Sheet(${Screen.displayName ?? Screen.name})`;
  return SheetRoute;
}
