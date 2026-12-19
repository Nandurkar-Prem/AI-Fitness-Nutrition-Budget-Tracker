import { apiClient } from './apiClient';
import type {
  AuthResponse,
  AuthUser,
  LoginRequest,
  RefreshTokenRequest,
  RegisterRequest,
} from '../components/types/auth.types';

export const authService = {
  async login(payload: LoginRequest): Promise<AuthResponse> {
    const { data } = await apiClient.post<AuthResponse>('/auth/login', payload);
    return data;
  },

  async register(payload: RegisterRequest): Promise<AuthResponse> {
    const { data } = await apiClient.post<AuthResponse>('/auth/register', payload);
    return data;
  },

  async refresh(payload: RefreshTokenRequest): Promise<AuthResponse> {
    const { data } = await apiClient.post<AuthResponse>('/auth/refresh', payload);
    return data;
  },

  async logout(refreshToken: string | null): Promise<void> {
    if (!refreshToken) return;
    await apiClient.post(
      '/auth/logout',
      { refreshToken },
      { skipAuthRefresh: true } as Record<string, unknown>
    );
  },

  async getCurrentUser(): Promise<AuthUser> {
    const { data } = await apiClient.get<AuthUser>('/users/me');
    return data;
  },
};