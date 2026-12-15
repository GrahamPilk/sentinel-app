import { router } from 'expo-router';

import { Card, EmptyState, ListRow } from '@/design-system';
import { timeAgo } from '@/lib/time';

import { sessionTitle } from '../logic/code';
import type { NyxSession } from '../logic/types';

export function NyxHistory({ sessions }: { sessions: NyxSession[] }) {
  if (sessions.length === 0) {
    return (
      <Card label="Nyx history">
        <EmptyState
          title="Nothing yet"
          body="Talk to Nyx on your PC and the conversation syncs here."
        />
      </Card>
    );
  }
  return (
    <Card label="Nyx history" flush>
      {sessions.map((session, index) => (
        <ListRow
          key={session.id}
          first={index === 0}
          title={sessionTitle(session.title, session.turns)}
          subtitle={session.kind === 'dictation' ? 'Dictation' : `${session.turns.length} turns`}
          detail={timeAgo(session.startedAt)}
          onPress={() => router.push({ pathname: '/nyx/[id]', params: { id: session.id } })}
          accessibilityHint="Opens the conversation"
        />
      ))}
    </Card>
  );
}
