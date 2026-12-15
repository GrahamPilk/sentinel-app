import * as Haptics from 'expo-haptics';
import { Alert } from 'react-native';

import { Card } from '@/design-system';

import { useAnswerApproval, useApprovals } from '../hooks/useApprovals';
import { ApprovalRow } from './ApprovalRow';

/** "Waiting on you": open prompts from your PCs. Renders nothing when there are none. */
export function ApprovalsCard() {
  const approvals = useApprovals();
  const answer = useAnswerApproval();
  const open = approvals.data ?? [];
  if (!open.length) return null;

  const respond = (id: string, allow: boolean) => {
    void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    answer.mutate(
      { id, allow },
      {
        onSuccess: (ok) => {
          if (!ok) Alert.alert('Already handled', 'It was answered on your PC or it expired.');
        },
        onError: () => Alert.alert('Couldn’t send that', 'Check your connection and try again.'),
      },
    );
  };

  return (
    <Card label={`Waiting on you · ${open.length}`} flush>
      {open.map((a, i) => (
        <ApprovalRow
          key={a.id}
          approval={a}
          first={i === 0}
          busy={answer.isPending && answer.variables?.id === a.id}
          onAnswer={(allow) => respond(a.id, allow)}
        />
      ))}
    </Card>
  );
}
