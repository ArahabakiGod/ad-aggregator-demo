import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
    Box,
    Typography,
    Card,
    CardContent,
    CardHeader,
    Grid,
    Divider,
    Paper,
    FormControl,
    InputLabel,
    Select,
    MenuItem,
    TextField,
    Button,
    CircularProgress,
    Alert,
    Tabs,
    Tab
} from '@mui/material';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { AdapterDateFns } from '@mui/x-date-pickers/AdapterDateFns';
import { ru } from 'date-fns/locale';
import {
    BarChart,
    Bar,
    LineChart,
    Line,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip as ChartTooltip,
    Legend,
    ResponsiveContainer,
    PieChart,
    Pie,
    Cell,
    Treemap
} from 'recharts';

import { resourcesApi, integrationsApi, statisticsApi } from '../services/api';

const Statistics = () => {
    const navigate = useNavigate();

    const [tabValue, setTabValue] = useState(0);
    const [resources, setResources] = useState([]);
    const [integrations, setIntegrations] = useState([]);
    const [selectedResourceId, setSelectedResourceId] = useState('');
    const [selectedIntegrationId, setSelectedIntegrationId] = useState('');
    const [dateRange, setDateRange] = useState({
        startDate: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000), // 30 дней назад
        endDate: new Date()
    });
    const [statistics, setStatistics] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        const fetchData = async () => {
            setLoading(true);
            try {
                const [resourcesResponse, integrationsResponse] = await Promise.all([
                    resourcesApi.getAll(),
                    integrationsApi.getAll()
                ]);

                setResources(resourcesResponse.data);
                setIntegrations(integrationsResponse.data);

                if (integrationsResponse.data.length > 0) {
                    setSelectedIntegrationId(integrationsResponse.data[0].id);
                }

                setError(null);
            } catch (err) {
                console.error('Ошибка при загрузке данных:', err);
                setError('Не удалось загрузить данные ресурсов и интеграций. Пожалуйста, попробуйте позже.');
            } finally {
                setLoading(false);
            }
        };

        fetchData();
    }, []);

    useEffect(() => {
        const fetchStatistics = async () => {
            if (!selectedResourceId && !selectedIntegrationId) return;

            setLoading(true);
            try {
                let response;

                const startDate = dateRange.startDate.toISOString().split('T')[0];
                const endDate = dateRange.endDate.toISOString().split('T')[0];

                if (tabValue === 0) {
                    // Общая статистика пользователя
                    response = await statisticsApi.getAll({
                        startDate,
                        endDate
                    });
                } else if (tabValue === 1 && selectedResourceId) {
                    // Статистика по ресурсу
                    response = await statisticsApi.getResourceStatistics(
                        selectedResourceId,
                        startDate,
                        endDate
                    );
                } else if (tabValue === 2 && selectedIntegrationId) {
                    // Статистика по интеграции
                    response = await statisticsApi.getIntegrationStatistics(
                        selectedIntegrationId,
                        startDate,
                        endDate
                    );
                }

                setStatistics(response.data);
                setError(null);
            } catch (err) {
                console.error('Ошибка при загрузке статистики:', err);
                setError('Не удалось загрузить статистику. Пожалуйста, попробуйте позже.');
                setStatistics(null);
            } finally {
                setLoading(false);
            }
        };

        fetchStatistics();
    }, [tabValue, selectedResourceId, selectedIntegrationId, dateRange]);

    const handleTabChange = (event, newValue) => {
        setTabValue(newValue);

        if (newValue === 0) {
            setSelectedResourceId('');
            setSelectedIntegrationId('');
        } else if (newValue === 1) {
            setSelectedIntegrationId('');
            if (resources.length > 0 && !selectedResourceId) {
                setSelectedResourceId(resources[0].id);
            }
        } else if (newValue === 2) {
            setSelectedResourceId('');
            if (integrations.length > 0 && !selectedIntegrationId) {
                setSelectedIntegrationId(integrations[0].id);
            }
        }
    };

    const handleDateRangeChange = (type, date) => {
        setDateRange((prev) => ({
            ...prev,
            [type]: date
        }));
    };

    const getIntegrationsForResource = () => {
        if (!selectedResourceId) return [];
        return integrations.filter(integration => integration.resourceId === selectedResourceId);
    };

    const formatNumber = (num) => {
        if (num === undefined || num === null) return '0';
        return new Intl.NumberFormat('ru-RU').format(num);
    };

    const formatCurrency = (amount, currency = 'RUB') => {
        if (amount === undefined || amount === null) return '0';
        return new Intl.NumberFormat('ru-RU', {
            style: 'currency',
            currency,
            maximumFractionDigits: 2
        }).format(amount);
    };

    const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884d8', '#82ca9d', '#ffc658'];

    const getGeographyData = () => {
        if (!statistics?.summary?.geographyData) return [];

        return Object.entries(statistics.summary.geographyData)
            .map(([country, value], index) => ({
                name: country,
                value
            }))
            .sort((a, b) => b.value - a.value)
            .slice(0, 7);
    };

    const getDeviceData = () => {
        if (!statistics?.summary?.deviceData) return [];

        return Object.entries(statistics.summary.deviceData)
            .map(([device, value], index) => ({
                name: device,
                value
            }));
    };

    const getResourceCategoriesData = () => {
        return [
            { name: 'Technology', value: 400 },
            { name: 'Health', value: 300 },
            { name: 'Business', value: 200 },
            { name: 'Sports', value: 200 },
            { name: 'Entertainment', value: 150 },
            { name: 'Fashion', value: 120 },
            { name: 'Travel', value: 100 },
            { name: 'Education', value: 80 },
            { name: 'Food', value: 50 }
        ];
    };

    return (
        <LocalizationProvider dateAdapter={AdapterDateFns} adapterLocale={ru}>
            <Box>
                <Typography variant="h4" mb={4}>
                    Статистика
                </Typography>

                {error && (
                    <Alert severity="error" sx={{ mb: 3 }}>
                        {error}
                    </Alert>
                )}

                <Card sx={{ mb: 3 }}>
                    <CardContent>
                        <Tabs
                            value={tabValue}
                            onChange={handleTabChange}
                            variant="fullWidth"
                        >
                            <Tab label="Общая статистика" />
                            <Tab label="По ресурсам" />
                            <Tab label="По интеграциям" />
                        </Tabs>
                    </CardContent>
                </Card>

                <Card sx={{ mb: 3 }}>
                    <CardHeader title="Фильтры" />
                    <Divider />
                    <CardContent>
                        <Grid container spacing={3} alignItems="center">
                            {tabValue === 1 && (
                                <Grid item xs={12} md={4}>
                                    <FormControl fullWidth>
                                        <InputLabel id="resource-select-label">Ресурс</InputLabel>
                                        <Select
                                            labelId="resource-select-label"
                                            id="resource-select"
                                            value={selectedResourceId}
                                            label="Ресурс"
                                            onChange={(e) => setSelectedResourceId(e.target.value)}
                                        >
                                            {resources.map((resource) => (
                                                <MenuItem key={resource.id} value={resource.id}>
                                                    {resource.name}
                                                </MenuItem>
                                            ))}
                                        </Select>
                                    </FormControl>
                                </Grid>
                            )}

                            {tabValue === 2 && (
                                <Grid item xs={12} md={4}>
                                    <FormControl fullWidth>
                                        <InputLabel id="integration-select-label">Интеграция</InputLabel>
                                        <Select
                                            labelId="integration-select-label"
                                            id="integration-select"
                                            value={selectedIntegrationId}
                                            label="Интеграция"
                                            onChange={(e) => setSelectedIntegrationId(e.target.value)}
                                        >
                                            {integrations.map((integration) => (
                                                <MenuItem key={integration.id} value={integration.id}>
                                                    {integration.adOfferTitle} ({integration.resourceName})
                                                </MenuItem>
                                            ))}
                                        </Select>
                                    </FormControl>
                                </Grid>
                            )}

                            {tabValue === 1 && selectedResourceId && getIntegrationsForResource().length > 0 && (
                                <Grid item xs={12} md={4}>
                                    <FormControl fullWidth>
                                        <InputLabel id="resource-integration-label">Интеграция</InputLabel>
                                        <Select
                                            labelId="resource-integration-label"
                                            id="resource-integration"
                                            value={selectedIntegrationId}
                                            label="Интеграция"
                                            onChange={(e) => {
                                                if (e.target.value) {
                                                    setSelectedIntegrationId(e.target.value);
                                                    setTabValue(2);
                                                }
                                            }}
                                        >
                                            <MenuItem value="">Все интеграции</MenuItem>
                                            {getIntegrationsForResource().map((integration) => (
                                                <MenuItem key={integration.id} value={integration.id}>
                                                    {integration.adOfferTitle}
                                                </MenuItem>
                                            ))}
                                        </Select>
                                    </FormControl>
                                </Grid>
                            )}

                            <Grid item xs={12} md={tabValue === 0 ? 6 : 4}>
                                <DatePicker
                                    label="Начальная дата"
                                    value={dateRange.startDate}
                                    onChange={(date) => handleDateRangeChange('startDate', date)}
                                    maxDate={dateRange.endDate}
                                    slotProps={{ textField: { fullWidth: true } }}
                                />
                            </Grid>

                            <Grid item xs={12} md={tabValue === 0 ? 6 : 4}>
                                <DatePicker
                                    label="Конечная дата"
                                    value={dateRange.endDate}
                                    onChange={(date) => handleDateRangeChange('endDate', date)}
                                    minDate={dateRange.startDate}
                                    maxDate={new Date()}
                                    slotProps={{ textField: { fullWidth: true } }}
                                />
                            </Grid>
                        </Grid>
                    </CardContent>
                </Card>

                {loading ? (
                    <Box display="flex" justifyContent="center" py={5}>
                        <CircularProgress />
                    </Box>
                ) : !statistics ? (
                    <Alert severity="info" sx={{ mb: 3 }}>
                        Выберите параметры для отображения статистики
                    </Alert>
                ) : (
                    <>
                        <Grid container spacing={3} mb={3}>
                            <Grid item xs={6} sm={3}>
                                <Paper
                                    elevation={2}
                                    sx={{
                                        p: 2,
                                        height: '100%',
                                        display: 'flex',
                                        flexDirection: 'column'
                                    }}
                                >
                                    <Typography variant="subtitle2" color="textSecondary" gutterBottom>
                                        Всего показов
                                    </Typography>
                                    <Typography variant="h4" sx={{ mt: 'auto' }}>
                                        {formatNumber(statistics.summary?.totalImpressions || 0)}
                                    </Typography>
                                </Paper>
                            </Grid>

                            <Grid item xs={6} sm={3}>
                                <Paper
                                    elevation={2}
                                    sx={{
                                        p: 2,
                                        height: '100%',
                                        display: 'flex',
                                        flexDirection: 'column'
                                    }}
                                >
                                    <Typography variant="subtitle2" color="textSecondary" gutterBottom>
                                        Всего кликов
                                    </Typography>
                                    <Typography variant="h4" sx={{ mt: 'auto' }}>
                                        {formatNumber(statistics.summary?.totalClicks || 0)}
                                    </Typography>
                                </Paper>
                            </Grid>

                            <Grid item xs={6} sm={3}>
                                <Paper
                                    elevation={2}
                                    sx={{
                                        p: 2,
                                        height: '100%',
                                        display: 'flex',
                                        flexDirection: 'column'
                                    }}
                                >
                                    <Typography variant="subtitle2" color="textSecondary" gutterBottom>
                                        Средний CTR
                                    </Typography>
                                    <Typography variant="h4" sx={{ mt: 'auto' }}>
                                        {statistics.summary?.avgCtr ? statistics.summary.avgCtr.toFixed(2) : '0.00'}%
                                    </Typography>
                                </Paper>
                            </Grid>

                            <Grid item xs={6} sm={3}>
                                <Paper
                                    elevation={2}
                                    sx={{
                                        p: 2,
                                        height: '100%',
                                        display: 'flex',
                                        flexDirection: 'column',
                                        bgcolor: 'success.light',
                                        color: 'success.contrastText'
                                    }}
                                >
                                    <Typography variant="subtitle2" gutterBottom>
                                        Общий доход
                                    </Typography>
                                    <Typography variant="h4" sx={{ mt: 'auto' }}>
                                        {formatCurrency(statistics.summary?.totalEarnings || 0)}
                                    </Typography>
                                </Paper>
                            </Grid>
                        </Grid>

                        <Card sx={{ mb: 3 }}>
                            <CardHeader title="Динамика показов и кликов" />
                            <Divider />
                            <CardContent>
                                <Box sx={{ height: 400 }}>
                                    {!statistics.summary?.dailyStatistics || statistics.summary.dailyStatistics.length === 0 ? (
                                        <Box display="flex" justifyContent="center" alignItems="center" height="100%">
                                            <Typography variant="body1" color="text.secondary">
                                                Нет данных для отображения
                                            </Typography>
                                        </Box>
                                    ) : (
                                        <ResponsiveContainer width="100%" height="100%">
                                            <LineChart
                                                data={statistics.summary.dailyStatistics}
                                                margin={{ top: 5, right: 30, left: 20, bottom: 5 }}
                                            >
                                                <CartesianGrid strokeDasharray="3 3" />
                                                <XAxis dataKey="date" />
                                                <YAxis yAxisId="left" />
                                                <YAxis yAxisId="right" orientation="right" />
                                                <ChartTooltip />
                                                <Legend />
                                                <Line
                                                    yAxisId="left"
                                                    type="monotone"
                                                    dataKey="impressions"
                                                    stroke="#8884d8"
                                                    name="Показы"
                                                />
                                                <Line
                                                    yAxisId="left"
                                                    type="monotone"
                                                    dataKey="clicks"
                                                    stroke="#82ca9d"
                                                    name="Клики"
                                                />
                                                <Line
                                                    yAxisId="right"
                                                    type="monotone"
                                                    dataKey="earnings"
                                                    stroke="#ff7300"
                                                    name="Доход"
                                                />
                                            </LineChart>
                                        </ResponsiveContainer>
                                    )}
                                </Box>
                            </CardContent>
                        </Card>

                        <Grid container spacing={3} mb={3}>
                            <Grid item xs={12} md={6}>
                                <Card sx={{ height: '100%' }}>
                                    <CardHeader title="География пользователей" />
                                    <Divider />
                                    <CardContent>
                                        <Box sx={{ height: 300 }}>
                                            {!statistics.summary?.geographyData ||
                                                Object.keys(statistics.summary.geographyData).length === 0 ? (
                                                <Box display="flex" justifyContent="center" alignItems="center" height="100%">
                                                    <Typography variant="body1" color="text.secondary">
                                                        Нет данных для отображения
                                                    </Typography>
                                                </Box>
                                            ) : (
                                                <ResponsiveContainer width="100%" height="100%">
                                                    <PieChart>
                                                        <Pie
                                                            data={getGeographyData()}
                                                            cx="50%"
                                                            cy="50%"
                                                            labelLine={false}
                                                            outerRadius={100}
                                                            fill="#8884d8"
                                                            dataKey="value"
                                                            label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                                                        >
                                                            {getGeographyData().map((entry, index) => (
                                                                <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                                            ))}
                                                        </Pie>
                                                        <ChartTooltip />
                                                    </PieChart>
                                                </ResponsiveContainer>
                                            )}
                                        </Box>
                                    </CardContent>
                                </Card>
                            </Grid>

                            <Grid item xs={12} md={6}>
                                <Card sx={{ height: '100%' }}>
                                    <CardHeader title="Устройства пользователей" />
                                    <Divider />
                                    <CardContent>
                                        <Box sx={{ height: 300 }}>
                                            {!statistics.summary?.deviceData ||
                                                Object.keys(statistics.summary.deviceData).length === 0 ? (
                                                <Box display="flex" justifyContent="center" alignItems="center" height="100%">
                                                    <Typography variant="body1" color="text.secondary">
                                                        Нет данных для отображения
                                                    </Typography>
                                                </Box>
                                            ) : (
                                                <ResponsiveContainer width="100%" height="100%">
                                                    <BarChart
                                                        data={getDeviceData()}
                                                        layout="vertical"
                                                        margin={{ top: 5, right: 30, left: 20, bottom: 5 }}
                                                    >
                                                        <CartesianGrid strokeDasharray="3 3" />
                                                        <XAxis type="number" />
                                                        <YAxis dataKey="name" type="category" width={100} />
                                                        <ChartTooltip />
                                                        <Legend />
                                                        <Bar
                                                            dataKey="value"
                                                            fill="#8884d8"
                                                            name="Показы"
                                                            barSize={30}
                                                        >
                                                            {getDeviceData().map((entry, index) => (
                                                                <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                                            ))}
                                                        </Bar>
                                                    </BarChart>
                                                </ResponsiveContainer>
                                            )}
                                        </Box>
                                    </CardContent>
                                </Card>
                            </Grid>
                        </Grid>

                        {tabValue === 0 && (
                            <Card>
                                <CardHeader title="Популярность категорий" />
                                <Divider />
                                <CardContent>
                                    <Box sx={{ height: 400 }}>
                                        <ResponsiveContainer width="100%" height="100%">
                                            <Treemap
                                                data={getResourceCategoriesData()}
                                                dataKey="value"
                                                nameKey="name"
                                                fill="#8884d8"
                                            >
                                                {getResourceCategoriesData().map((entry, index) => (
                                                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                                ))}
                                            </Treemap>
                                        </ResponsiveContainer>
                                    </Box>
                                </CardContent>
                            </Card>
                        )}

                        {tabValue === 1 && selectedResourceId && (
                            <Card>
                                <CardHeader
                                    title="Интеграции ресурса"
                                    action={
                                        <Button
                                            variant="contained"
                                            size="small"
                                            onClick={() => navigate(`/resources/${selectedResourceId}`)}
                                        >
                                            Управление ресурсом
                                        </Button>
                                    }
                                />
                                <Divider />
                                <CardContent>
                                    {getIntegrationsForResource().length === 0 ? (
                                        <Typography variant="body1" color="text.secondary" align="center">
                                            Для этого ресурса нет активных интеграций
                                        </Typography>
                                    ) : (
                                        <Grid container spacing={2}>
                                            {getIntegrationsForResource().map((integration) => (
                                                <Grid item xs={12} sm={6} md={4} key={integration.id}>
                                                    <Paper
                                                        variant="outlined"
                                                        sx={{ p: 2, cursor: 'pointer' }}
                                                        onClick={() => {
                                                            setSelectedIntegrationId(integration.id);
                                                            setTabValue(2);
                                                        }}
                                                    >
                                                        <Typography variant="subtitle1" gutterBottom>
                                                            {integration.adOfferTitle}
                                                        </Typography>
                                                        <Typography variant="body2" color="text.secondary">
                                                            Статус: {integration.status}
                                                        </Typography>
                                                        <Typography variant="body2" color="text.secondary">
                                                            Активность: {integration.isActive ? 'Активна' : 'Не активна'}
                                                        </Typography>
                                                    </Paper>
                                                </Grid>
                                            ))}
                                        </Grid>
                                    )}
                                </CardContent>
                            </Card>
                        )}

                        {tabValue === 2 && selectedIntegrationId && (
                            <Button
                                variant="contained"
                                onClick={() => navigate(`/integrations/${selectedIntegrationId}`)}
                                sx={{ mt: 2 }}
                            >
                                Детальная информация об интеграции
                            </Button>
                        )}
                    </>
                )}
            </Box>
        </LocalizationProvider>
    );
};

export default Statistics;