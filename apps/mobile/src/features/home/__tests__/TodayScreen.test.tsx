import { fireEvent, screen } from '@testing-library/react-native';
import { router } from 'expo-router';

import { renderWithProviders } from '@/lib/testing';

import { DEFAULT_HOME } from '../logic/widgets';
import { TodayScreen } from '../screens/TodayScreen';
import { useHomeStore } from '../store/homeStore';

jest.mock('expo-router', () => ({
  router: { push: jest.fn(), back: jest.fn() },
  useFocusEffect: jest.fn(),
}));

async function renderToday() {
  await renderWithProviders(<TodayScreen />);
  // Widgets lay out once the grid knows its width.
  await fireEvent(screen.getByTestId('today-grid'), 'layout', {
    nativeEvent: { layout: { x: 0, y: 0, width: 358, height: 0 } },
  });
}

describe('TodayScreen', () => {
  beforeEach(() => {
    useHomeStore.setState({ items: DEFAULT_HOME, editing: false });
    jest.mocked(router.push).mockClear();
  });

  it('shows the starting widgets and the Nyx chat / talk switch', async () => {
    await renderToday();
    for (const name of ['Nyx', 'Weather', 'Calendar', 'Tasks', 'Habits']) {
      expect(screen.getByRole('button', { name })).toBeTruthy();
    }
    await fireEvent.press(screen.getByRole('button', { name: 'Talk to Nyx' }));
    expect(router.push).toHaveBeenCalledWith({ pathname: '/nyx', params: { mode: 'voice' } });
  });

  it('pops a widget out to full screen', async () => {
    await renderToday();
    await fireEvent.press(screen.getByRole('button', { name: 'Tasks' }));
    expect(router.push).toHaveBeenCalledWith({ pathname: '/w/[kind]', params: { kind: 'tasks' } });
  });

  it('holding a widget starts edit mode, where widgets can be resized and removed', async () => {
    await renderToday();
    await fireEvent(screen.getByRole('button', { name: 'Tasks' }), 'longPress');
    expect(screen.getByText('Edit Today')).toBeTruthy();

    await fireEvent.press(screen.getByRole('button', { name: /^Resize Tasks/ }));
    expect(useHomeStore.getState().items.find((i) => i.kind === 'tasks')?.size).toBe('large');

    await fireEvent.press(screen.getByRole('button', { name: 'Remove Habits' }));
    expect(useHomeStore.getState().items.some((i) => i.kind === 'habits')).toBe(false);

    await fireEvent.press(screen.getByRole('button', { name: 'Done editing Today' }));
    expect(useHomeStore.getState().editing).toBe(false);
  });
});
