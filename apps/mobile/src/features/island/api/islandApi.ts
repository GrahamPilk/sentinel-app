import { Asset } from 'expo-asset';

import { frameName, type IslandProps } from '../logic/island';

type Widgets = typeof import('expo-widgets');
type Factory = typeof import('../widgets/NyxActivity').NyxActivity;
type Activity = ReturnType<Factory['start']>;
type FileSystem = typeof import('expo-file-system');

// Static requires so Metro bundles every frame.
const FRAMES = [
  require('../../../../assets/island/planet-00.png'),
  require('../../../../assets/island/planet-01.png'),
  require('../../../../assets/island/planet-02.png'),
  require('../../../../assets/island/planet-03.png'),
  require('../../../../assets/island/planet-04.png'),
  require('../../../../assets/island/planet-05.png'),
  require('../../../../assets/island/planet-06.png'),
  require('../../../../assets/island/planet-07.png'),
  require('../../../../assets/island/planet-08.png'),
  require('../../../../assets/island/planet-09.png'),
  require('../../../../assets/island/planet-10.png'),
  require('../../../../assets/island/planet-11.png'),
] as number[];

type Native = { widgets: Widgets; factory: Factory; fs: FileSystem };
let native: Native | null | undefined;

/** Live Activities are native: dev and App Store builds only, never Expo Go. */
function load(): Native | null {
  if (native !== undefined) return native;
  try {
    /* eslint-disable @typescript-eslint/no-require-imports */
    const widgets = require('expo-widgets') as Widgets;
    const factory = (require('../widgets/NyxActivity') as typeof import('../widgets/NyxActivity'))
      .NyxActivity;
    const fs = require('expo-file-system') as FileSystem;
    /* eslint-enable @typescript-eslint/no-require-imports */
    native = widgets.widgetsDirectory ? { widgets, factory, fs } : null;
  } catch {
    native = null;
  }
  return native;
}

export function isIslandAvailable(): boolean {
  return load() !== null;
}

let framesReady: Promise<boolean> | null = null;

/** Copies the planet frames into the folder the widget extension can read, once per launch. */
function prepareFrames(n: Native): Promise<boolean> {
  framesReady ??= (async () => {
    const assets = await Asset.loadAsync(FRAMES);
    const dir = new n.fs.Directory(n.widgets.widgetsDirectory);
    if (!dir.exists) dir.create({ intermediates: true });
    for (const [i, asset] of assets.entries()) {
      if (!asset.localUri) return false;
      const target = new n.fs.File(dir, frameName(i));
      if (!target.exists) new n.fs.File(asset.localUri).copySync(target);
    }
    return true;
  })().catch(() => false);
  return framesReady;
}

export function frameUri(i: number): string {
  const n = load();
  if (!n) return '';
  const base = n.widgets.widgetsDirectory.replace(/\/?$/, '/');
  return `${base}${frameName(i)}`;
}

let current: Activity | null = null;

/** Starts Nyx's Live Activity, or takes over one left from before a relaunch. */
export async function startIsland(props: IslandProps): Promise<boolean> {
  const n = load();
  if (!n) return false;
  if (!(await prepareFrames(n))) return false;
  try {
    current ??= n.factory.getInstances()[0] ?? null;
    if (current) await current.update(props);
    else current = n.factory.start(props, 'sentinel://nyx?mode=voice');
    return true;
  } catch {
    // Live Activities turned off for Sentinel in iOS Settings, or not supported.
    current = null;
    return false;
  }
}

export async function updateIsland(props: IslandProps): Promise<void> {
  try {
    await current?.update(props);
  } catch {
    // Ended from the Lock Screen; the next start makes a new one.
    current = null;
  }
}

export async function endIsland(): Promise<void> {
  const ending = current ?? load()?.factory.getInstances()[0] ?? null;
  current = null;
  try {
    await ending?.end('immediate');
  } catch {
    // Already gone.
  }
}
