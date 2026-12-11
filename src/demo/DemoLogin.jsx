import { Box, Button, Divider, Typography } from '@mui/material';
import { useNavigate } from 'react-router-dom';
import { DEMO } from './flag';
import { DEMO_USERS } from './data';
import { fakeToken } from './mockAdapter';
import authService from '../services/authService';
import { useAuthStore } from '../store/authStore';

// Passwordless sign-in buttons for the static demo (one per role).
const DemoLogin = () => {
    const navigate = useNavigate();
    const { setUser, setAuthenticated } = useAuthStore();
    if (!DEMO) return null;

    const signIn = (role) => {
        const u = DEMO_USERS[role];
        authService.setTokens({ accessToken: fakeToken(u), refreshToken: 'demo-refresh', email: u.email });
        setUser(authService.getUserInfo());
        setAuthenticated(true);
        navigate(role === 'ADMIN' ? '/admin' : '/dashboard', { replace: true });
    };

    return (
        <Box sx={{ width: '100%', mt: 2 }}>
            <Divider sx={{ mb: 2 }}>
                <Typography variant="caption" color="text.secondary">Demo — no password needed</Typography>
            </Divider>
            {['USER', 'ADMIN', 'PARTNER'].map((role) => (
                <Button key={role} fullWidth variant="outlined" sx={{ mb: 1 }} onClick={() => signIn(role)}>
                    Sign in as {role}
                </Button>
            ))}
        </Box>
    );
};
export default DemoLogin;
