import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { Button, spacing, Text, TextField } from '@/design-system';

import { useEmailAuth, type EmailMode } from '../hooks/useEmailAuth';
import { credentialsProblem } from '../utils/validation';

export function EmailForm() {
  const [mode, setMode] = useState<EmailMode>('sign-in');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [problem, setProblem] = useState<string | null>(null);
  const auth = useEmailAuth();

  const submit = () => {
    const found = credentialsProblem(email, password);
    setProblem(found);
    if (!found) auth.mutate({ mode, email, password });
  };

  const message =
    problem ??
    auth.error?.message ??
    (auth.data === 'confirm-email'
      ? 'Check your inbox to confirm your email, then sign in.'
      : null);

  return (
    <View style={styles.form}>
      <TextField
        label="Email"
        value={email}
        onChangeText={setEmail}
        autoCapitalize="none"
        autoComplete="email"
        keyboardType="email-address"
        textContentType="emailAddress"
      />
      <TextField
        label="Password"
        value={password}
        onChangeText={setPassword}
        secureTextEntry
        autoComplete={mode === 'sign-in' ? 'current-password' : 'new-password'}
        textContentType={mode === 'sign-in' ? 'password' : 'newPassword'}
        onSubmitEditing={submit}
      />
      {message ? (
        <Text
          variant="footnote"
          tone={auth.data === 'confirm-email' && !problem ? 'success' : 'danger'}
          accessibilityRole="alert"
        >
          {message}
        </Text>
      ) : null}
      <Button
        label={mode === 'sign-in' ? 'Sign in' : 'Create account'}
        variant="secondary"
        loading={auth.isPending}
        onPress={submit}
      />
      <Pressable
        accessibilityRole="button"
        onPress={() => {
          setMode(mode === 'sign-in' ? 'sign-up' : 'sign-in');
          setProblem(null);
          auth.reset();
        }}
        style={styles.switch}
      >
        <Text variant="footnote" tone="secondary">
          {mode === 'sign-in' ? 'New to Sentinel? Create an account' : 'Have an account? Sign in'}
        </Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  form: { gap: spacing.md },
  switch: { alignItems: 'center', paddingVertical: spacing.sm },
});
