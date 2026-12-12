import { Image, KeyboardAvoidingView, ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { colors, gutter, spacing, Text } from '@/design-system';

import { EmailForm } from '../components/EmailForm';
import { SocialSignIn } from '../components/SocialSignIn';

const wordmark = require('../../../../assets/wordmark.png');

export function SignInScreen() {
  return (
    <SafeAreaView style={styles.safe}>
      <KeyboardAvoidingView behavior="padding" style={styles.flex}>
        <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
          <View style={styles.hero}>
            <Image
              source={wordmark}
              style={styles.wordmark}
              resizeMode="contain"
              accessibilityLabel="Sentinel"
            />
            <Text variant="title">Your whole stack, one app.</Text>
            <Text tone="secondary">
              Your PCs, your workouts and Nyx in one place. Sign in with the same Sentinel Account
              you use for Sentinel Code, Talos and Peppers.
            </Text>
          </View>
          <SocialSignIn />
          <View style={styles.divider}>
            <View style={styles.rule} />
            <Text variant="label" tone="secondary">
              or email
            </Text>
            <View style={styles.rule} />
          </View>
          <EmailForm />
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.bg },
  flex: { flex: 1 },
  content: { padding: gutter, gap: spacing.xl, paddingTop: spacing.xxl * 2 },
  hero: { gap: spacing.md },
  wordmark: { width: 180, height: 29 },
  divider: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  rule: { flex: 1, height: 1, backgroundColor: colors.line },
});
