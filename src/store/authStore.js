import { create } from 'zustand';
import authService from '../services/authService';

export const useAuthStore = create((set) => ({
    isAuthenticated: authService.isAuthenticated(),
    user: authService.getUserInfo(),
    loading: false,
    error: null,

    setAuthenticated: (isAuthenticated) => set({ isAuthenticated }),
    setUser: (user) => set({ user }),
    setLoading: (loading) => set({ loading }),
    setError: (error) => set({ error }),

    clearError: () => set({ error: null }),
}));

export default useAuthStore;