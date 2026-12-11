import { useEffect, useState } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import { CircularProgress, Box } from '@mui/material';

const ProtectedRoute = ({
    children,
    requiredRole = null,
    adminOnly = false,
    partnerOnly = false
}) => {
    const { isAuthenticated, hasRole, isAdmin, isPartner, checkAuth } = useAuth();
    const location = useLocation();
    const [isChecking, setIsChecking] = useState(true);
    const [hasAccess, setHasAccess] = useState(false);

    useEffect(() => {
        const checkAccess = () => {
            setIsChecking(true);
            const isLoggedIn = checkAuth();

            let hasNeededAccess = isLoggedIn;

            if (hasNeededAccess && requiredRole) {
                hasNeededAccess = hasRole(requiredRole);
            }

            if (hasNeededAccess && adminOnly) {
                hasNeededAccess = isAdmin();
            }

            if (hasNeededAccess && partnerOnly) {
                hasNeededAccess = isPartner();
            }

            setHasAccess(hasNeededAccess);
            setIsChecking(false);
        };

        checkAccess();
    }, [location.pathname, checkAuth, hasRole, isAdmin, isPartner, requiredRole, adminOnly, partnerOnly]);

    if (isChecking) {
        return (
            <Box
                display="flex"
                justifyContent="center"
                alignItems="center"
                minHeight="100vh"
            >
                <CircularProgress />
            </Box>
        );
    }

    if (!hasAccess) {
        return <Navigate to="/login" state={{ from: location }} replace />;
    }

    return children;
};

export default ProtectedRoute;