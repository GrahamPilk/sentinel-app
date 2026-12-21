import * as AppleAuthentication from 'expo-apple-authentication';
import { StyleSheet, View } from 'react-native';

import { Button, radii, spacing, Text } from '@/design-system';

import { useAppleSignInAvailable, useOAuthSignIn } from '../hooks/useOAuthSignIn';

/** Continue with Apple or Google. Apple is required by App Review whenever Google is offered. */
export function SocialSignIn() {
  const oauth = useOAuthSignIn();
  const appleAvailable = useAppleSignInAvailable();

  return (
    <View style={styles.container}>
      {appleAvailable ? (
        <AppleAuthentication.AppleAuthenticationButton
          buttonType={AppleAuthentication.AppleAuthenticationButtonType.CONTINUE}
          buttonStyle={AppleAuthentication.AppleAuthenticationButtonStyle.WHITE}
          cornerRadius={radii.md}
          style={styles.apple}
          onPress={() => oauth.mutate('apple')}
        />
      ) : null}
      <Button
        label="Continue with Google"
        variant="secondary"
        loading={oauth.isPending && oauth.variables === 'google'}
        disabled={oauth.isPending}
        onPress={() => oauth.mutate('google')}
      />
      {oauth.error ? (
        <Text variant="footnote" tone="danger" accessibilityRole="alert">
          {oauth.error.message}
        </Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { gap: spacing.md },
  apple: { height: 48, width: '100%' },
});
