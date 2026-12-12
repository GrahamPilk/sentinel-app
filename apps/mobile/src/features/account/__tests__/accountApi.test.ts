import { deleteErrorMessage } from '../api/accountApi';

test('explains why an account could not be deleted', () => {
  expect(deleteErrorMessage('active_subscription')).toMatch(/Cancel your paid plan/);
  expect(deleteErrorMessage('unauthorized')).toMatch(/Sign in again/);
  expect(deleteErrorMessage(undefined)).toMatch(/Try again/);
});
