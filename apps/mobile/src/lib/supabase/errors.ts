/** PostgREST's answer when a schema isn't exposed in the API settings (or doesn't exist). */
const SCHEMA_NOT_EXPOSED = 'PGRST106';
/** A table or function that isn't there yet. */
const RELATION_MISSING = ['42P01', 'PGRST205', 'PGRST202'];

/**
 * True when a product's data simply isn't reachable yet, such as Peppers before its schema is
 * exposed. Features show "not connected" for these instead of an error.
 */
export function isNotConnectedError(error: unknown): boolean {
  const code = (error as { code?: unknown } | null)?.code;
  return (
    code === SCHEMA_NOT_EXPOSED || (typeof code === 'string' && RELATION_MISSING.includes(code))
  );
}
