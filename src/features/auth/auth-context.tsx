import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';

import {
  deleteAccount as deleteAccountRequest,
  fetchMe,
  updateAccount,
  loginAccount,
  logoutAccount,
  registerAccount,
} from '@/lib/auth-api';
import { queryClient } from '@/lib/query-client';
import { IdleGuard } from '@/features/auth/idle-guard';
import { clearToken, readToken, saveToken } from '@/lib/session';

type AuthState =
  | { status: 'loading' }
  | { status: 'anonymous' }
  | { status: 'unreachable'; token: string }
  | { status: 'authenticated'; token: string; email: string; name: string };

type AuthContextValue = AuthState & {
  register: (name: string, email: string, password: string) => Promise<void>;
  login: (email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  removeAccount: () => Promise<void>;
  updateProfile: (input: { name: string; email: string; currentPassword: string; newPassword: string }) => Promise<void>;
};

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<AuthState>({ status: 'loading' });

  useEffect(() => {
    let cancelled = false;
    (async () => {
      const token = await readToken();
      if (!token) {
        if (!cancelled) setState({ status: 'anonymous' });
        return;
      }
      try {
        const me = await fetchMe(token);
        if (!cancelled) setState({ status: 'authenticated', token, email: me.email, name: me.name });
      } catch (error) {
        const status = error instanceof Error && 'status' in error ? Number(error.status) : 0;
        if (status === 401) {
          await clearToken();
          if (!cancelled) setState({ status: 'anonymous' });
          return;
        }
        if (!cancelled) setState({ status: 'unreachable', token });
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const value = useMemo<AuthContextValue>(() => {
    return {
      ...state,
      async register(name, email, password) {
        const session = await registerAccount(name, email, password);
        await saveToken(session.token);
        queryClient.clear();
        setState({ status: 'authenticated', token: session.token, email: session.email, name: session.name });
      },
      async login(email, password) {
        const session = await loginAccount(email, password);
        await saveToken(session.token);
        queryClient.clear();
        setState({ status: 'authenticated', token: session.token, email: session.email, name: session.name });
      },
      async logout() {
        const token = state.status === 'authenticated' || state.status === 'unreachable' ? state.token : null;
        setState({ status: 'anonymous' });
        await clearToken();
        queryClient.clear();
        if (token) {
          try {
            await logoutAccount(token);
          } catch {
            // La session locale est déjà effacée.
          }
        }
      },
      async updateProfile(input) {
        if (state.status !== 'authenticated') {
          throw new Error('Connectez-vous pour modifier le compte.');
        }
        const profile = await updateAccount(state.token, input);
        setState({ status: 'authenticated', token: state.token, email: profile.email, name: profile.name });
      },
      async removeAccount() {
        if (state.status !== 'authenticated') {
          throw new Error('Connectez-vous pour supprimer le compte.');
        }
        await deleteAccountRequest(state.token);
        await clearToken();
        queryClient.clear();
        setState({ status: 'anonymous' });
      },
    };
  }, [state]);

  return (
    <AuthContext.Provider value={value}>
      <IdleGuard>{children}</IdleGuard>
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth doit être utilisé dans AuthProvider.');
  return context;
}
