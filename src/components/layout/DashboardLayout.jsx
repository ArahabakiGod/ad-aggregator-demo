import { useState } from 'react';
import { Outlet } from 'react-router-dom';
import {
    Box,
    CssBaseline,
    Toolbar,
    Typography,
    Divider,
    List,
    IconButton,
    Container,
    useMediaQuery
} from '@mui/material';
import { styled, useTheme } from '@mui/material/styles';
import MuiDrawer from '@mui/material/Drawer';
import MuiAppBar from '@mui/material/AppBar';
import MenuIcon from '@mui/icons-material/Menu';
import ChevronLeftIcon from '@mui/icons-material/ChevronLeft';
import ChevronRightIcon from '@mui/icons-material/ChevronRight';
import DashboardIcon from '@mui/icons-material/Dashboard';
import WebIcon from '@mui/icons-material/Web';
import CampaignIcon from '@mui/icons-material/Campaign';
import IntegrationInstructionsIcon from '@mui/icons-material/IntegrationInstructions';
import QueryStatsIcon from '@mui/icons-material/QueryStats';
import AccountBalanceWalletIcon from '@mui/icons-material/AccountBalanceWallet';
import AccountCircleIcon from '@mui/icons-material/AccountCircle';
import AdminPanelSettingsIcon from '@mui/icons-material/AdminPanelSettings';

import Sidebar from './Sidebar';
import Header from './Header';
import { useAuth } from '../../hooks/useAuth';

const drawerWidth = 240;

const openedMixin = (theme) => ({
    width: drawerWidth,
    transition: theme.transitions.create('width', {
        easing: theme.transitions.easing.sharp,
        duration: theme.transitions.duration.enteringScreen,
    }),
    overflowX: 'hidden',
});

const closedMixin = (theme) => ({
    transition: theme.transitions.create('width', {
        easing: theme.transitions.easing.sharp,
        duration: theme.transitions.duration.leavingScreen,
    }),
    overflowX: 'hidden',
    width: `calc(${theme.spacing(7)} + 1px)`,
    [theme.breakpoints.up('sm')]: {
        width: `calc(${theme.spacing(8)} + 1px)`,
    },
});

const DrawerHeader = styled('div')(({ theme }) => ({
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'flex-end',
    padding: theme.spacing(0, 1),
    // для правильного позиционирования контента под AppBar
    ...theme.mixins.toolbar,
}));

const AppBar = styled(MuiAppBar, {
    shouldForwardProp: (prop) => prop !== 'open',
})(({ theme, open }) => ({
    zIndex: theme.zIndex.drawer + 1,
    transition: theme.transitions.create(['width', 'margin'], {
        easing: theme.transitions.easing.sharp,
        duration: theme.transitions.duration.leavingScreen,
    }),
    ...(open && {
        marginLeft: drawerWidth,
        width: `calc(100% - ${drawerWidth}px)`,
        transition: theme.transitions.create(['width', 'margin'], {
            easing: theme.transitions.easing.sharp,
            duration: theme.transitions.duration.enteringScreen,
        }),
    }),
}));

const Drawer = styled(MuiDrawer, { shouldForwardProp: (prop) => prop !== 'open' })(
    ({ theme, open }) => ({
        width: drawerWidth,
        flexShrink: 0,
        whiteSpace: 'nowrap',
        boxSizing: 'border-box',
        ...(open && {
            ...openedMixin(theme),
            '& .MuiDrawer-paper': openedMixin(theme),
        }),
        ...(!open && {
            ...closedMixin(theme),
            '& .MuiDrawer-paper': closedMixin(theme),
        }),
    }),
);

const DashboardLayout = () => {
    const theme = useTheme();
    const { isAdmin: checkAdmin, isPartner: checkPartner } = useAuth();
    // isAdmin/isPartner are functions: they must be called, otherwise they are always truthy
    const isAdmin = checkAdmin();
    const isPartner = checkPartner();
    const [open, setOpen] = useState(true);
    const isMobile = useMediaQuery(theme.breakpoints.down('md'));

    useState(() => {
        if (isMobile) {
            setOpen(false);
        }
    }, [isMobile]);

    const handleDrawerOpen = () => {
        setOpen(true);
    };

    const handleDrawerClose = () => {
        setOpen(false);
    };

    const menuItems = [
        {
            title: 'Дашборд',
            icon: <DashboardIcon />,
            path: '/dashboard',
            divider: false,
        },
        {
            title: 'Мои ресурсы',
            icon: <WebIcon />,
            path: '/resources',
            divider: false,
        },
        {
            title: 'Рекламные предложения',
            icon: <CampaignIcon />,
            path: '/offers',
            divider: false,
        },
        {
            title: 'Мои интеграции',
            icon: <IntegrationInstructionsIcon />,
            path: '/integrations',
            divider: false,
        },
        {
            title: 'Статистика',
            icon: <QueryStatsIcon />,
            path: '/statistics',
            divider: false,
        },
        {
            title: 'Финансы',
            icon: <AccountBalanceWalletIcon />,
            path: '/finances',
            divider: isAdmin || isPartner,
        },
    ];

    // Админ
    if (isAdmin) {
        menuItems.push({
            title: 'Админ панель',
            icon: <AdminPanelSettingsIcon />,
            path: '/admin',
            divider: false,
        });
    }

    // Партнер
    if (isPartner) {
        menuItems.push({
            title: 'Партнерский кабинет',
            icon: <AdminPanelSettingsIcon />,
            path: '/partner',
            divider: false,
        });
    }

    // Профиль
    menuItems.push({
        title: 'Профиль',
        icon: <AccountCircleIcon />,
        path: '/profile',
        divider: false,
    });

    return (
        <Box sx={{ display: 'flex' }}>
            <CssBaseline />
            <Header
                AppBar={AppBar}
                open={open}
                handleDrawerOpen={handleDrawerOpen}
            />
            <Drawer variant="permanent" open={open}>
                <DrawerHeader>
                    <IconButton onClick={handleDrawerClose}>
                        {theme.direction === 'rtl' ? <ChevronRightIcon /> : <ChevronLeftIcon />}
                    </IconButton>
                </DrawerHeader>
                <Divider />
                <Sidebar menuItems={menuItems} open={open} />
            </Drawer>
            <Box component="main" sx={{ flexGrow: 1, p: 3 }}>
                <DrawerHeader />
                <Container maxWidth="xl">
                    <Outlet />
                </Container>
            </Box>
        </Box>
    );
};

export default DashboardLayout;