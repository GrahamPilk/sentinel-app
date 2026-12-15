const reanimatedResolver = require('react-native-reanimated/jest/resolver');

/**
 * Reanimated's resolver runs Reanimated and Worklets in their JS mode. Gesture Handler then asks
 * Worklets for its native UI runtime, which JS mode doesn't have, so it gets its no-op web
 * version of that one file.
 *
 * @type {import('jest-resolve').SyncResolver}
 */
module.exports = (request, options) => {
  if (
    request.endsWith('/installUIRuntimeBindings') &&
    options.basedir.includes('react-native-gesture-handler')
  ) {
    return reanimatedResolver(`${request}.web`, options);
  }
  return reanimatedResolver(request, options);
};
