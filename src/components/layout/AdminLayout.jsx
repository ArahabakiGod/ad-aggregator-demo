import { useState } from 'react';
import { Outlet, useNavigate, useLocation } from 'react-router-dom';
import {
    Box,
    Drawer,
    List,
    ListItem,
    ListItemButton,
    ListItemIcon,
    ListItemText,
    Divider,
    AppBar,
    Toolbar,
    Typography,
    IconButton,
    Breadcrumbs,
    Link,
    Paper
} from '@mui/material';
import DashboardIcon from '@mui/icons-material/Dashboard';
import PeopleIcon from '@mui/icons-material/People';
import CampaignIcon from '@mui/icons-material/Campaign';
import PaymentsIcon from '@mui/icons-material/Payments';
import SettingsIcon from '@mui/icons-material/Settings';
import MenuIcon from '@mui/icons-material/Menu';
import HomeIcon from '@mui/icons-material/Home';
import NavigateNextIcon from '@mui/icons-material/NavigateNext';

const drawerWidth = 240;

const menuItems = [
    { text: 'Обзор', icon: <DashboardIcon />, path: '/admin' },
    { text: 'Пользователи', icon: <PeopleIcon />, path: '/admin/users' },
    { text: 'Рекламные предложения', icon: <CampaignIcon />, path: '/admin/offers' },
    { text: 'Финансы', icon: <PaymentsIcon />, path: '/admin/finances' },
    { text: 'Настройки системы', icon: <SettingsIcon />, path: '/admin/settings' }
];

const getPageTitle = (pathname) => {
    const item = menuItems.find(item => item.path === pathname);
    if (item) return item.text;

    if (pathname.includes('/admin/users')) return 'Пользователи';
    if (pathname.includes('/admin/offers')) return 'Рекламные предложения';
    if (pathname.includes('/admin/finances')) return 'Финансы';
    if (pathname.includes('/admin/settings')) return 'Настройки системы';

    return 'Панель администратора';
};

const AdminLayout = () => {
    const navigate = useNavigate();
    const location = useLocation();
    const [mobileOpen, setMobileOpen] = useState(false);

    const handleDrawerToggle = () => {
        setMobileOpen(!mobileOpen);
    };

    const drawer = (
        <div>
            <Toolbar>
                <Typography variant="h6" noWrap component="div">
                    Админ-панель
                </Typography>
            </Toolbar>
            <Divider />
            <List>
                {menuItems.map((item) => (
                    <ListItem key={item.text} disablePadding>
                        <ListItemButton
                            selected={location.pathname === item.path}
                            onClick={() => navigate(item.path)}
                        >
                            <ListItemIcon
                                sx={{
                                    color: location.pathname === item.path ? 'primary.main' : 'inherit'
                                }}
                            >
                                {item.icon}
                            </ListItemIcon>
                            <ListItemText
                                primary={item.text}
                                primaryTypographyProps={{
                                    color: location.pathname === item.path ? 'primary.main' : 'inherit',
                                    fontWeight: location.pathname === item.path ? 600 : 400
                                }}
                            />
                        </ListItemButton>
                    </ListItem>
                ))}
            </List>
        </div>
    );

    const pageTitle = getPageTitle(location.pathname);

    const getBreadcrumbs = () => {
        const paths = location.pathname.split('/').filter(path => path);
        const breadcrumbs = [];

        breadcrumbs.push({ path: '/', label: 'Главная', icon: <HomeIcon fontSize="small" /> });

        if (paths.includes('admin')) {
            breadcrumbs.push({ path: '/admin', label: 'Админ-панель', icon: <DashboardIcon fontSize="small" /> });

            if (paths.length > 1) {
                const currentPath = '/' + paths.join('/');
                breadcrumbs.push({ path: currentPath, label: pageTitle });
            }
        }

        return breadcrumbs;
    };

    return (
        <Box sx={{ display: 'flex' }}>
            <AppBar
                position="fixed"
                sx={{
                    width: { sm: `calc(100% - ${drawerWidth}px)` },
                    ml: { sm: `${drawerWidth}px` },
                    bgcolor: 'white',
                    color: 'text.primary',
                    boxShadow: 1
                }}
            >
                <Toolbar>
                    <IconButton
                        color="inherit"
                        aria-label="open drawer"
                        edge="start"
                        onClick={handleDrawerToggle}
                        sx={{ mr: 2, display: { sm: 'none' } }}
                    >
                        <MenuIcon />
                    </IconButton>
                    <Breadcrumbs
                        separator={<NavigateNextIcon fontSize="small" />}
                        aria-label="breadcrumb"
                    >
                        {getBreadcrumbs().map((crumb, index) => {
                            const isLast = index === getBreadcrumbs().length - 1;

                            return isLast ? (
                                <Typography
                                    key={crumb.path}
                                    color="text.primary"
                                    sx={{
                                        display: 'flex',
                                        alignItems: 'center',
                                        fontWeight: 600
                                    }}
                                >
                                    {crumb.icon && <Box component="span" sx={{ mr: 0.5, display: 'flex' }}>{crumb.icon}</Box>}
                                    {crumb.label}
                                </Typography>
                            ) : (
                                <Link
                                    key={crumb.path}
                                    color="inherit"
                                    sx={{
                                        display: 'flex',
                                        alignItems: 'center',
                                        cursor: 'pointer'
                                    }}
                                    onClick={() => navigate(crumb.path)}
                                >
                                    {crumb.icon && <Box component="span" sx={{ mr: 0.5, display: 'flex' }}>{crumb.icon}</Box>}
                                    {crumb.label}
                                </Link>
                            );
                        })}
                    </Breadcrumbs>
                </Toolbar>
            </AppBar>

            <Box
                component="nav"
                sx={{ width: { sm: drawerWidth }, flexShrink: { sm: 0 } }}
            >
                <Drawer
                    variant="temporary"
                    open={mobileOpen}
                    onClose={handleDrawerToggle}
                    ModalProps={{
                        keepMounted: true, // Улучшает производительность на мобильных устройствах
                    }}
                    sx={{
                        display: { xs: 'block', sm: 'none' },
                        '& .MuiDrawer-paper': { boxSizing: 'border-box', width: drawerWidth },
                    }}
                >
                    {drawer}
                </Drawer>

                <Drawer
                    variant="permanent"
                    sx={{
                        display: { xs: 'none', sm: 'block' },
                        '& .MuiDrawer-paper': { boxSizing: 'border-box', width: drawerWidth },
                    }}
                    open
                >
                    {drawer}
                </Drawer>
            </Box>

            <Box
                component="main"
                sx={{
                    flexGrow: 1,
                    p: 3,
                    width: { sm: `calc(100% - ${drawerWidth}px)` },
                    bgcolor: 'background.default',
                    minHeight: '100vh'
                }}
            >
                <Toolbar />
                <Paper sx={{ p: 3 }}>
                    <Outlet />
                </Paper>
            </Box>
        </Box>
    );
};

export default AdminLayout;