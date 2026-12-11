import { useState, useEffect } from 'react';
import {
    Box,
    Typography,
    Grid,
    Card,
    CardContent,
    CardHeader,
    Divider,
    Paper,
    CircularProgress,
    Alert,
    List,
    ListItem,
    ListItemText,
    ListItemIcon,
    Button,
    IconButton,
    Tooltip,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow
} from '@mui/material';
import {
    LineChart,
    Line,
    BarChart,
    Bar,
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
import SupervisorAccountIcon from '@mui/icons-material/SupervisorAccount';
import CampaignIcon from '@mui/icons-material/Campaign';
import MonetizationOnIcon from '@mui/icons-material/MonetizationOn';
import PersonAddIcon from '@mui/icons-material/PersonAdd';
import TrendingUpIcon from '@mui/icons-material/TrendingUp';
import TrendingDownIcon from '@mui/icons-material/TrendingDown';
import BarChartIcon from '@mui/icons-material/BarChart';
import RefreshIcon from '@mui/icons-material/Refresh';
import VisibilityIcon from '@mui/icons-material/Visibility';

const mockStatistics = {
    users: {
        total: 1254,
        active: 892,
        new: 47,
        growth: 12.5
    },
    offers: {
        total: 387,
        active: 263,
        views: 24680,
        clicks: 3421
    },
    financials: {
        totalRevenue: 487500,
        monthlyRevenue: 42300,
        pendingPayouts: 37800,
        platformFee: 16920
    },
    recentUsers: [
        { id: 'u1', name: 'Александр Петров', email: 'a.petrov@example.com', date: '2025-05-04T10:23:45' },
        { id: 'u2', name: 'Елена Смирнова', email: 'e.smirnova@example.com', date: '2025-05-04T09:15:30' },
        { id: 'u3', name: 'Дмитрий Иванов', email: 'd.ivanov@example.com', date: '2025-05-04T08:42:12' },
        { id: 'u4', name: 'Ольга Соколова', email: 'o.sokolova@example.com', date: '2025-05-03T22:18:05' },
        { id: 'u5', name: 'Сергей Козлов', email: 's.kozlov@example.com', date: '2025-05-03T19:56:32' }
    ],
    recentPayments: [
        { id: 'p1', user: 'Александр Петров', amount: 3450, status: 'COMPLETED', date: '2025-05-04T11:30:00' },
        { id: 'p2', user: 'Елена Смирнова', amount: 2780, status: 'PENDING', date: '2025-05-04T10:15:00' },
        { id: 'p3', user: 'Дмитрий Иванов', amount: 5200, status: 'COMPLETED', date: '2025-05-03T18:45:00' },
        { id: 'p4', user: 'Ольга Соколова', amount: 1950, status: 'PROCESSING', date: '2025-05-03T16:20:00' },
        { id: 'p5', user: 'Сергей Козлов', amount: 4100, status: 'COMPLETED', date: '2025-05-03T14:10:00' }
    ],
    chartData: {
        registrations: [
            { date: '01.05', users: 12 },
            { date: '02.05', users: 15 },
            { date: '03.05', users: 18 },
            { date: '04.05', users: 14 },
            { date: '05.05', users: 21 }
        ],
        revenue: [
            { date: '01.05', amount: 3700 },
            { date: '02.05', amount: 4200 },
            { date: '03.05', amount: 3900 },
            { date: '04.05', amount: 4500 },
            { date: '05.05', amount: 4750 }
        ],
        userTypes: [
            { name: 'Издатели', value: 65 },
            { name: 'Партнёры', value: 25 },
            { name: 'Администраторы', value: 10 }
        ]
    }
};

const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042'];

const AdminDashboard = () => {
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [statistics, setStatistics] = useState(null);

    useEffect(() => {
        // Имитация загрузки данных с сервера
        const fetchData = async () => {
            setLoading(true);
            try {
                // В реальном приложении здесь будет API запрос
                await new Promise(resolve => setTimeout(resolve, 1000));
                setStatistics(mockStatistics);
                setError(null);
            } catch (err) {
                console.error('Ошибка при загрузке данных:', err);
                setError('Не удалось загрузить данные для панели администратора. Пожалуйста, попробуйте позже.');
            } finally {
                setLoading(false);
            }
        };

        fetchData();
    }, []);

    const formatCurrency = (amount) => {
        return new Intl.NumberFormat('ru-RU', {
            style: 'currency',
            currency: 'RUB',
            maximumFractionDigits: 0
        }).format(amount);
    };

    const formatDate = (dateString) => {
        const date = new Date(dateString);
        return new Intl.DateTimeFormat('ru-RU', {
            day: '2-digit',
            month: '2-digit',
            hour: '2-digit',
            minute: '2-digit'
        }).format(date);
    };

    const getStatusColor = (status) => {
        switch (status) {
            case 'COMPLETED':
                return 'success.main';
            case 'PENDING':
                return 'warning.main';
            case 'PROCESSING':
                return 'info.main';
            case 'FAILED':
                return 'error.main';
            default:
                return 'text.primary';
        }
    };

    const handleRefresh = () => {
        // Имитация обновления данных
        setLoading(true);
        setTimeout(() => {
            setStatistics(mockStatistics);
            setLoading(false);
        }, 1000);
    };

    if (loading && !statistics) {
        return (
            <Box display="flex" justifyContent="center" alignItems="center" minHeight="400px">
                <CircularProgress />
            </Box>
        );
    }

    if (error && !statistics) {
        return (
            <Alert severity="error" sx={{ mb: 3 }}>
                {error}
            </Alert>
        );
    }

    return (
        <Box>
            <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
                <Typography variant="h4">
                    Панель администратора
                </Typography>
                <Tooltip title="Обновить данные">
                    <IconButton onClick={handleRefresh} disabled={loading}>
                        {loading ? <CircularProgress size={24} /> : <RefreshIcon />}
                    </IconButton>
                </Tooltip>
            </Box>

            <Grid container spacing={3} mb={4}>
                <Grid item xs={12} sm={6} lg={3}>
                    <Card>
                        <CardContent>
                            <Box display="flex" justifyContent="space-between" alignItems="flex-start">
                                <Box>
                                    <Typography variant="subtitle2" color="textSecondary" gutterBottom>
                                        Всего пользователей
                                    </Typography>
                                    <Typography variant="h4">
                                        {statistics.users.total}
                                    </Typography>
                                </Box>
                                <SupervisorAccountIcon color="primary" sx={{ fontSize: 40 }} />
                            </Box>
                            <Box display="flex" alignItems="center" mt={1}>
                                <TrendingUpIcon color="success" />
                                <Typography variant="body2" color="success.main" sx={{ ml: 1 }}>
                                    +{statistics.users.growth}% к прошлому месяцу
                                </Typography>
                            </Box>
                        </CardContent>
                    </Card>
                </Grid>

                <Grid item xs={12} sm={6} lg={3}>
                    <Card>
                        <CardContent>
                            <Box display="flex" justifyContent="space-between" alignItems="flex-start">
                                <Box>
                                    <Typography variant="subtitle2" color="textSecondary" gutterBottom>
                                        Активные предложения
                                    </Typography>
                                    <Typography variant="h4">
                                        {statistics.offers.active}
                                    </Typography>
                                </Box>
                                <CampaignIcon color="secondary" sx={{ fontSize: 40 }} />
                            </Box>
                            <Box display="flex" alignItems="center" mt={1}>
                                <Typography variant="body2" color="text.secondary" sx={{ ml: 1 }}>
                                    Всего предложений: {statistics.offers.total}
                                </Typography>
                            </Box>
                        </CardContent>
                    </Card>
                </Grid>

                <Grid item xs={12} sm={6} lg={3}>
                    <Card>
                        <CardContent>
                            <Box display="flex" justifyContent="space-between" alignItems="flex-start">
                                <Box>
                                    <Typography variant="subtitle2" color="textSecondary" gutterBottom>
                                        Доход платформы (месяц)
                                    </Typography>
                                    <Typography variant="h4">
                                        {formatCurrency(statistics.financials.platformFee)}
                                    </Typography>
                                </Box>
                                <MonetizationOnIcon color="success" sx={{ fontSize: 40 }} />
                            </Box>
                            <Box display="flex" alignItems="center" mt={1}>
                                <BarChartIcon sx={{ color: 'text.secondary' }} />
                                <Typography variant="body2" color="text.secondary" sx={{ ml: 1 }}>
                                    Общий оборот: {formatCurrency(statistics.financials.monthlyRevenue)}
                                </Typography>
                            </Box>
                        </CardContent>
                    </Card>
                </Grid>

                <Grid item xs={12} sm={6} lg={3}>
                    <Card>
                        <CardContent>
                            <Box display="flex" justifyContent="space-between" alignItems="flex-start">
                                <Box>
                                    <Typography variant="subtitle2" color="textSecondary" gutterBottom>
                                        Новые пользователи (сегодня)
                                    </Typography>
                                    <Typography variant="h4">
                                        {statistics.users.new}
                                    </Typography>
                                </Box>
                                <PersonAddIcon color="info" sx={{ fontSize: 40 }} />
                            </Box>
                            <Box display="flex" alignItems="center" mt={1}>
                                <Button size="small" variant="outlined" startIcon={<VisibilityIcon />}>
                                    Просмотр
                                </Button>
                            </Box>
                        </CardContent>
                    </Card>
                </Grid>
            </Grid>

            <Grid container spacing={3} mb={4}>
                <Grid item xs={12} md={8}>
                    <Card>
                        <CardHeader
                            title="Динамика регистраций и дохода"
                            titleTypographyProps={{ variant: 'h6' }}
                        />
                        <Divider />
                        <CardContent>
                            <Box height={350}>
                                <ResponsiveContainer width="100%" height="100%">
                                    <LineChart
                                        data={statistics.chartData.registrations.map((item, index) => ({
                                            ...item,
                                            revenue: statistics.chartData.revenue[index]?.amount
                                        }))}
                                        margin={{ top: 5, right: 30, left: 20, bottom: 5 }}
                                    >
                                        <CartesianGrid strokeDasharray="3 3" />
                                        <XAxis dataKey="date" />
                                        <YAxis yAxisId="left" />
                                        <YAxis yAxisId="right" orientation="right" />
                                        <RechartsTooltip />
                                        <Legend />
                                        <Line
                                            yAxisId="left"
                                            type="monotone"
                                            dataKey="users"
                                            stroke="#8884d8"
                                            activeDot={{ r: 8 }}
                                            name="Новые пользователи"
                                        />
                                        <Line
                                            yAxisId="right"
                                            type="monotone"
                                            dataKey="revenue"
                                            stroke="#82ca9d"
                                            name="Доход (₽)"
                                        />
                                    </LineChart>
                                </ResponsiveContainer>
                            </Box>
                        </CardContent>
                    </Card>
                </Grid>

                <Grid item xs={12} md={4}>
                    <Card sx={{ height: '100%' }}>
                        <CardHeader
                            title="Распределение пользователей"
                            titleTypographyProps={{ variant: 'h6' }}
                        />
                        <Divider />
                        <CardContent>
                            <Box height={350} display="flex" alignItems="center">
                                <ResponsiveContainer width="100%" height="100%">
                                    <PieChart>
                                        <Pie
                                            data={statistics.chartData.userTypes}
                                            cx="50%"
                                            cy="50%"
                                            labelLine={false}
                                            label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                                            outerRadius={100}
                                            fill="#8884d8"
                                            dataKey="value"
                                        >
                                            {statistics.chartData.userTypes.map((entry, index) => (
                                                <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                            ))}
                                        </Pie>
                                        <RechartsTooltip />
                                    </PieChart>
                                </ResponsiveContainer>
                            </Box>
                        </CardContent>
                    </Card>
                </Grid>
            </Grid>

            <Grid container spacing={3}>
                <Grid item xs={12} md={6}>
                    <Card>
                        <CardHeader
                            title="Недавние регистрации"
                            titleTypographyProps={{ variant: 'h6' }}
                            action={
                                <Button size="small" color="primary">
                                    Все пользователи
                                </Button>
                            }
                        />
                        <Divider />
                        <List sx={{ width: '100%', bgcolor: 'background.paper' }}>
                            {statistics.recentUsers.map((user) => (
                                <ListItem
                                    key={user.id}
                                    divider
                                    secondaryAction={
                                        <Typography variant="caption" color="text.secondary">
                                            {formatDate(user.date)}
                                        </Typography>
                                    }
                                >
                                    <ListItemIcon>
                                        <SupervisorAccountIcon />
                                    </ListItemIcon>
                                    <ListItemText
                                        primary={user.name}
                                        secondary={user.email}
                                    />
                                </ListItem>
                            ))}
                        </List>
                    </Card>
                </Grid>

                <Grid item xs={12} md={6}>
                    <Card>
                        <CardHeader
                            title="Последние транзакции"
                            titleTypographyProps={{ variant: 'h6' }}
                            action={
                                <Button size="small" color="primary">
                                    Все транзакции
                                </Button>
                            }
                        />
                        <Divider />
                        <TableContainer component={Paper} variant="outlined" sx={{ boxShadow: 'none' }}>
                            <Table>
                                <TableHead>
                                    <TableRow>
                                        <TableCell>Пользователь</TableCell>
                                        <TableCell align="right">Сумма</TableCell>
                                        <TableCell>Статус</TableCell>
                                        <TableCell>Дата</TableCell>
                                    </TableRow>
                                </TableHead>
                                <TableBody>
                                    {statistics.recentPayments.map((payment) => (
                                        <TableRow key={payment.id}>
                                            <TableCell>{payment.user}</TableCell>
                                            <TableCell align="right">{formatCurrency(payment.amount)}</TableCell>
                                            <TableCell>
                                                <Typography
                                                    variant="body2"
                                                    sx={{ color: getStatusColor(payment.status) }}
                                                >
                                                    {payment.status}
                                                </Typography>
                                            </TableCell>
                                            <TableCell>{formatDate(payment.date)}</TableCell>
                                        </TableRow>
                                    ))}
                                </TableBody>
                            </Table>
                        </TableContainer>
                    </Card>
                </Grid>
            </Grid>
        </Box>
    );
};

export default AdminDashboard;