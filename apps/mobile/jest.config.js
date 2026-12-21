// Tests run in a zone with daylight saving (Graham's), so date math that assumes 24-hour days
// fails here instead of on a phone twice a year. Set TZ yourself to try another zone.
process.env.TZ = process.env.TZ || 'America/New_York';

/** @type {import('jest').Config} */
module.exports = {
  preset: 'jest-expo',
  setupFiles: ['<rootDir>/jest.setup.js'],
  // Runs Reanimated and Worklets in their JS mode instead of loading native code.
  resolver: '<rootDir>/jest.resolver.js',
  moduleNameMapper: {
    '^@/(.*)$': '<rootDir>/src/$1',
  },
};
