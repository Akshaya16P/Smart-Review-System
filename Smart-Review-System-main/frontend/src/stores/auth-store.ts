import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import axios from 'axios';
import api from '@/lib/api';

// Auth store managing session state and role-based permissions
export type UserRole = 'SUPER_ADMIN' | 'ADMIN' | 'LEADER' | 'GUIDE' | 'TEAM_MEMBER' | 'PANEL' | 'MENTOR';

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  department_id?: number;
}

interface AuthState {
  user: User | null;
  accessToken: string | null;
  refreshToken: string | null;
  activeBatchId: number;
  activeBatchName: string;
  isAuthenticated: boolean;
  login: (email: string, password: string) => Promise<User>;
  logout: () => void;
  setActiveBatch: (id: number, name: string) => void;
}

const getLoginErrorMessage = (error: unknown) => {
  if (axios.isAxiosError(error)) {
    const serverMessage = error.response?.data?.message;
    const status = error.response?.status;

    if (serverMessage) {
      return serverMessage;
    }

    if (status === 401) {
      return 'Invalid email or password.';
    }

    if (status === 403) {
      return 'Your account is disabled or restricted.';
    }

    if (status) {
      return `Login failed with status ${status}. Please try again.`;
    }

    return 'Unable to reach the authentication server. Please check your connection.';
  }

  if (error instanceof Error && error.message) {
    return error.message;
  }

  return 'Login failed. Please try again.';
};

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      user: null,
      accessToken: null,
      refreshToken: null,
      activeBatchId: 1,
      activeBatchName: '2024–25',
      isAuthenticated: false,

      login: async (email: string, password: string) => {
        try {
          const res = await api.post('/auth/login', { email, password });
          if (!res.data?.success) {
            throw new Error(res.data?.message || 'Login failed. Please try again.');
          }

          const { user, accessToken, refreshToken } = res.data.data ?? {};
          if (!user || !accessToken) {
            throw new Error('Authentication response was incomplete.');
          }

          const normalizedUser = { ...user, id: user.id || user._id };
          set({
            user: normalizedUser,
            accessToken,
            refreshToken: refreshToken ?? null,
            isAuthenticated: true,
          });

          return normalizedUser;
        } catch (err) {
          const message = getLoginErrorMessage(err);
          console.error('Login failed:', message);
          throw new Error(message);
        }
      },

      logout: () => {
        set({ user: null, accessToken: null, refreshToken: null, isAuthenticated: false });
      },

      setActiveBatch: (id, name) => set({ activeBatchId: id, activeBatchName: name }),
    }),
    {
      name: 'auth-storage',
    }
  )
);
