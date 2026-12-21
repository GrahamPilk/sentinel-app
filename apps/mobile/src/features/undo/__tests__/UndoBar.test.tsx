import { act, fireEvent, screen } from '@testing-library/react-native';

import { deleteTask, useTasksStore } from '@/features/tasks';
import { renderWithProviders } from '@/lib/testing';

import { UndoBar } from '../components/UndoBar';
import { UNDO_MS } from '../logic/undo';
import { useUndoStore } from '../store/undoStore';

beforeEach(() => {
  useUndoStore.setState({ pending: null });
  useTasksStore.setState({ tasks: [] });
});

describe('UndoBar', () => {
  it('shows after a delete and puts the task back once', async () => {
    useTasksStore.getState().add('Call the bank');
    const id = useTasksStore.getState().tasks[0]!.id;
    await renderWithProviders(<UndoBar />);
    await act(async () => deleteTask(id));

    expect(screen.getByText('Task deleted')).toBeTruthy();
    await fireEvent.press(screen.getByRole('button', { name: 'Undo' }));
    expect(useTasksStore.getState().tasks.map((t) => t.title)).toEqual(['Call the bank']);
    expect(screen.queryByText('Task deleted')).toBeNull();
  });

  it('goes away on its own', async () => {
    jest.useFakeTimers();
    try {
      useTasksStore.getState().add('Temp');
      const id = useTasksStore.getState().tasks[0]!.id;
      await renderWithProviders(<UndoBar />);
      await act(async () => deleteTask(id));
      expect(screen.getByText('Task deleted')).toBeTruthy();
      await act(async () => jest.advanceTimersByTime(UNDO_MS + 10));
      expect(useUndoStore.getState().pending).toBeNull();
    } finally {
      jest.useRealTimers();
    }
  });
});
