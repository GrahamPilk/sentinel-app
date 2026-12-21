import AsyncStorage from '@react-native-async-storage/async-storage';
import { act, renderHook, waitFor } from '@testing-library/react-native';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { createElement, type ReactNode } from 'react';

import { useHabitsStore } from '@/features/habits';
import { useHomeStore } from '@/features/home';
import { usePreferences } from '@/features/preferences';
import { useTasksStore } from '@/features/tasks';
import { useUndoStore } from '@/features/undo';

import { signOut } from '../api/accountApi';
import { useSignOut } from '../hooks/useAccount';

// Break-it check A7: signing out clears this phone's tasks and habits (and everything else
// personal), so the next person to sign in sees none of it.

const mockCancelBrief = jest.fn(async () => {});
jest.mock('@/features/brief', () => ({ cancelBrief: () => mockCancelBrief() }));
jest.mock('@/features/calendar', () => ({ disconnectGoogle: jest.fn(async () => {}) }));
jest.mock('@/features/health', () => ({ googleHealth: { disconnect: jest.fn(async () => {}) } }));
jest.mock('../api/accountApi', () => ({
  ...jest.requireActual('../api/accountApi'),
  signOut: jest.fn(),
}));

function wrapper({ children }: { children: ReactNode }) {
  const client = new QueryClient({ defaultOptions: { mutations: { retry: false } } });
  return createElement(QueryClientProvider, { client }, children);
}

function fillPhone() {
  useTasksStore.getState().add('Private task');
  useHabitsStore.getState().add('Private habit');
  useHomeStore.getState().remove(useHomeStore.getState().items[0]!.id);
  // A delete just before signing out must not be undoable by the next person.
  useUndoStore.getState().offer('Task deleted', () => useTasksStore.getState().add('Back again'));
}

beforeEach(() => {
  mockCancelBrief.mockClear();
  jest.mocked(signOut).mockReset();
});

describe('A7 sign out', () => {
  it('wipes tasks, habits, layout, preferences, the brief and any pending undo', async () => {
    jest.mocked(signOut).mockResolvedValue();
    fillPhone();
    const { result } = await renderHook(() => useSignOut(), { wrapper });

    await act(async () => result.current.mutate());
    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    await waitFor(() => expect(mockCancelBrief).toHaveBeenCalledTimes(1));

    expect(useTasksStore.getState().tasks).toHaveLength(0);
    expect(useHabitsStore.getState().habits).toHaveLength(0);
    expect(useHomeStore.getState().items).toEqual(useHomeStore.getInitialState().items);
    expect(usePreferences.getState()).toEqual(usePreferences.getInitialState());
    expect(useUndoStore.getState().pending).toBeNull();
    useUndoStore.getState().undo();
    expect(useTasksStore.getState().tasks).toHaveLength(0);

    // What's saved on disk is the empty state too, so a restart doesn't bring it back.
    const saved = JSON.parse((await AsyncStorage.getItem('sentinel.tasks')) ?? '{}');
    expect(saved.state?.tasks).toEqual([]);
    const habits = JSON.parse((await AsyncStorage.getItem('sentinel.habits')) ?? '{}');
    expect(habits.state?.habits).toEqual([]);
  });

  it('keeps the data when sign-out failed (you are still signed in)', async () => {
    jest.mocked(signOut).mockRejectedValue(new Error('offline'));
    useTasksStore.setState({ tasks: [] });
    useTasksStore.getState().add('Still mine');
    const { result } = await renderHook(() => useSignOut(), { wrapper });

    await act(async () => result.current.mutate());
    await waitFor(() => expect(result.current.isError).toBe(true));
    expect(useTasksStore.getState().tasks).toHaveLength(1);
    expect(mockCancelBrief).not.toHaveBeenCalled();
  });
});
