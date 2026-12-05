import { useQueryClient } from '@tanstack/react-query';
import { createContext, ReactNode, useCallback, useContext, useEffect, useState } from 'react';

import { getCurrentUser, signIn as signInRequest } from '../api/auth';
import { ApiError, getErrorMessage, isUnauthorizedError } from '../api/client';
import { clearDraft } from '../storage/draftStorage';
import { LoginInput, User } from '../types/auth';
import { readToken, removeToken, saveToken } from './authStorage';

interface AuthContextValue {
  user: User | null;
  accessToken: string | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  sessionError: string | null;
  signIn: (credentials: LoginInput) => Promise<void>;
  signOut: () => Promise<void>;
  retrySessionRestore: () => void;
  checkSession: () => Promise<User>;
}

type RestoreResult =
  | { kind: 'no-token' }
  | { kind: 'restored'; token: string; user: User }
  | { kind: 'invalid-token' }
  | { kind: 'failed'; message: string };

async function restoreStoredSession(): Promise<RestoreResult> {
  const token = await readToken();
  if (!token) return { kind: 'no-token' };
  try {
    const user = await getCurrentUser(token);
    return { kind: 'restored', token, user };
  } catch (error) {
    if (isUnauthorizedError(error)) {
      await removeToken();
      await clearDraft();
      return { kind: 'invalid-token' };
    }
    return { kind: 'failed', message: getErrorMessage(error) };
  }
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const queryClient = useQueryClient();
  const [user, setUser] = useState<User | null>(null);
  const [accessToken, setAccessToken] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [sessionError, setSessionError] = useState<string | null>(null);

  const applyRestoreResult = useCallback((result: RestoreResult) => {
    if (result.kind === 'restored') {
      setAccessToken(result.token);
      setUser(result.user);
    }
    setSessionError(result.kind === 'failed' ? result.message : null);
    setIsLoading(false);
  }, []);

  useEffect(() => {
    let isMounted = true;
    restoreStoredSession().then((result) => {
      if (isMounted) applyRestoreResult(result);
    });
    return () => {
      isMounted = false;
    };
  }, [applyRestoreResult]);

  const retrySessionRestore = useCallback(() => {
    setIsLoading(true);
    restoreStoredSession().then(applyRestoreResult);
  }, [applyRestoreResult]);

  const signIn = useCallback(
    async (credentials: LoginInput) => {
      const response = await signInRequest(credentials);
      await saveToken(response.accessToken);
      queryClient.clear();
      setSessionError(null);
      setAccessToken(response.accessToken);
      setUser(response.user);
    },
    [queryClient],
  );

  const signOut = useCallback(async () => {
    await removeToken();
    await clearDraft();
    setAccessToken(null);
    setUser(null);
    queryClient.clear();
  }, [queryClient]);

  const checkSession = useCallback(async (): Promise<User> => {
    if (!accessToken) throw new ApiError(401, 'Нет активной сессии.');
    try {
      const currentUser = await getCurrentUser(accessToken);
      setUser(currentUser);
      return currentUser;
    } catch (error) {
      if (isUnauthorizedError(error)) await signOut();
      throw error;
    }
  }, [accessToken, signOut]);

  const value: AuthContextValue = {
    user,
    accessToken,
    isLoading,
    isAuthenticated: Boolean(accessToken && user),
    sessionError,
    signIn,
    signOut,
    retrySessionRestore,
    checkSession,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth() должен вызываться внутри <AuthProvider>');
  }
  return context;
}
