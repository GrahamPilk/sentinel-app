import { fireEvent, screen, waitFor } from '@testing-library/react-native';

import { renderWithProviders } from '@/lib/testing';

import { fetchMyBugReports, sendBugReport } from '../api/bugsApi';
import { ReportBugScreen } from '../screens/ReportBugScreen';

jest.mock('../api/bugsApi', () => ({
  sendBugReport: jest.fn(async () => {}),
  fetchMyBugReports: jest.fn(async () => []),
  bugSource: () => 'test',
}));

beforeEach(() => jest.mocked(sendBugReport).mockClear());

describe('ReportBugScreen', () => {
  it('asks for the product first, then sends product and description', async () => {
    await renderWithProviders(<ReportBugScreen />);
    await fireEvent.changeText(
      screen.getByLabelText('Describe the bug'),
      'Talos froze when I finished a set.',
    );
    await fireEvent.press(screen.getByRole('button', { name: 'Send report' }));
    expect(screen.getByText('Pick the product first.')).toBeTruthy();
    expect(sendBugReport).not.toHaveBeenCalled();

    await fireEvent.press(screen.getByRole('radio', { name: 'Talos' }));
    await fireEvent.press(screen.getByRole('button', { name: 'Send report' }));
    await waitFor(() =>
      expect(sendBugReport).toHaveBeenCalledWith('talos', 'Talos froze when I finished a set.'),
    );
    expect(await screen.findByText(/Sent\. Thanks/)).toBeTruthy();
  });

  it('lists your earlier reports with their status', async () => {
    jest.mocked(fetchMyBugReports).mockResolvedValueOnce([
      {
        id: '1',
        product: 'nyx',
        body: 'Nyx stopped listening',
        status: 'fixed',
        createdAt: new Date().toISOString(),
      },
    ]);
    await renderWithProviders(<ReportBugScreen />);
    expect(await screen.findByText('Nyx stopped listening')).toBeTruthy();
    expect(screen.getByText('Fixed')).toBeTruthy();
  });
});
