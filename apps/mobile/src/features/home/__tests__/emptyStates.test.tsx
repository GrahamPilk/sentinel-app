import { fireEvent, screen } from '@testing-library/react-native';
import { router } from 'expo-router';

import { deleteHabit, HabitsScreen, useHabitsStore } from '@/features/habits';
import { deleteTask, TasksScreen, useTasksStore } from '@/features/tasks';
import { renderWithProviders } from '@/lib/testing';

import { DEFAULT_HOME } from '../logic/widgets';
import { TodayScreen } from '../screens/TodayScreen';
import { removeWidget, useHomeStore } from '../store/homeStore';
import { HabitsWidget } from '../widgets/HabitsWidget';
import { TasksWidget } from '../widgets/TasksWidget';

// Break-it check A5: delete the last task, habit and widget. Today stays usable and says what to add.

jest.mock('expo-router', () => ({
  router: { push: jest.fn(), back: jest.fn() },
  useFocusEffect: jest.fn(),
}));

beforeEach(() => {
  useHomeStore.setState({ items: DEFAULT_HOME, editing: false });
  useTasksStore.setState({ tasks: [] });
  useHabitsStore.setState({ habits: [] });
  jest.mocked(router.push).mockClear();
});

describe('A5 delete the last item', () => {
  it('removing every widget leaves a blank Today with a way to add one', async () => {
    for (const item of useHomeStore.getState().items) removeWidget(item.id);
    expect(useHomeStore.getState().items).toHaveLength(0);

    await renderWithProviders(<TodayScreen />);
    expect(screen.getByText('A blank Today')).toBeTruthy();
    await fireEvent.press(screen.getByRole('button', { name: 'Add a widget' }));
    expect(router.push).toHaveBeenCalledWith('/add-widget');
  });

  it('the last task gone: the list and the widget both say what to do', async () => {
    useTasksStore.getState().add('Only task');
    deleteTask(useTasksStore.getState().tasks[0]!.id);

    await renderWithProviders(<TasksScreen />);
    expect(screen.getByText('Nothing on your list')).toBeTruthy();
    await screen.unmount();
    for (const size of ['small', 'wide', 'large'] as const) {
      await renderWithProviders(<TasksWidget size={size} editing={false} />);
      expect(screen.getByText('Tap to add a task.')).toBeTruthy();
      await screen.unmount();
    }
  });

  it('the last habit gone: the list and the widget both say what to do', async () => {
    useHabitsStore.getState().add('Only habit');
    deleteHabit(useHabitsStore.getState().habits[0]!.id);

    await renderWithProviders(<HabitsScreen />);
    expect(screen.getByText('No habits yet')).toBeTruthy();
    await screen.unmount();
    for (const size of ['small', 'wide', 'large'] as const) {
      await renderWithProviders(<HabitsWidget size={size} editing={false} />);
      expect(screen.getByText(/Tap to start one/)).toBeTruthy();
      await screen.unmount();
    }
  });
});
