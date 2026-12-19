import {
  useCallback,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { AuthContext, type AuthContextValue } from './auth-context';
import { authService } from '../services/auth.service';
import { tokenStorage } from '../utils/tokenStorage';
import type {
  AuthUser,
  LoginRequest,
  RegisterRequest,
} from '../components/types/auth.types';

interface AuthProviderProps {
  children: ReactNode;
}

export function AuthProvider({ children }: AuthProviderProps) {
  const queryClient = useQueryClient();
  const [user, setUser] = useState<AuthUser | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  const clearSession = useCallback(() => {
    tokenStorage.clearTokens();
    setUser(null);
    queryClient.clear();
  }, [queryClient]);

  const refreshUser = useCallback(async () => {
    const currentUser = await authService.getCurrentUser();
    setUser(currentUser);
  }, []);

  // Bootstrap session on initial app load
  useEffect(() => {
    let isMounted = true;

    async function bootstrapSession() {
      if (!tokenStorage.hasTokens()) {
        if (isMounted) setIsLoading(false);
        return;
      }

      try {
        // If accessToken is expired, apiClient silently refreshes it via refreshToken
        const currentUser = await authService.getCurrentUser();
        if (isMounted) setUser(currentUser);
      } catch {
        tokenStorage.clearTokens();
        if (isMounted) setUser(null);
      } finally {
        if (isMounted) setIsLoading(false);
      }
    }

    bootstrapSession();

    return () => {
      isMounted = false;
    };
  }, []);

  // Listen for forced logouts emitted by apiClient (revoked/expired refresh token)
  useEffect(() => {
    return tokenStorage.onAuthFailure((reason) => {
      clearSession();
      if (reason) {
        toast.error(reason);
      }
    });
  }, [clearSession]);

  const login = useCallback(async (credentials: LoginRequest) => {
    const tokens = await authService.login(credentials);
    tokenStorage.setTokens({
      accessToken: tokens.accessToken,
      refreshToken: tokens.refreshToken,
    });

    try {
      const currentUser = await authService.getCurrentUser();
      setUser(currentUser);
    } catch (error) {
      tokenStorage.clearTokens();
      throw error;
    }
  }, []);

  const register = useCallback(async (payload: RegisterRequest) => {
    const tokens = await authService.register(payload);
    tokenStorage.setTokens({
      accessToken: tokens.accessToken,
      refreshToken: tokens.refreshToken,
    });

    try {
      const currentUser = await authService.getCurrentUser();
      setUser(currentUser);
    } catch (error) {
      tokenStorage.clearTokens();
      throw error;
    }
  }, []);

  const logout = useCallback(async () => {
    const refreshToken = tokenStorage.getRefreshToken();
    try {
      await authService.logout(refreshToken);
    } catch {
      // Clear local session even if the token was already expired/revoked server-side
    } finally {
      clearSession();
    }
  }, [clearSession]);

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      isAuthenticated: Boolean(user),
      isLoading,
      login,
      register,
      logout,
      refreshUser,
    }),
    [user, isLoading, login, register, logout, refreshUser]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}