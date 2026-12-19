import type { AuthTokens } from '../components/types/auth.types';

const ACCESS_TOKEN_KEY = 'nutribudget_access_token';
const REFRESH_TOKEN_KEY = 'nutribudget_refresh_token';

type AuthFailureListener = (reason?: string) => void;
const authFailureListeners = new Set<AuthFailureListener>();

export const tokenStorage = {
  getAccessToken(): string | null {
    return localStorage.getItem(ACCESS_TOKEN_KEY);
  },

  getRefreshToken(): string | null {
    return localStorage.getItem(REFRESH_TOKEN_KEY);
  },

  setTokens({ accessToken, refreshToken }: AuthTokens): void {
    localStorage.setItem(ACCESS_TOKEN_KEY, accessToken);
    localStorage.setItem(REFRESH_TOKEN_KEY, refreshToken);
  },

  clearTokens(): void {
    localStorage.removeItem(ACCESS_TOKEN_KEY);
    localStorage.removeItem(REFRESH_TOKEN_KEY);
  },

  hasTokens(): boolean {
    return Boolean(this.getAccessToken() || this.getRefreshToken());
  },

  /** Subscribe from AuthProvider to react to forced logouts triggered by apiClient */
  onAuthFailure(listener: AuthFailureListener): () => void {
    authFailureListeners.add(listener);
    return () => {
      authFailureListeners.delete(listener);
    };
  },

  emitAuthFailure(reason?: string): void {
    this.clearTokens();
    authFailureListeners.forEach((listener) => listener(reason));
  },
};