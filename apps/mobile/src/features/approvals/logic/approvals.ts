/** An agent on one of your PCs waiting for your OK (Sentinel-Code ADR 0047). */
export type Approval = {
  id: string;
  deviceId: string | null;
  project: string;
  agent: string;
  tool: string;
  summary: string;
  reason: string;
  createdAt: string;
  expiresAt: string;
};

/** The one screen an approval notification may open. */
export const APPROVALS_PATH = '/approvals';
export const APPROVAL_CATEGORY = 'agent-approval';
export const APPROVE_ACTION = 'approve';
export const DENY_ACTION = 'deny';

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export function toApproval(row: Record<string, unknown>): Approval {
  const text = (v: unknown) => (typeof v === 'string' ? v : '');
  return {
    id: text(row.id),
    deviceId: typeof row.device_id === 'string' ? row.device_id : null,
    project: text(row.project),
    agent: text(row.agent),
    tool: text(row.tool),
    summary: text(row.summary),
    reason: text(row.reason),
    createdAt: text(row.created_at),
    expiresAt: text(row.expires_at),
  };
}

/** Still open: not past its expiry. */
export function isOpen(a: Approval, now = Date.now()): boolean {
  const t = Date.parse(a.expiresAt);
  return Number.isFinite(t) && t > now;
}

/** "12m left", "under a minute". */
export function timeLeft(a: Approval, now = Date.now()): string {
  const ms = Date.parse(a.expiresAt) - now;
  if (!(ms > 0)) return 'expired';
  const m = Math.floor(ms / 60_000);
  return m < 1 ? 'under a minute' : `${m}m left`;
}

/**
 * What a tapped notification asks for. Only our own category, a real id and our two actions
 * count: notification data is not trusted to do anything else.
 */
export function notificationIntent(
  category: string | null | undefined,
  action: string,
  data: unknown,
): { kind: 'open' } | { kind: 'answer'; id: string; allow: boolean } | null {
  if (category !== APPROVAL_CATEGORY) return null;
  const id = (data as { id?: unknown } | null)?.id;
  if (action === APPROVE_ACTION || action === DENY_ACTION) {
    return typeof id === 'string' && UUID.test(id)
      ? { kind: 'answer', id, allow: action === APPROVE_ACTION }
      : { kind: 'open' };
  }
  return { kind: 'open' };
}
