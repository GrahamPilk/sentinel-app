import { fireEvent, screen, waitFor } from '@testing-library/react-native';

import { supabase } from '@/lib/supabase';
import { renderWithProviders } from '@/lib/testing';

import { SignInScreen } from '../screens/SignInScreen';

describe('SignInScreen', () => {
  afterEach(() => jest.restoreAllMocks());

  it('offers Google and email, and checks the form before sending', async () => {
    const signIn = jest.spyOn(supabase.auth, 'signInWithPassword');
    await renderWithProviders(<SignInScreen />, null);

    expect(screen.getByText('Continue with Google')).toBeTruthy();
    await fireEvent.press(screen.getByRole('button', { name: 'Sign in' }));
    expect(screen.getByText('Enter a valid email.')).toBeTruthy();
    expect(signIn).not.toHaveBeenCalled();
  });

  it('signs in with the Sentinel Account email and password', async () => {
    const signIn = jest
      .spyOn(supabase.auth, 'signInWithPassword')
      .mockResolvedValue({ data: { user: null, session: null }, error: null } as never);
    await renderWithProviders(<SignInScreen />, null);

    await fireEvent.changeText(screen.getByLabelText('Email'), ' me@example.com ');
    await fireEvent.changeText(screen.getByLabelText('Password'), 'correct-horse');
    await fireEvent.press(screen.getByRole('button', { name: 'Sign in' }));

    await waitFor(() =>
      expect(signIn).toHaveBeenCalledWith({ email: 'me@example.com', password: 'correct-horse' }),
    );
  });
});
