import { useHabitsStore } from '@/features/habits';
import { useNyxStore } from '@/features/nyx';
import { useTasksStore } from '@/features/tasks';

import { forgetLocalData } from '../logic/forgetLocalData';

const mockDisconnect = jest.fn(async () => {});
jest.mock('@/features/calendar', () => ({ disconnectGoogle: () => mockDisconnect() }));
jest.mock('@/features/brief', () => ({ cancelBrief: jest.fn(async () => {}) }));

describe('forgetLocalData', () => {
  it('clears local data and unlinks Google so the next person starts clean', async () => {
    useTasksStore.getState().add('Private task');
    useHabitsStore.getState().add('Private habit');
    expect(useTasksStore.getState().tasks).toHaveLength(1);

    await forgetLocalData();

    expect(useTasksStore.getState().tasks).toHaveLength(0);
    expect(useHabitsStore.getState().habits).toHaveLength(0);
    expect(useNyxStore.getState().messages).toHaveLength(0);
    expect(mockDisconnect).toHaveBeenCalledTimes(1);
  });

  it('still clears the phone when Google is unreachable', async () => {
    mockDisconnect.mockRejectedValueOnce(new Error('offline'));
    useTasksStore.getState().add('Another');
    await expect(forgetLocalData()).resolves.toBeUndefined();
    expect(useTasksStore.getState().tasks).toHaveLength(0);
  });
});
