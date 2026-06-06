import { describe, it, expect, beforeEach } from 'vitest';
import { useAuthStore } from '../stores/auth-store';

describe('Auth Store', () => {
  beforeEach(() => {
    useAuthStore.getState().logout();
  });

  it('should have initial empty state', () => {
    const state = useAuthStore.getState();
    expect(state.user).toBeNull();
    expect(state.accessToken).toBeNull();
    expect(state.isAuthenticated).toBe(false);
  });

  it('should set credentials', () => {
    const user = { id: '1', name: 'Test User', email: 'test@example.com', role: 'STUDENT' };
    const token = 'fake-jwt-token';
    
    useAuthStore.setState({ user: user as any, accessToken: token, isAuthenticated: true });
    
    const state = useAuthStore.getState();
    expect(state.user).toEqual(user);
    expect(state.accessToken).toBe(token);
    expect(state.isAuthenticated).toBe(true);
  });

  it('should clear credentials on logout', () => {
    useAuthStore.setState({ user: { id: '1' } as any, accessToken: 'token', isAuthenticated: true });
    useAuthStore.getState().logout();
    
    const state = useAuthStore.getState();
    expect(state.user).toBeNull();
    expect(state.accessToken).toBeNull();
    expect(state.isAuthenticated).toBe(false);
  });
});
