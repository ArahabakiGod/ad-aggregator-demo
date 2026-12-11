import axios from '../lib/axios';
import { jwtDecode } from 'jwt-decode';

class AuthService {
    async login(email, password) {
        try {
            const response = await axios.post('/auth/login', {
                email,
                password
            });

            if (response.data && response.data.accessToken) {
                this.setTokens(response.data);
                return response.data;
            }

            return null;
        } catch (error) {
            console.error('Ошибка при авторизации:', error);
            throw error;
        }
    }

    async register(userData) {
        try {
            const response = await axios.post('/auth/register', userData);

            if (response.data && response.data.accessToken) {
                this.setTokens(response.data);
                return response.data;
            }

            return null;
        } catch (error) {
            console.error('Ошибка при регистрации:', error);
            throw error;
        }
    }

    async refreshToken() {
        try {
            const refreshToken = this.getRefreshToken();
            if (!refreshToken) {
                throw new Error('Отсутствует refresh token');
            }

            const response = await axios.post('/auth/refresh-token', {
                refreshToken: refreshToken
            });

            if (response.data && response.data.accessToken) {
                this.setTokens(response.data);
                return response.data;
            }

            return null;
        } catch (error) {
            console.error('Ошибка при обновлении токена:', error);
            this.logout();
            throw error;
        }
    }

    logout() {
        localStorage.removeItem('accessToken');
        localStorage.removeItem('refreshToken');
        localStorage.removeItem('userEmail');
    }

    isAuthenticated() {
        const token = this.getAccessToken();
        if (!token) return false;

        try {
            const decodedToken = jwtDecode(token);
            const currentTime = Date.now() / 1000;

            if (decodedToken.exp < currentTime) {
                return false;
            }

            return true;
        } catch (error) {
            console.error('Ошибка при проверке токена:', error);
            return false;
        }
    }

    getUserInfo() {
        try {
            const token = this.getAccessToken();
            if (!token) return null;

            const decodedToken = jwtDecode(token);
            return {
                userId: decodedToken.userId,
                email: decodedToken.sub,
                roles: decodedToken.authorities ? decodedToken.authorities.split(',') : [],
                exp: decodedToken.exp
            };
        } catch (error) {
            console.error('Ошибка при получении информации о пользователе:', error);
            return null;
        }
    }

    getAccessToken() {
        return localStorage.getItem('accessToken');
    }

    getRefreshToken() {
        return localStorage.getItem('refreshToken');
    }

    setTokens(data) {
        localStorage.setItem('accessToken', data.accessToken);
        localStorage.setItem('refreshToken', data.refreshToken);
        localStorage.setItem('userEmail', data.email);
    }

    hasRole(requiredRole) {
        const userInfo = this.getUserInfo();
        if (!userInfo) return false;

        return userInfo.roles.includes(requiredRole) ||
            userInfo.roles.includes(`ROLE_${requiredRole}`);
    }

    isAdmin() {
        return this.hasRole('ADMIN');
    }

    isPartner() {
        return this.hasRole('PARTNER');
    }
}

const authService = new AuthService();
export default authService;