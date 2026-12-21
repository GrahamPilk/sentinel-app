import { fireEvent, screen, waitFor } from '@testing-library/react-native';

import { supabase } from '@/lib/supabase';
import { renderWithProviders } from '@/lib/testing';

import { NyxScreen } from '../screens/NyxScreen';

import { useNyxStore } from '../store/nyxStore';

jest.mock('expo-router', () => ({ router: { back: jest.fn(), push: jest.fn() } }));

// `supabase.functions` is a getter that makes a new client each time, so spy on the class.
const functions = () => Object.getPrototypeOf(supabase.functions) as typeof supabase.functions;

describe('NyxScreen', () => {
  beforeEach(() => useNyxStore.setState({ messages: [], mode: 'chat' }));
  afterEach(() => jest.restoreAllMocks());

  it('sends your message with today’s context and shows her reply', async () => {
    const invoke = jest
      .spyOn(functions(), 'invoke')
      .mockResolvedValue({ data: { reply: 'Lift first. Then code.' }, error: null } as never);
    await renderWithProviders(<NyxScreen initialMode="chat" />);

    await fireEvent.changeText(screen.getByLabelText('Message Nyx'), 'what now?');
    await fireEvent.press(screen.getByRole('button', { name: 'Send' }));

    expect(await screen.findByText('Lift first. Then code.')).toBeTruthy();
    expect(screen.getByText('what now?')).toBeTruthy();
    const [name, options] = invoke.mock.calls[0]!;
    expect(name).toBe('nyx-chat');
    const body = (options as { body: { messages: unknown; mode: string; facts: string[] } }).body;
    expect(body.messages).toEqual([{ role: 'user', content: 'what now?' }]);
    expect(body.mode).toBe('chat');
    expect(body.facts[0]).toMatch(/^Local time/);
  });

  it('explains in character when her brain is not deployed', async () => {
    jest.spyOn(functions(), 'invoke').mockResolvedValue({
      data: null,
      error: Object.assign(new Error('non-2xx'), {
        name: 'FunctionsHttpError',
        context: { status: 404 },
      }),
    } as never);
    await renderWithProviders(<NyxScreen initialMode="chat" />);

    await fireEvent.press(screen.getByText('How does my day look?'));

    expect(await screen.findByText(/phone brain isn't switched on/)).toBeTruthy();
    await waitFor(() => expect(useNyxStore.getState().messages[1]?.failed).toBe(true));
  });

  it('falls back to chat when voice needs the app build', async () => {
    await renderWithProviders(<NyxScreen initialMode="voice" />);
    expect(await screen.findByText(/Talking needs the Sentinel app build/)).toBeTruthy();
    await fireEvent.press(screen.getByRole('button', { name: 'Chat instead' }));
    expect(screen.getByLabelText('Message Nyx')).toBeTruthy();
  });
});
