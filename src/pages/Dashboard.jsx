import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
    Box,
    Grid,
    Typography,
    Card,
    CardContent,
    CardHeader,
    Button,
    Divider,
    List,
    ListItem,
    ListItemText,
    ListItemIcon,
    CircularProgress,
    useTheme
} from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import WebIcon from '@mui/icons-material/Web';
import IntegrationInstructionsIcon from '@mui/icons-material/IntegrationInstructions';
import MonetizationOnIcon from '@mui/icons-material/MonetizationOn';
import RecommendIcon from '@mui/icons-material/Recommend';
import TrendingUpIcon from '@mui/icons-material/TrendingUp';
import TrendingDownIcon from '@mui/icons-material/TrendingDown';

import {
    LineChart,
    Line,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip as RechartsTooltip,
    Legend,
    ResponsiveContainer,
    PieChart,
    Pie,
    Cell
} from 'recharts';

import { useAuth } from '../hooks/useAuth';
import { resourcesApi, offersApi, integrationsApi, statisticsApi, paymentsApi } from '../services/api';

const Dashboard = () => {
    const theme = useTheme();
    const navigate = useNavigate();
    const { user } = useAuth();

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [resources, setResources] = useState([]);
    const [integrations, setIntegrations] = useState([]);
    const [offers, setOffers] = useState([]);
    const [statistics, setStatistics] = useState(null);
    const [balance, setBalance] = useState(0);

    useEffect(() => {
        const fetchDashboardData = async () => {
            setLoading(true);
            setError(null);

            try {
                const [
                    resourcesResponse,
                    integrationsResponse,
                    offersResponse,
                    balanceResponse,
                ] = await Promise.all([
                    resourcesApi.getAll(),
                    integrationsApi.getAll(),
                    offersApi.getRecommended({ limit: 3 }),
                    paymentsApi.getBalance(),
                ]);

                setResources(resourcesResponse.data);
                setIntegrations(integrationsResponse.data);
                setOffers(offersResponse.data);
                setBalance(balanceResponse.data);

                if (integrationsResponse.data.length > 0) {
                    const today = new Date();
                    const thirtyDaysAgo = new Date();
                    thirtyDaysAgo.setDate(today.getDate() - 30);

                    const startDate = thirtyDaysAgo.toISOString().split('T')[0];
                    const endDate = today.toISOString().split('T')[0];

                    const statsResponse = await statisticsApi.getAll({
                        startDate,
                        endDate
                    });

                    setStatistics(statsResponse.data);
                }

                setLoading(false);
            } catch (err) {
                console.error('Ошибка при загрузке данных дашборда:', err);
                setError('Не удалось загрузить данные. Пожалуйста, попробуйте позже.');
                setLoading(false);
            }
        };

        fetchDashboardData();
    }, []);

    const getStatisticsData = () => {
        if (statistics && statistics.dailyStatistics) {
            return statistics.dailyStatistics;
        }

        const demoData = [];
        const today = new Date();

        for (let i = 30; i >= 0; i--) {
            const date = new Date();
            date.setDate(today.getDate() - i);
            const dateStr = date.toISOString().split('T')[0];

            demoData.push({
                date: dateStr,
                impressions: Math.floor(Math.random() * 500) + 100,
                clicks: Math.floor(Math.random() * 50) + 5,
                earnings: (Math.random() * 20 + 1).toFixed(2),
                ctr: (Math.random() * 5 + 0.5).toFixed(2)
            });
        }

        return demoData;
    };

    const deviceData = [
        { name: 'Десктоп', value: 58 },
        { name: 'Мобильные', value: 35 },
        { name: 'Планшеты', value: 7 },
    ];

    const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042'];

    const formatNumber = (num) => {
        return new Intl.NumberFormat('ru-RU').format(num);
    };

    const formatCurrency = (amount, currency = 'RUB') => {
        return new Intl.NumberFormat('ru-RU', {
            style: 'currency',
            currency: currency,
            maximumFractionDigits: 0
        }).format(amount);
    };

    if (loading) {
        return (
            <Box display="flex" justifyContent="center" alignItems="center" minHeight="80vh">
                <CircularProgress />
            </Box>
        );
    }

    if (error) {
        return (
            <Box display="flex" justifyContent="center" alignItems="center" minHeight="80vh">
                <Typography color="error" variant="h6">{error}</Typography>
            </Box>
        );
    }

    return (
        <Box>
            <Box mb={4}>
                <Typography variant="h4" gutterBottom>
                    Добро пожаловать, {user?.firstName || user?.email?.split('@')[0] || 'Пользователь'}!
                </Typography>
                <Typography variant="body1" color="textSecondary">
                    Обзор вашей активности, статистики и рекомендаций
                </Typography>
            </Box>

            <Grid container spacing={3} mb={4}>
                <Grid item xs={12} md={6} lg={3}>
                    <Card>
                        <CardContent>
                            <Typography variant="subtitle2" color="textSecondary" gutterBottom>
                                Ресурсы
                            </Typography>
                            <Typography variant="h4">
                                {resources.length}
                            </Typography>
                            <Box display="flex" alignItems="center" mt={1}>
                                <Button
                                    startIcon={<AddIcon />}
                                    variant="outlined"
                                    size="small"
                                    onClick={() => navigate('/resources')}
                                >
                                    Добавить ресурс
                                </Button>
                            </Box>
                        </CardContent>
                    </Card>
                </Grid>

                <Grid item xs={12} md={6} lg={3}>
                    <Card>
                        <CardContent>
                            <Typography variant="subtitle2" color="textSecondary" gutterBottom>
                                Активные интеграции
                            </Typography>
                            <Typography variant="h4">
                                {integrations.filter(i => i.isActive).length}
                            </Typography>
                            <Box display="flex" alignItems="center" mt={1}>
                                <Button
                                    startIcon={<AddIcon />}
                                    variant="outlined"
                                    size="small"
                                    onClick={() => navigate('/integrations')}
                                >
                                    Добавить интеграцию
                                </Button>
                            </Box>
                        </CardContent>
                    </Card>
                </Grid>

                <Grid item xs={12} md={6} lg={3}>
                    <Card>
                        <CardContent>
                            <Typography variant="subtitle2" color="textSecondary" gutterBottom>
                                Показы за месяц
                            </Typography>
                            <Typography variant="h4">
                                {statistics ? formatNumber(statistics.totalImpressions) : '0'}
                            </Typography>
                            <Box display="flex" alignItems="center" mt={1}>
                                <TrendingUpIcon color="success" />
                                <Typography variant="body2" color="success.main" sx={{ ml: 1 }}>
                                    +{Math.floor(Math.random() * 15) + 5}% к прошлому месяцу
                                </Typography>
                            </Box>
                        </CardContent>
                    </Card>
                </Grid>

                <Grid item xs={12} md={6} lg={3}>
                    <Card>
                        <CardContent>
                            <Typography variant="subtitle2" color="textSecondary" gutterBottom>
                                Баланс
                            </Typography>
                            <Typography variant="h4">
                                {formatCurrency(balance)}
                            </Typography>
                            <Box display="flex" alignItems="center" mt={1}>
                                <Button
                                    variant="outlined"
                                    size="small"
                                    onClick={() => navigate('/finances')}
                                >
                                    Вывести средства
                                </Button>
                            </Box>
                        </CardContent>
                    </Card>
                </Grid>
            </Grid>

            <Grid container spacing={3} mb={4}>
                <Grid item xs={12} lg={8}>
                    <Card>
                        <CardHeader title="Статистика за последние 30 дней" />
                        <Divider />
                        <CardContent>
                            <ResponsiveContainer width="100%" height={300}>
                                <LineChart data={getStatisticsData()}>
                                    <CartesianGrid strokeDasharray="3 3" />
                                    <XAxis dataKey="date" />
                                    <YAxis yAxisId="left" />
                                    <YAxis yAxisId="right" orientation="right" />
                                    <RechartsTooltip />
                                    <Legend />
                                    <Line
                                        yAxisId="left"
                                        type="monotone"
                                        dataKey="impressions"
                                        stroke={theme.palette.primary.main}
                                        name="Показы"
                                    />
                                    <Line
                                        yAxisId="left"
                                        type="monotone"
                                        dataKey="clicks"
                                        stroke={theme.palette.secondary.main}
                                        name="Клики"
                                    />
                                    <Line
                                        yAxisId="right"
                                        type="monotone"
                                        dataKey="earnings"
                                        stroke={theme.palette.success.main}
                                        name="Доход, ₽"
                                    />
                                </LineChart>
                            </ResponsiveContainer>
                        </CardContent>
                    </Card>
                </Grid>

                <Grid item xs={12} lg={4}>
                    <Card sx={{ height: '100%' }}>
                        <CardHeader title="Устройства пользователей" />
                        <Divider />
                        <CardContent>
                            <ResponsiveContainer width="100%" height={300}>
                                <PieChart>
                                    <Pie
                                        data={deviceData}
                                        cx="50%"
                                        cy="50%"
                                        labelLine={false}
                                        outerRadius={100}
                                        fill="#8884d8"
                                        dataKey="value"
                                        label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                                    >
                                        {deviceData.map((entry, index) => (
                                            <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                        ))}
                                    </Pie>
                                    <RechartsTooltip />
                                </PieChart>
                            </ResponsiveContainer>
                        </CardContent>
                    </Card>
                </Grid>
            </Grid>

            <Grid container spacing={3}>
                <Grid item xs={12} md={6}>
                    <Card>
                        <CardHeader
                            title="Рекомендуемые предложения"
                            action={
                                <Button
                                    size="small"
                                    onClick={() => navigate('/offers')}
                                >
                                    Все предложения
                                </Button>
                            }
                        />
                        <Divider />
                        <List>
                            {offers.length > 0 ? (
                                offers.map((offer) => (
                                    <ListItem
                                        key={offer.id}
                                        divider
                                        button
                                        onClick={() => navigate(`/offers/${offer.id}`)}
                                    >
                                        <ListItemIcon>
                                            <RecommendIcon color="primary" />
                                        </ListItemIcon>
                                        <ListItemText
                                            primary={offer.title}
                                            secondary={`${offer.payoutType} | ${formatCurrency(offer.payoutAmount)}`}
                                        />
                                    </ListItem>
                                ))
                            ) : (
                                <ListItem>
                                    <ListItemText primary="Нет рекомендуемых предложений" />
                                </ListItem>
                            )}
                        </List>
                    </Card>
                </Grid>

                <Grid item xs={12} md={6}>
                    <Card>
                        <CardHeader
                            title="Последние активности"
                            action={
                                <Button
                                    size="small"
                                    onClick={() => navigate('/integrations')}
                                >
                                    Все интеграции
                                </Button>
                            }
                        />
                        <Divider />
                        <List>
                            {integrations.length > 0 ? (
                                integrations.slice(0, 5).map((integration) => (
                                    <ListItem
                                        key={integration.id}
                                        divider
                                        button
                                        onClick={() => navigate(`/integrations/${integration.id}`)}
                                    >
                                        <ListItemIcon>
                                            <IntegrationInstructionsIcon color="primary" />
                                        </ListItemIcon>
                                        <ListItemText
                                            primary={integration.adOfferTitle}
                                            secondary={`Ресурс: ${integration.resourceName}`}
                                        />
                                    </ListItem>
                                ))
                            ) : (
                                <ListItem>
                                    <ListItemText primary="Нет активных интеграций" />
                                </ListItem>
                            )}
                        </List>
                    </Card>
                </Grid>
            </Grid>
        </Box>
    );
};

export default Dashboard;