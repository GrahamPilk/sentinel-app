export type Plan = 'free' | 'plus' | 'pro' | 'teams';

export type Device = {
  id: string;
  name: string;
  platform: string;
  appVersion: string;
  lastSeenAt: string;
};

export type NyxNote = { id: string; text: string; at?: number };

export type NyxTurn = { role: 'you' | 'nyx' | 'action'; text: string; at: number };

export type NyxSession = {
  id: string;
  kind: 'talk' | 'dictation';
  title: string;
  startedAt: string;
  endedAt: string;
  turns: NyxTurn[];
};
