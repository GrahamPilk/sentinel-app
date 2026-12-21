import { screen } from '@testing-library/react-native';

import { renderWithProviders } from '@/lib/testing';

import { fetchDevices, fetchNyxNotes, fetchNyxSessions, fetchPlan } from '../api/codeApi';
import { toPlan } from '../logic/code';
import type { Plan } from '../logic/types';
import { CodeScreen } from '../screens/CodeScreen';

// Break-it check A3: Pro shows Nyx memory and history, Free doesn't, and Plus bought in Talos
// shows as Plus here (all products read the same public.my_plan()).

jest.mock('expo-router', () => ({ router: { push: jest.fn() } }));
jest.mock('@/features/approvals', () => ({ ApprovalsCard: () => null }));
jest.mock('../api/codeApi', () => ({
  fetchPlan: jest.fn(),
  fetchDevices: jest.fn(async () => []),
  fetchNyxNotes: jest.fn(async () => [{ id: 'n1', text: 'Graham likes short replies' }]),
  fetchNyxSessions: jest.fn(async () => []),
  fetchNyxSession: jest.fn(),
}));

async function renderAs(plan: Plan) {
  jest.mocked(fetchPlan).mockResolvedValue(plan);
  await renderWithProviders(<CodeScreen />);
  await screen.findByText({ free: 'Free', plus: 'Plus', pro: 'Pro', teams: 'Teams' }[plan]);
}

beforeEach(() => {
  jest.mocked(fetchNyxNotes).mockClear();
  jest.mocked(fetchNyxSessions).mockClear();
  jest.mocked(fetchDevices).mockClear();
});

describe('A3 plan check', () => {
  it.each<Plan>(['pro', 'teams'])('%s shows Nyx memory and history', async (plan) => {
    await renderAs(plan);
    expect(await screen.findByText('Nyx remembers · 1')).toBeTruthy();
    expect(screen.getByText('Nyx history')).toBeTruthy();
    expect(screen.queryByText('Nyx syncs on Pro')).toBeNull();
  });

  it.each<Plan>(['free', 'plus'])('%s hides them and never fetches them', async (plan) => {
    await renderAs(plan);
    expect(screen.getByText('Nyx syncs on Pro')).toBeTruthy();
    expect(screen.queryByText(/^Nyx remembers/)).toBeNull();
    expect(screen.queryByText('Nyx history')).toBeNull();
    expect(fetchNyxNotes).not.toHaveBeenCalled();
    expect(fetchNyxSessions).not.toHaveBeenCalled();
  });

  it('Plus from Talos or Peppers reads as Plus, anything unknown as Free', () => {
    expect(toPlan('plus')).toBe('plus');
    expect(toPlan('teams')).toBe('teams');
    expect(toPlan('PRO')).toBe('free');
    expect(toPlan(undefined)).toBe('free');
  });
});
