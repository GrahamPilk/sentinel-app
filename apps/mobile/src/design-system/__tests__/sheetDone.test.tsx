import { fireEvent, screen } from '@testing-library/react-native';

import { renderWithProviders } from '@/lib/testing';

import { Screen } from '../components/Screen';
import { SheetContext } from '../components/SheetDone';
import { Text } from '../components/Text';

describe('Screen in a sheet', () => {
  it('puts one Done checkmark in the title row', async () => {
    const close = jest.fn();
    await renderWithProviders(
      <SheetContext.Provider value={close}>
        <Screen title="Tasks" subtitle="3 open">
          <Text>Body</Text>
        </Screen>
      </SheetContext.Provider>,
    );
    expect(screen.getAllByRole('button', { name: 'Done' })).toHaveLength(1);
    await fireEvent.press(screen.getByRole('button', { name: 'Done' }));
    expect(close).toHaveBeenCalledTimes(1);
  });

  it('shows no Done outside a sheet', async () => {
    await renderWithProviders(
      <Screen title="Tasks">
        <Text>Body</Text>
      </Screen>,
    );
    expect(screen.queryByRole('button', { name: 'Done' })).toBeNull();
  });
});
