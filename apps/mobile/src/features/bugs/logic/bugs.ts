/** What a bug can be about. Values match public.bug_reports.product (Sentinel-Code ADR 0049). */
export type BugProduct = 'sentinel_app' | 'sentinel_code' | 'nyx' | 'talos' | 'peppers' | 'website';

export const BUG_PRODUCTS: readonly { value: BugProduct; label: string }[] = [
  { value: 'sentinel_app', label: 'Sentinel App' },
  { value: 'sentinel_code', label: 'Sentinel Code' },
  { value: 'nyx', label: 'Nyx' },
  { value: 'talos', label: 'Talos' },
  { value: 'peppers', label: 'Peppers' },
  { value: 'website', label: 'Website' },
];

export type BugStatus = 'new' | 'seen' | 'fixed' | 'wont_fix';

export type BugReport = {
  id: string;
  product: BugProduct;
  body: string;
  status: BugStatus;
  createdAt: string;
};

export const BUG_MIN = 10;
export const BUG_MAX = 4000;

/** Trims and checks a description. Returns the text to send, or why it can't go yet. */
export function checkBug(raw: string): { ok: true; body: string } | { ok: false; reason: string } {
  const body = raw.trim();
  if (body.length < BUG_MIN) return { ok: false, reason: 'Say a little more about what happened.' };
  if (body.length > BUG_MAX)
    return { ok: false, reason: `Keep it under ${BUG_MAX.toLocaleString()} characters.` };
  return { ok: true, body };
}

export function productLabel(product: string): string {
  return BUG_PRODUCTS.find((p) => p.value === product)?.label ?? 'Other';
}

export function statusLabel(status: string): string {
  return { new: 'Sent', seen: 'Seen', fixed: 'Fixed', wont_fix: "Won't fix" }[status] ?? 'Sent';
}

function isProduct(value: unknown): value is BugProduct {
  return BUG_PRODUCTS.some((p) => p.value === value);
}

export function toBugReport(row: Record<string, unknown>): BugReport {
  const status = row.status;
  return {
    id: String(row.id ?? ''),
    product: isProduct(row.product) ? row.product : 'sentinel_app',
    body: typeof row.body === 'string' ? row.body : '',
    status: status === 'seen' || status === 'fixed' || status === 'wont_fix' ? status : 'new',
    createdAt: typeof row.created_at === 'string' ? row.created_at : '',
  };
}
