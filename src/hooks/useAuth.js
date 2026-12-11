import { useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuthStore } from '../store/authStore';
import authService from '../services/authService';

/**
 * Хук для работы с аутентификацией в компонентах
 */
export const useAuth = () => {
    const navigate = useNavigate();
    const {
        isAuthenticated,
        user,
        setUser,
        setAuthenticated,
        setLoading,
        loading,
        error,
        setError
    } = useAuthStore();

    const login = useCallback(async (email, password) => {
        setLoading(true);
        setError(null);

        try {
            const response = await authService.login(email, password);

            if (response && response.accessToken) {
                const userInfo = authService.getUserInfo();
                setUser(userInfo);
                setAuthenticated(true);
                setLoading(false);
                return true;
            }

            setLoading(false);
            return false;
        } catch (error) {
            setLoading(false);
            const errorMessage = error.response?.data?.message || 'Ошибка при авторизации';
            setError(errorMessage);
            return false;
        }
    }, [setLoading, setError, setUser, setAuthenticated]);

    const register = useCallback(async (userData) => {
        setLoading(true);
        setError(null);

        try {
            const response = await authService.register(userData);

            if (response && response.accessToken) {
                const userInfo = authService.getUserInfo();
                setUser(userInfo);
                setAuthenticated(true);
                setLoading(false);
                return true;
            }

            setLoading(false);
            return false;
        } catch (error) {
            setLoading(false);
            const errorMessage = error.response?.data?.message || 'Ошибка при регистрации';
            setError(errorMessage);
            return false;
        }
    }, [setLoading, setError, setUser, setAuthenticated]);

    const logout = useCallback(() => {
        authService.logout();
        setUser(null);
        setAuthenticated(false);
        navigate('/login');
    }, [navigate, setUser, setAuthenticated]);

    const checkAuth = useCallback(() => {
        setLoading(true);

        const isLoggedIn = authService.isAuthenticated();

        if (isLoggedIn) {
            const userInfo = authService.getUserInfo();
            setUser(userInfo);
            setAuthenticated(true);
        } else {
            setUser(null);
            setAuthenticated(false);
        }

        setLoading(false);
        return isLoggedIn;
    }, [setLoading, setUser, setAuthenticated]);

    const hasRole = useCallback((role) => {
        return authService.hasRole(role);
    }, []);

    const isAdmin = useCallback(() => {
        return authService.isAdmin();
    }, []);

    const isPartner = useCallback(() => {
        return authService.isPartner();
    }, []);

    return {
        isAuthenticated,
        user,
        loading,
        error,
        login,
        register,
        logout,
        checkAuth,
        hasRole,
        isAdmin,
        isPartner
    };
};

export default useAuth;