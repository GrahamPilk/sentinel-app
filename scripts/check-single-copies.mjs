// Fails when a package is installed twice: once at the root and again under apps/mobile.
// Two copies of a native module (expo-router, reanimated, gesture handler, worklets) make Expo
// Go crash or `expo start` fail, and npm can leave a stale root copy behind as an optional
// peer. Fix a finding by pinning the version in the root package.json "overrides".
import { existsSync, readdirSync } from 'node:fs';
import { join } from 'node:path';

const root = join(import.meta.dirname, '..');
const appModules = join(root, 'apps', 'mobile', 'node_modules');

function packages(dir) {
  if (!existsSync(dir)) return [];
  return readdirSync(dir).flatMap((name) => {
    if (name.startsWith('.')) return [];
    if (name.startsWith('@')) return readdirSync(join(dir, name)).map((sub) => `${name}/${sub}`);
    return [name];
  });
}

const duplicates = packages(appModules).filter((name) =>
  existsSync(join(root, 'node_modules', name, 'package.json')),
);

if (duplicates.length > 0) {
  console.error(
    `Installed twice (root and apps/mobile): ${duplicates.join(', ')}.\n` +
      'Pin each to the app version in the root package.json "overrides", then reinstall.',
  );
  process.exit(1);
}
