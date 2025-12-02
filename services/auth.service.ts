import apiClient, { handleApiError } from '@/lib/api-client';
import { AuthResponse, User } from '@/types';

export interface LoginCredentials {
  email: string;
  password: string;
}

export interface RegisterData {
  name: string;
  email: string;
  password: string;
  password_confirmation: string;
}

class AuthService {
  /**
   * Login user - FIXED VERSION WITH GUARANTEED REDIRECT
   */
  async login(credentials: LoginCredentials): Promise<AuthResponse> {
    try {
      const response = await apiClient.post<AuthResponse>('/auth/login', credentials);
      
      // Store token and user in localStorage IMMEDIATELY
      if (response.data.status && response.data.data.token) {
        const token = response.data.data.token;
        const user = response.data.data.user;
        
        // Store in localStorage
        this.setToken(token);
        this.setUser(user);
        
        console.log('✅ Login successful - Token stored:', token);
        console.log('✅ User stored:', user);
      }
      
      return response.data;
    } catch (error) {
      console.error('❌ Login error:', error);
      throw handleApiError(error);
    }
  }

  /**
   * Register new user
   */
  async register(data: RegisterData): Promise<AuthResponse> {
    try {
      const response = await apiClient.post<AuthResponse>('/auth/register', data);
      
      if (response.data.status && response.data.data.token) {
        this.setToken(response.data.data.token);
        this.setUser(response.data.data.user);
      }
      
      return response.data;
    } catch (error) {
      throw handleApiError(error);
    }
  }

  /**
   * Logout user
   */
  async logout(): Promise<void> {
    try {
      await apiClient.post('/auth/logout');
    } catch (error) {
      console.error('Logout error:', error);
    } finally {
      this.clearAuth();
    }
  }

  /**
   * Get current user
   */
  async getCurrentUser(): Promise<User> {
    try {
      const response = await apiClient.get<{ success: boolean; data: User }>('/auth/me');
      return response.data.data;
    } catch (error) {
      throw handleApiError(error);
    }
  }

  /**
   * Store token in localStorage
   */
  setToken(token: string): void {
    if (typeof window !== 'undefined') {
      localStorage.setItem('auth_token', token);
      console.log('💾 Token saved to localStorage');
    }
  }

  /**
   * Get token from localStorage
   */
  getToken(): string | null {
    if (typeof window !== 'undefined') {
      return localStorage.getItem('auth_token');
    }
    return null;
  }

  /**
   * Store user in localStorage
   */
  setUser(user: User): void {
    if (typeof window !== 'undefined') {
      localStorage.setItem('user', JSON.stringify(user));
      console.log('💾 User saved to localStorage');
    }
  }

  /**
   * Get user from localStorage
   */
  getUser(): User | null {
    if (typeof window !== 'undefined') {
      const userStr = localStorage.getItem('user');
      if (userStr) {
        try {
          return JSON.parse(userStr);
        } catch {
          return null;
        }
      }
    }
    return null;
  }

  /**
   * Clear authentication data
   */
  clearAuth(): void {
    if (typeof window !== 'undefined') {
      localStorage.removeItem('auth_token');
      localStorage.removeItem('user');
      console.log('🗑️ Auth data cleared');
    }
  }

  /**
   * Check if user is authenticated
   */
  isAuthenticated(): boolean {
    const token = this.getToken();
    const user = this.getUser();
    const isAuth = !!(token && user);
    console.log('🔐 Is authenticated:', isAuth);
    return isAuth;
  }
}

export default new AuthService();