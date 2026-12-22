import { addToDock, DEFAULT_DOCK, MAX_DOCK, normalizeDock, removeFromDock } from '../logic/catalog';

test('first-time users get Today and Settings only', () => {
  expect(DEFAULT_DOCK).toEqual(['today', 'settings']);
});

test('new tabs slot in before Settings when it is last', () => {
  expect(addToDock(['today', 'settings'], 'tasks')).toEqual(['today', 'tasks', 'settings']);
  expect(addToDock(['settings', 'today'], 'tasks')).toEqual(['settings', 'today', 'tasks']);
});

test('the dock holds at most five and no repeats', () => {
  let dock = addToDock(DEFAULT_DOCK, 'tasks');
  dock = addToDock(dock, 'tasks');
  dock = addToDock(dock, 'habits');
  dock = addToDock(dock, 'calendar');
  dock = addToDock(dock, 'weather');
  expect(dock).toHaveLength(MAX_DOCK);
  expect(dock).not.toContain('weather');
});

test('Today and Settings cannot be removed', () => {
  expect(removeFromDock(['today', 'tasks', 'settings'], 'today')).toEqual([
    'today',
    'tasks',
    'settings',
  ]);
  expect(removeFromDock(['today', 'tasks', 'settings'], 'tasks')).toEqual(['today', 'settings']);
});

test('normalizeDock repairs a stored dock', () => {
  expect(normalizeDock(['tasks', 'nope', 'tasks'])).toEqual(['today', 'tasks', 'settings']);
});

describe('Money mode is parked', () => {
  it('drops a saved Goals tab from the dock', () => {
    const { normalizeDock } = jest.requireActual('../logic/catalog');
    expect(normalizeDock(['today', 'money', 'settings'])).toEqual(['today', 'settings']);
  });
});
