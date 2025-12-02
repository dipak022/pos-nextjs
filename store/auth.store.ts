import { create } from 'zustand';
import { User } from '@/types';
import authService from '@/services/auth.service';

interface AuthState {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  
  // Actions
  setUser: (user: User) => void;
  setToken: (token: string) => void;
  logout: () => void;
  initialize: () => Promise<void>;
  login: (user: User, token: string) => void;
}

export const useAuthStore = create<AuthState>((set, get) => ({
  user: null,
  token: null,
  isAuthenticated: false,
  isLoading: true,

  // Set user and mark as authenticated
  setUser: (user) => {
    authService.setUser(user);
    set({
      user,
      isAuthenticated: true,
    });
  },

  // Set token
  setToken: (token) => {
    authService.setToken(token);
    set({
      token,
    });
  },

  // Combined login action
  login: (user, token) => {
    authService.setUser(user);
    authService.setToken(token);
    set({
      user,
      token,
      isAuthenticated: true,
    });
  },

  // Logout and clear everything
  logout: () => {
    authService.clearAuth();
    set({
      user: null,
      token: null,
      isAuthenticated: false,
    });
  },

  // Initialize auth state from localStorage
  initialize: async () => {
    try {
      const token = authService.getToken();
      const user = authService.getUser();

      if (token && user) {
        // Verify token is still valid by fetching current user
        try {
          const currentUser = await authService.getCurrentUser();
          set({
            token,
            user: currentUser,
            isAuthenticated: true,
            isLoading: false,
          });
        } catch (error) {
          // Token is invalid, clear auth
          authService.clearAuth();
          set({
            token: null,
            user: null,
            isAuthenticated: false,
            isLoading: false,
          });
        }
      } else {
        set({
          token: null,
          user: null,
          isAuthenticated: false,
          isLoading: false,
        });
      }
    } catch (error) {
      console.error('Auth initialization error:', error);
      set({
        token: null,
        user: null,
        isAuthenticated: false,
        isLoading: false,
      });
    }
  },
}));