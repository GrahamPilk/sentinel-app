import { isOpen, notificationIntent, timeLeft, toApproval } from '../logic/approvals';

const id = '0b6c2f0e-1111-4c3b-9f00-000000000001';
const approval = toApproval({
  id,
  device_id: null,
  project: 'Sentinel',
  agent: 'Fix the build',
  tool: 'Bash',
  summary: 'Bash: npm run build',
  reason: 'Runs a command',
  created_at: '2026-12-15T02:00:00.000Z',
  expires_at: '2026-12-15T02:15:00.000Z',
});
const now = Date.parse('2026-12-15T02:03:30.000Z');

test('time left counts down to expiry', () => {
  expect(timeLeft(approval, now)).toBe('11m left');
  expect(timeLeft(approval, Date.parse('2026-12-15T02:14:30.000Z'))).toBe('under a minute');
  expect(isOpen(approval, Date.parse('2026-12-15T02:16:00.000Z'))).toBe(false);
});

test('only our category and actions answer a prompt', () => {
  expect(notificationIntent('agent-approval', 'approve', { id })).toEqual({
    kind: 'answer',
    id,
    allow: true,
  });
  expect(notificationIntent('agent-approval', 'deny', { id })).toMatchObject({ allow: false });
  expect(notificationIntent('agent-approval', 'approve', { id: 'drop table' })).toEqual({
    kind: 'open',
  });
  expect(
    notificationIntent('agent-approval', 'expo.modules.notifications.actions.DEFAULT', { id }),
  ).toEqual({ kind: 'open' });
  expect(notificationIntent('something-else', 'approve', { id })).toBeNull();
});
