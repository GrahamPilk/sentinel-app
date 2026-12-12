import type { Session } from '@supabase/supabase-js';
import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';

import { supabase } from '@/lib/supabase';

type SessionState = {
  session: Session | null;
  userId: string | null;
  /** True until the stored session has been read from disk on launch. */
  isLoading: boolean;
};

const SessionContext = createContext<SessionState | null>(null);

/** Holds the signed-in session for the whole app and keeps it in step with Supabase auth. */
export function SessionProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let active = true;
    void supabase.auth.getSession().then(({ data }) => {
      if (active) {
        setSession(data.session);
        setIsLoading(false);
      }
    });
    const { data } = supabase.auth.onAuthStateChange((_event, next) => {
      setSession(next);
      setIsLoading(false);
    });
    return () => {
      active = false;
      data.subscription.unsubscribe();
    };
  }, []);

  return (
    <SessionContext.Provider value={{ session, userId: session?.user.id ?? null, isLoading }}>
      {children}
    </SessionContext.Provider>
  );
}

export function useSession(): SessionState {
  const value = useContext(SessionContext);
  if (!value) {
    throw new Error('useSession must be used inside SessionProvider');
  }
  return value;
}

/** For screens that only render behind the session gate, where a user always exists. */
export function useUserId(): string {
  const { userId } = useSession();
  if (!userId) {
    throw new Error('useUserId was called without a signed-in user');
  }
  return userId;
}

export { SessionContext };
