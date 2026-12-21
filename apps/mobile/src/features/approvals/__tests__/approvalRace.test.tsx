import { fireEvent, screen, waitFor } from '@testing-library/react-native';
import { Alert } from 'react-native';

import { supabase } from '@/lib/supabase';
import { renderWithProviders } from '@/lib/testing';

import { answerApproval } from '../api/approvalsApi';
import { ApprovalsCard } from '../components/ApprovalsCard';

// Break-it check A9: approve on the phone while denying the same prompt on the PC. One answer
// wins; the loser is told it was already handled. The PC side (Sentinel-Code phone-approvals.ts)
// uses the same `status = pending` guard, so the database decides the race, not the network.

jest.mock('expo-notifications', () => ({}));
jest.mock('expo-constants', () => ({ expoConfig: {} }));

const ID = '0b6c2f0e-1111-4c3b-9f00-000000000009';

/** A one-row stand-in for public.agent_approvals with Postgres's update-where semantics. */
function fakeTable() {
  const row = {
    id: ID,
    device_id: null,
    project: 'Sentinel',
    agent: 'Fix the build',
    tool: 'Bash',
    summary: 'Bash: rm -rf dist',
    reason: 'Runs a command',
    created_at: new Date(Date.now() - 60_000).toISOString(),
    expires_at: new Date(Date.now() + 10 * 60_000).toISOString(),
    status: 'pending' as string,
    decided_at: null as string | null,
  };
  /** What the PC does: PATCH ...?id=eq.X&status=eq.pending */
  const pcAnswers = (status: 'allowed' | 'denied') => {
    if (row.status !== 'pending') return false;
    row.status = status;
    return true;
  };
  jest.spyOn(supabase, 'from').mockImplementation(() => {
    const filters: Record<string, unknown> = {};
    let patch: Partial<typeof row> | null = null;
    const matches = () =>
      Object.entries(filters).every(([k, v]) => (row as Record<string, unknown>)[k] === v);
    const builder = {
      select: () => builder,
      update: (p: Partial<typeof row>) => {
        patch = p;
        return builder;
      },
      eq: (k: string, v: unknown) => {
        filters[k] = v;
        return builder;
      },
      gt: () => builder,
      order: () => builder,
      limit: () => builder,
      then: (resolve: (r: { data: unknown[]; error: null }) => unknown) => {
        if (patch) {
          const hit = matches();
          if (hit) Object.assign(row, patch);
          return Promise.resolve(resolve({ data: hit ? [{ id: row.id }] : [], error: null }));
        }
        return Promise.resolve(resolve({ data: matches() ? [row] : [], error: null }));
      },
    };
    return builder as never;
  });
  return { row, pcAnswers };
}

afterEach(() => jest.restoreAllMocks());

describe('A9 two answers at once', () => {
  it('the PC answers first: the phone loses and the PC decision stands', async () => {
    const { row, pcAnswers } = fakeTable();
    expect(pcAnswers('denied')).toBe(true);
    await expect(answerApproval(ID, true)).resolves.toBe(false);
    expect(row.status).toBe('denied');
  });

  it('the phone answers first: the PC loses and the phone decision stands', async () => {
    const { row, pcAnswers } = fakeTable();
    await expect(answerApproval(ID, true)).resolves.toBe(true);
    expect(pcAnswers('denied')).toBe(false);
    expect(row.status).toBe('allowed');
  });

  it('two taps on the phone count once', async () => {
    const { row } = fakeTable();
    const [a, b] = await Promise.all([answerApproval(ID, true), answerApproval(ID, false)]);
    expect([a, b].filter(Boolean)).toHaveLength(1);
    expect(row.status).toBe('allowed');
  });

  it('the phone shows "Already handled" when the PC got there first', async () => {
    const alert = jest.spyOn(Alert, 'alert').mockImplementation(() => {});
    const { pcAnswers } = fakeTable();
    await renderWithProviders(<ApprovalsCard />);
    const approve = await screen.findByRole('button', { name: /^Approve/ });
    pcAnswers('denied');
    await fireEvent.press(approve);
    await waitFor(() => expect(alert).toHaveBeenCalledWith('Already handled', expect.any(String)));
  });
});
