/* global __dirname, test, expect */
const { readdirSync, readFileSync, statSync } = require('fs');
const { join, relative } = require('path');

// sentinel-stack: colors come from tokens, and raw hex in UI code fails the build.
const srcRoot = join(__dirname, '..', '..');
const allowed = new Set(['design-system/tokens/colors.ts']);
const hex = /['"`]#(?:[0-9a-fA-F]{3}){1,2}(?:[0-9a-fA-F]{2})?['"`]/;

/** @param {string} dir @returns {string[]} */
function walk(dir) {
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) return name === '__tests__' ? [] : walk(path);
    return /\.(ts|tsx)$/.test(name) ? [path] : [];
  });
}

test('no raw hex colors outside the color tokens', () => {
  const offenders = walk(srcRoot)
    .map((path) => relative(srcRoot, path).split('\\').join('/'))
    .filter((path) => !allowed.has(path))
    .filter((path) => hex.test(readFileSync(join(srcRoot, path), 'utf8')));
  expect(offenders).toEqual([]);
});
