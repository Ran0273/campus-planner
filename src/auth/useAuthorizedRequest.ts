import { useCallback } from 'react';

import { ApiError, isUnauthorizedError } from '../api/client';
import { useAuth } from './AuthContext';

export function useAuthorizedRequest() {
  const { accessToken, signOut } = useAuth();

  return useCallback(
    async <T>(request: (token: string) => Promise<T>): Promise<T> => {
      if (!accessToken) throw new ApiError(401, 'Нет активной сессии.');
      try {
        return await request(accessToken);
      } catch (error) {
        if (isUnauthorizedError(error)) await signOut();
        throw error;
      }
    },
    [accessToken, signOut],
  );
}
