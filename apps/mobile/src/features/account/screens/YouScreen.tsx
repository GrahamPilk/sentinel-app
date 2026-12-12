import { Alert, Linking } from 'react-native';

import { Badge, Button, Card, ListRow, Screen, Text, Toggle } from '@/design-system';
import { hasNyxSync, planLabel, usePlan } from '@/features/code';
import { PRODUCTS, useTabsStore } from '@/features/tabs';
import { useSession } from '@/lib/auth';

import { useDeleteAccount, useDisplayName, useSignOut } from '../hooks/useAccount';

const privacyUrl = process.env.EXPO_PUBLIC_PRIVACY_URL;
const supportUrl = process.env.EXPO_PUBLIC_SUPPORT_URL;

export function YouScreen() {
  const { session } = useSession();
  const name = useDisplayName();
  const plan = usePlan();
  const enabled = useTabsStore((s) => s.enabled);
  const setEnabled = useTabsStore((s) => s.setEnabled);
  const signOut = useSignOut();
  const deleteAccount = useDeleteAccount();

  const email = session?.user.email ?? '';
  const confirmDelete = () =>
    Alert.alert(
      'Delete your Sentinel Account?',
      'This deletes your account and the data every Sentinel product keeps for it: Sentinel Code sync, Nyx, Talos and Peppers. It cannot be undone.',
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Delete', style: 'destructive', onPress: () => deleteAccount.mutate() },
      ],
    );

  return (
    <Screen title="You">
      <Card label="Sentinel Account" flush>
        <ListRow
          first
          title={name.data || email || 'Signed in'}
          subtitle={name.data ? email : undefined}
          right={
            plan.data ? (
              <Badge
                label={planLabel(plan.data)}
                tone={hasNyxSync(plan.data) ? 'accent' : 'neutral'}
              />
            ) : null
          }
        />
      </Card>
      <Card label="Tabs" flush>
        {PRODUCTS.map((product, index) => (
          <ListRow
            key={product.id}
            first={index === 0}
            title={product.name}
            subtitle={product.description}
            right={
              <Toggle
                label={`Show ${product.name}`}
                value={enabled[product.id]}
                onValueChange={(on) => setEnabled(product.id, on)}
              />
            }
          />
        ))}
      </Card>
      {privacyUrl || supportUrl ? (
        <Card label="Help" flush>
          {supportUrl ? (
            <ListRow first title="Support" onPress={() => void Linking.openURL(supportUrl)} />
          ) : null}
          {privacyUrl ? (
            <ListRow
              first={!supportUrl}
              title="Privacy policy"
              onPress={() => void Linking.openURL(privacyUrl)}
            />
          ) : null}
        </Card>
      ) : null}
      <Button
        label="Sign out"
        variant="secondary"
        loading={signOut.isPending}
        onPress={() => signOut.mutate()}
      />
      <Button
        label="Delete account"
        variant="danger"
        loading={deleteAccount.isPending}
        onPress={confirmDelete}
      />
      {deleteAccount.error ? (
        <Text variant="footnote" tone="danger" accessibilityRole="alert">
          {deleteAccount.error.message}
        </Text>
      ) : null}
    </Screen>
  );
}
