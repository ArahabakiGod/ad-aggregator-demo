import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link as RouterLink } from 'react-router-dom';
import {
    Box,
    Typography,
    Button,
    Card,
    CardContent,
    Grid,
    Divider,
    Chip,
    Dialog,
    DialogTitle,
    DialogContent,
    DialogContentText,
    DialogActions,
    CircularProgress,
    Alert,
    Paper,
    IconButton,
    Tooltip,
    Breadcrumbs,
    Link,
    Tab,
    Tabs,
    Switch,
    FormControlLabel,
    AppBar,
    FormControl,
    InputLabel,
    Select,
    MenuItem
} from '@mui/material';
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
    Cell,
    BarChart,
    Bar
} from 'recharts';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import ContentCopyIcon from '@mui/icons-material/ContentCopy';
import WebIcon from '@mui/icons-material/Web';
import CampaignIcon from '@mui/icons-material/Campaign';
import MonetizationOnIcon from '@mui/icons-material/MonetizationOn';
import InsightsIcon from '@mui/icons-material/Insights';
import LaunchIcon from '@mui/icons-material/Launch';
import LanguageIcon from '@mui/icons-material/Language';
import CodeIcon from '@mui/icons-material/Code';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import CancelIcon from '@mui/icons-material/Cancel';
import PauseCircleFilledIcon from '@mui/icons-material/PauseCircleFilled';
import PlayCircleFilledIcon from '@mui/icons-material/PlayCircleFilled';
import VisibilityIcon from '@mui/icons-material/Visibility';
import MouseIcon from '@mui/icons-material/Mouse';
import TouchAppIcon from '@mui/icons-material/TouchApp';
import PublicIcon from '@mui/icons-material/Public';
import DevicesIcon from '@mui/icons-material/Devices';

import { integrationsApi, statisticsApi } from '../services/api';

// Компонент для отображения табов
function TabPanel(props) {
    const { children, value, index, ...other } = props;

    return (
        <div
            role="tabpanel"
            hidden={value !== index}
            id={`integration-tabpanel-${index}`}
            aria-labelledby={`integration-tab-${index}`}
            {...other}
        >
            {value === index && (
                <Box sx={{ p: 3 }}>
                    {children}
                </Box>
            )}
        </div>
    );
}

const IntegrationDetail = () => {
    const { id } = useParams();
    const navigate = useNavigate();

    // Состояния
    const [integration, setIntegration] = useState(null);
    const [statistics, setStatistics] = useState(null);
    const [loading, setLoading] = useState(true);
    const [statsLoading, setStatsLoading] = useState(true);
    const [error, setError] = useState(null);
    const [copySuccess, setCopySuccess] = useState(null);
    const [tabValue, setTabValue] = useState(0);
    const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
    const [dateRange, setDateRange] = useState('30days');

    // Загрузка данных интеграции
    const fetchIntegrationData = async () => {
        setLoading(true);
        try {
            const response = await integrationsApi.getById(id);
            setIntegration(response.data);
            setError(null);
        } catch (err) {
            console.error('Ошибка при загрузке данных интеграции:', err);
            setError('Не удалось загрузить данные интеграции. Пожалуйста, попробуйте позже.');
        } finally {
            setLoading(false);
        }
    };

    // Загрузка статистики интеграции
    const fetchStatistics = async () => {
        if (!id) return;

        setStatsLoading(true);
        try {
            // Определяем диапазон дат
            const endDate = new Date();
            let startDate = new Date();

            switch (dateRange) {
                case '7days':
                    startDate.setDate(endDate.getDate() - 7);
                    break;
                case '30days':
                    startDate.setDate(endDate.getDate() - 30);
                    break;
                case '90days':
                    startDate.setDate(endDate.getDate() - 90);
                    break;
                case 'year':
                    startDate.setFullYear(endDate.getFullYear() - 1);
                    break;
                default:
                    startDate.setDate(endDate.getDate() - 30);
            }

            // Форматируем даты в строки YYYY-MM-DD
            const startDateStr = startDate.toISOString().split('T')[0];
            const endDateStr = endDate.toISOString().split('T')[0];

            const response = await statisticsApi.getIntegrationStatistics(
                id,
                startDateStr,
                endDateStr
            );

            setStatistics(response.data);
        } catch (err) {
            console.error('Ошибка при загрузке статистики:', err);
            // Не устанавливаем общую ошибку, так как отсутствие статистики не критично
        } finally {
            setStatsLoading(false);
        }
    };

    // Загружаем данные при монтировании компонента
    useEffect(() => {
        fetchIntegrationData();
    }, [id]);

    // Загружаем статистику при изменении диапазона дат
    useEffect(() => {
        if (integration) {
            fetchStatistics();
        }
    }, [integration, dateRange]);

    // Обработчик переключения табов
    const handleTabChange = (event, newValue) => {
        setTabValue(newValue);
    };

    // Обработчик изменения диапазона дат
    const handleDateRangeChange = (event) => {
        setDateRange(event.target.value);
    };

    // Обработчик удаления интеграции
    const handleDeleteIntegration = async () => {
        try {
            await integrationsApi.delete(id);
            navigate('/integrations');
        } catch (err) {
            console.error('Ошибка при удалении интеграции:', err);
            setError('Не удалось удалить интеграцию. Пожалуйста, попробуйте позже.');
        }
        setIsDeleteDialogOpen(false);
    };

    // Обработчик изменения статуса интеграции (активна/неактивна)
    const handleToggleStatus = async () => {
        try {
            await integrationsApi.updateStatus(id, {
                isActive: !integration.isActive
            });
            fetchIntegrationData();
        } catch (err) {
            console.error('Ошибка при изменении статуса интеграции:', err);
            setError('Не удалось изменить статус интеграции. Пожалуйста, попробуйте позже.');
        }
    };

    // Копирование кода интеграции в буфер обмена
    const copyIntegrationCode = () => {
        if (!integration || !integration.integrationCode) return;

        navigator.clipboard.writeText(integration.integrationCode)
            .then(() => {
                setCopySuccess('Код интеграции скопирован в буфер обмена');
                setTimeout(() => setCopySuccess(null), 3000);
            })
            .catch(() => {
                setError('Не удалось скопировать код. Пожалуйста, попробуйте вручную.');
            });
    };

    // Копирование URL отслеживания в буфер обмена
    const copyTrackingUrl = () => {
        if (!integration || !integration.trackingUrl) return;

        navigator.clipboard.writeText(integration.trackingUrl)
            .then(() => {
                setCopySuccess('URL отслеживания скопирован в буфер обмена');
                setTimeout(() => setCopySuccess(null), 3000);
            })
            .catch(() => {
                setError('Не удалось скопировать URL. Пожалуйста, попробуйте вручную.');
            });
    };

    // Получение цвета чипа для статуса интеграции
    const getStatusColor = (status) => {
        switch (status) {
            case 'ACTIVE':
                return 'success';
            case 'PENDING':
                return 'warning';
            case 'PAUSED':
                return 'info';
            case 'COMPLETED':
                return 'primary';
            case 'REJECTED':
                return 'error';
            default:
                return 'default';
        }
    };

    // Получение иконки для статуса интеграции
    const getStatusIcon = (status) => {
        switch (status) {
            case 'ACTIVE':
                return <CheckCircleIcon fontSize="small" />;
            case 'PENDING':
                return <PauseCircleFilledIcon fontSize="small" />;
            case 'PAUSED':
                return <PauseCircleFilledIcon fontSize="small" />;
            case 'COMPLETED':
                return <CheckCircleIcon fontSize="small" />;
            case 'REJECTED':
                return <CancelIcon fontSize="small" />;
            default:
                return null;
        }
    };

    // Получение текста для статуса интеграции
    const getStatusText = (status) => {
        switch (status) {
            case 'ACTIVE':
                return 'Активна';
            case 'PENDING':
                return 'Ожидание';
            case 'PAUSED':
                return 'Приостановлена';
            case 'COMPLETED':
                return 'Завершена';
            case 'REJECTED':
                return 'Отклонена';
            default:
                return status;
        }
    };

    // Форматирование даты
    const formatDate = (dateString) => {
        if (!dateString) return '';

        const date = new Date(dateString);
        return new Intl.DateTimeFormat('ru-RU', {
            day: '2-digit',
            month: '2-digit',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        }).format(date);
    };

    // Форматирование числа
    const formatNumber = (num) => {
        if (num === 0) return '0';
        if (!num) return '-';

        return new Intl.NumberFormat('ru-RU').format(num);
    };

    // Форматирование денежных значений
    const formatCurrency = (amount, currency = 'RUB') => {
        if (amount === 0) return '0 ₽';
        if (!amount) return '-';

        return new Intl.NumberFormat('ru-RU', {
            style: 'currency',
            currency: currency,
            minimumFractionDigits: 2
        }).format(amount);
    };

    // Цвета для графиков
    const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884d8', '#82ca9d'];

    // Отображение индикатора загрузки
    if (loading) {
        return (
            <Box display="flex" justifyContent="center" alignItems="center" minHeight="300px">
                <CircularProgress />
            </Box>
        );
    }

    // Обработка ошибки
    if (error && !integration) {
        return (
            <Box>
                <Button
                    startIcon={<ArrowBackIcon />}
                    onClick={() => navigate('/integrations')}
                    sx={{ mb: 3 }}
                >
                    Назад к списку интеграций
                </Button>
                <Alert severity="error">{error}</Alert>
            </Box>
        );
    }

    // Если интеграция не найдена
    if (!integration) {
        return (
            <Box>
                <Button
                    startIcon={<ArrowBackIcon />}
                    onClick={() => navigate('/integrations')}
                    sx={{ mb: 3 }}
                >
                    Назад к списку интеграций
                </Button>
                <Alert severity="error">Интеграция не найдена</Alert>
            </Box>
        );
    }

    return (
        <Box>
            {/* Хлебные крошки */}
            <Breadcrumbs sx={{ mb: 2 }}>
                <Link
                    component={RouterLink}
                    to="/integrations"
                    color="inherit"
                    sx={{ display: 'flex', alignItems: 'center' }}
                >
                    <ArrowBackIcon sx={{ mr: 0.5 }} fontSize="inherit" />
                    Все интеграции
                </Link>
                <Typography color="text.primary">{integration.adOfferTitle}</Typography>
            </Breadcrumbs>

            {/* Уведомление об успешном копировании */}
            {copySuccess && (
                <Alert severity="success" sx={{ mb: 2 }}>
                    {copySuccess}
                </Alert>
            )}

            {/* Сообщение об ошибке */}
            {error && (
                <Alert severity="error" sx={{ mb: 2 }}>
                    {error}
                </Alert>
            )}

            {/* Заголовок и кнопки действий */}
            <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
                <Box display="flex" alignItems="center">
                    <Typography variant="h4" component="h1">
                        {integration.adOfferTitle}
                    </Typography>

                    <Chip
                        icon={getStatusIcon(integration.status)}
                        label={getStatusText(integration.status)}
                        color={getStatusColor(integration.status)}
                        size="small"
                        sx={{ ml: 2 }}
                    />
                </Box>

                <Box>
                    <Tooltip title="Редактировать">
                        <IconButton
                            color="primary"
                            onClick={() => navigate(`/integrations/${integration.id}/edit`)}
                            sx={{ mr: 1 }}
                        >
                            <EditIcon />
                        </IconButton>
                    </Tooltip>

                    <Tooltip title="Удалить">
                        <IconButton
                            color="error"
                            onClick={() => setIsDeleteDialogOpen(true)}
                        >
                            <DeleteIcon />
                        </IconButton>
                    </Tooltip>
                </Box>
            </Box>

            {/* Основная информация */}
            <Grid container spacing={3} mb={3}>
                <Grid item xs={12} md={8}>
                    <Paper sx={{ p: 3 }}>
                        <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
                            <Typography variant="h6">Информация об интеграции</Typography>

                            <FormControlLabel
                                control={
                                    <Switch
                                        checked={integration.isActive}
                                        onChange={handleToggleStatus}
                                        color="success"
                                    />
                                }
                                label={integration.isActive ? "Активна" : "Не активна"}
                            />
                        </Box>

                        <Divider sx={{ mb: 2 }} />

                        <Grid container spacing={3}>
                            <Grid item xs={12} sm={6}>
                                <Box display="flex" alignItems="center" mb={2}>
                                    <WebIcon color="primary" sx={{ mr: 1 }} />
                                    <Typography variant="body1">
                                        <strong>Ресурс:</strong> {integration.resourceName}
                                    </Typography>
                                </Box>

                                <Box display="flex" alignItems="center" mb={2}>
                                    <CampaignIcon color="primary" sx={{ mr: 1 }} />
                                    <Typography variant="body1">
                                        <strong>Рекламное предложение:</strong> {integration.adOfferTitle}
                                    </Typography>
                                </Box>

                                <Box display="flex" alignItems="center" mb={2}>
                                    <MonetizationOnIcon color="primary" sx={{ mr: 1 }} />
                                    <Typography variant="body1">
                                        <strong>Тип оплаты:</strong> {integration.adOfferType || "Не указан"}
                                    </Typography>
                                </Box>

                                <Box display="flex" alignItems="center">
                                    <InsightsIcon color="primary" sx={{ mr: 1 }} />
                                    <Typography variant="body1">
                                        <strong>ID отслеживания:</strong> {integration.trackingId}
                                    </Typography>
                                </Box>
                            </Grid>

                            <Grid item xs={12} sm={6}>
                                <Typography variant="body2" color="textSecondary" gutterBottom>
                                    <strong>Дата создания:</strong> {formatDate(integration.createdAt)}
                                </Typography>

                                <Typography variant="body2" color="textSecondary" gutterBottom>
                                    <strong>Дата начала:</strong> {formatDate(integration.startDate)}
                                </Typography>

                                {integration.endDate && (
                                    <Typography variant="body2" color="textSecondary" gutterBottom>
                                        <strong>Дата окончания:</strong> {formatDate(integration.endDate)}
                                    </Typography>
                                )}

                                <Typography variant="body2" color="textSecondary">
                                    <strong>Последнее обновление:</strong> {formatDate(integration.updatedAt)}
                                </Typography>
                            </Grid>
                        </Grid>

                        <Divider sx={{ my: 2 }} />

                        <Typography variant="subtitle1" gutterBottom>
                            URL отслеживания:
                        </Typography>

                        <Paper
                            variant="outlined"
                            sx={{
                                p: 2,
                                bgcolor: 'background.default',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'space-between',
                                mb: 2
                            }}
                        >
                            <Typography
                                variant="body2"
                                sx={{
                                    fontFamily: 'monospace',
                                    overflow: 'hidden',
                                    textOverflow: 'ellipsis'
                                }}
                            >
                                {integration.trackingUrl}
                            </Typography>
                            <Tooltip title="Скопировать URL">
                                <IconButton size="small" onClick={copyTrackingUrl}>
                                    <ContentCopyIcon fontSize="small" />
                                </IconButton>
                            </Tooltip>
                        </Paper>

                        <Button
                            variant="outlined"
                            startIcon={<LanguageIcon />}
                            component={Link}
                            href={integration.trackingUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            sx={{ mr: 2 }}
                        >
                            Открыть URL в новой вкладке
                        </Button>

                        <Button
                            variant="outlined"
                            startIcon={<VisibilityIcon />}
                            component={RouterLink}
                            to={`/statistics/integration/${integration.id}`}
                        >
                            Подробная статистика
                        </Button>
                    </Paper>
                </Grid>

                <Grid item xs={12} md={4}>
                    <Paper sx={{ p: 3, height: '100%' }}>
                        <Typography variant="h6" gutterBottom>
                            Код интеграции
                        </Typography>

                        <Divider sx={{ mb: 2 }} />

                        <Typography variant="body2" color="textSecondary" paragraph>
                            Скопируйте этот код и разместите его на вашем ресурсе для активации интеграции.
                        </Typography>

                        <Paper
                            variant="outlined"
                            sx={{
                                p: 2,
                                bgcolor: 'background.default',
                                maxHeight: 200,
                                overflow: 'auto',
                                mb: 2
                            }}
                        >
                            <pre style={{ margin: 0, whiteSpace: 'pre-wrap', wordBreak: 'break-all', fontFamily: 'monospace' }}>
                                {integration.integrationCode}
                            </pre>
                        </Paper>

                        <Button
                            variant="contained"
                            startIcon={<ContentCopyIcon />}
                            fullWidth
                            onClick={copyIntegrationCode}
                        >
                            Скопировать код
                        </Button>
                    </Paper>
                </Grid>
            </Grid>

            {/* Табы для переключения между секциями */}
            <Box sx={{ width: '100%' }}>
                <AppBar position="static" color="default" elevation={0} sx={{ borderRadius: 1 }}>
                    <Tabs
                        value={tabValue}
                        onChange={handleTabChange}
                        indicatorColor="primary"
                        textColor="primary"
                        variant="fullWidth"
                    >
                        <Tab label="Статистика" />
                        <Tab label="География" />
                        <Tab label="Устройства" />
                    </Tabs>
                </AppBar>

                {/* Вкладка статистики */}
                <TabPanel value={tabValue} index={0}>
                    <Box mb={3}>
                        <Typography variant="h6" gutterBottom>
                            Статистика интеграции
                        </Typography>

                        <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
                            <FormControl sx={{ minWidth: 200 }}>
                                <InputLabel id="date-range-label">Период</InputLabel>
                                <Select
                                    labelId="date-range-label"
                                    value={dateRange}
                                    label="Период"
                                    onChange={handleDateRangeChange}
                                >
                                    <MenuItem value="7days">Последние 7 дней</MenuItem>
                                    <MenuItem value="30days">Последние 30 дней</MenuItem>
                                    <MenuItem value="90days">Последние 90 дней</MenuItem>
                                    <MenuItem value="year">За год</MenuItem>
                                </Select>
                            </FormControl>
                        </Box>

                        {statsLoading ? (
                            <Box display="flex" justifyContent="center" py={5}>
                                <CircularProgress />
                            </Box>
                        ) : !statistics ? (
                            <Alert severity="info">
                                Для этой интеграции пока нет статистики. Статистика будет доступна после того, как пользователи начнут взаимодействовать с рекламой.
                            </Alert>
                        ) : (
                            <Box>
                                <Grid container spacing={3} mb={4}>
                                    <Grid item xs={12} sm={6} lg={3}>
                                        <Paper sx={{ p: 2, textAlign: 'center' }}>
                                            <Typography variant="h4" color="primary.main" fontWeight="bold">
                                                {formatNumber(statistics.summary.totalImpressions)}
                                            </Typography>
                                            <Typography variant="body2" color="text.secondary">
                                                Показы
                                            </Typography>
                                        </Paper>
                                    </Grid>

                                    <Grid item xs={12} sm={6} lg={3}>
                                        <Paper sx={{ p: 2, textAlign: 'center' }}>
                                            <Typography variant="h4" color="secondary.main" fontWeight="bold">
                                                {formatNumber(statistics.summary.totalClicks)}
                                            </Typography>
                                            <Typography variant="body2" color="text.secondary">
                                                Клики
                                            </Typography>
                                        </Paper>
                                    </Grid>

                                    <Grid item xs={12} sm={6} lg={3}>
                                        <Paper sx={{ p: 2, textAlign: 'center' }}>
                                            <Typography variant="h4" color="success.main" fontWeight="bold">
                                                {statistics.summary.avgCtr ? statistics.summary.avgCtr.toFixed(2) + '%' : '0%'}
                                            </Typography>
                                            <Typography variant="body2" color="text.secondary">
                                                CTR
                                            </Typography>
                                        </Paper>
                                    </Grid>

                                    <Grid item xs={12} sm={6} lg={3}>
                                        <Paper sx={{ p: 2, textAlign: 'center' }}>
                                            <Typography variant="h4" color="error.main" fontWeight="bold">
                                                {formatCurrency(statistics.summary.totalEarnings)}
                                            </Typography>
                                            <Typography variant="body2" color="text.secondary">
                                                Заработано
                                            </Typography>
                                        </Paper>
                                    </Grid>
                                </Grid>

                                <Paper sx={{ p: 3, mb: 4 }}>
                                    <Typography variant="h6" gutterBottom>
                                        Динамика показов и кликов
                                    </Typography>

                                    <ResponsiveContainer width="100%" height={300}>
                                        <LineChart
                                            data={statistics.summary.dailyStatistics}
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
                                                dataKey="impressions"
                                                name="Показы"
                                                stroke="#8884d8"
                                                activeDot={{ r: 8 }}
                                            />
                                            <Line
                                                yAxisId="left"
                                                type="monotone"
                                                dataKey="clicks"
                                                name="Клики"
                                                stroke="#82ca9d"
                                            />
                                            <Line
                                                yAxisId="right"
                                                type="monotone"
                                                dataKey="earnings"
                                                name="Заработок, ₽"
                                                stroke="#ffc658"
                                            />
                                        </LineChart>
                                    </ResponsiveContainer>
                                </Paper>

                                <Paper sx={{ p: 3 }}>
                                    <Typography variant="h6" gutterBottom>
                                        CTR по дням
                                    </Typography>

                                    <ResponsiveContainer width="100%" height={300}>
                                        <BarChart
                                            data={statistics.summary.dailyStatistics}
                                            margin={{ top: 5, right: 30, left: 20, bottom: 5 }}
                                        >
                                            <CartesianGrid strokeDasharray="3 3" />
                                            <XAxis dataKey="date" />
                                            <YAxis />
                                            <RechartsTooltip />
                                            <Legend />
                                            <Bar dataKey="ctr" name="CTR, %" fill="#8884d8" />
                                        </BarChart>
                                    </ResponsiveContainer>
                                </Paper>
                            </Box>
                        )}
                    </Box>
                </TabPanel>

                {/* Вкладка географии */}
                <TabPanel value={tabValue} index={1}>
                    <Box mb={3}>
                        <Typography variant="h6" gutterBottom>
                            География пользователей
                        </Typography>

                        {statsLoading ? (
                            <Box display="flex" justifyContent="center" py={5}>
                                <CircularProgress />
                            </Box>
                        ) : !statistics || !statistics.summary.geographyData || Object.keys(statistics.summary.geographyData).length === 0 ? (
                            <Alert severity="info">
                                Данные о географии пользователей пока недоступны.
                            </Alert>
                        ) : (
                            <Grid container spacing={3}>
                                <Grid item xs={12} md={6}>
                                    <Paper sx={{ p: 3, height: '100%' }}>
                                        <Typography variant="subtitle1" gutterBottom>
                                            Распределение по странам
                                        </Typography>

                                        <ResponsiveContainer width="100%" height={300}>
                                            <PieChart>
                                                <Pie
                                                    data={Object.entries(statistics.summary.geographyData).map(([key, value], index) => ({
                                                        name: key,
                                                        value
                                                    }))}
                                                    cx="50%"
                                                    cy="50%"
                                                    labelLine={false}
                                                    outerRadius={100}
                                                    fill="#8884d8"
                                                    dataKey="value"
                                                    label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                                                >
                                                    {Object.entries(statistics.summary.geographyData).map((entry, index) => (
                                                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                                    ))}
                                                </Pie>
                                                <RechartsTooltip />
                                            </PieChart>
                                        </ResponsiveContainer>
                                    </Paper>
                                </Grid>

                                <Grid item xs={12} md={6}>
                                    <Paper sx={{ p: 3, height: '100%' }}>
                                        <Typography variant="subtitle1" gutterBottom>
                                            Топ стран
                                        </Typography>

                                        {Object.entries(statistics.summary.geographyData)
                                            .sort((a, b) => b[1] - a[1])
                                            .slice(0, 5)
                                            .map(([country, count], index) => (
                                                <Box key={country} mb={2}>
                                                    <Box display="flex" justifyContent="space-between" alignItems="center" mb={0.5}>
                                                        <Box display="flex" alignItems="center">
                                                            <PublicIcon fontSize="small" sx={{ mr: 1 }} />
                                                            <Typography variant="body1">{country}</Typography>
                                                        </Box>
                                                        <Typography variant="body2">{formatNumber(count)}</Typography>
                                                    </Box>
                                                    <Box
                                                        sx={{
                                                            width: '100%',
                                                            bgcolor: 'background.default',
                                                            borderRadius: 1,
                                                            height: 8
                                                        }}
                                                    >
                                                        <Box
                                                            sx={{
                                                                width: `${(count / Object.values(statistics.summary.geographyData).reduce((a, b) => a + b, 0)) * 100}%`,
                                                                bgcolor: COLORS[index % COLORS.length],
                                                                borderRadius: 1,
                                                                height: 8
                                                            }}
                                                        />
                                                    </Box>
                                                </Box>
                                            ))}
                                    </Paper>
                                </Grid>
                            </Grid>
                        )}
                    </Box>
                </TabPanel>

                {/* Вкладка устройств */}
                <TabPanel value={tabValue} index={2}>
                    <Box mb={3}>
                        <Typography variant="h6" gutterBottom>
                            Типы устройств
                        </Typography>

                        {statsLoading ? (
                            <Box display="flex" justifyContent="center" py={5}>
                                <CircularProgress />
                            </Box>
                        ) : !statistics || !statistics.summary.deviceData || Object.keys(statistics.summary.deviceData).length === 0 ? (
                            <Alert severity="info">
                                Данные о типах устройств пользователей пока недоступны.
                            </Alert>
                        ) : (
                            <Grid container spacing={3}>
                                <Grid item xs={12} md={6}>
                                    <Paper sx={{ p: 3, height: '100%' }}>
                                        <Typography variant="subtitle1" gutterBottom>
                                            Распределение по устройствам
                                        </Typography>

                                        <ResponsiveContainer width="100%" height={300}>
                                            <PieChart>
                                                <Pie
                                                    data={Object.entries(statistics.summary.deviceData).map(([key, value], index) => ({
                                                        name: key,
                                                        value
                                                    }))}
                                                    cx="50%"
                                                    cy="50%"
                                                    labelLine={false}
                                                    outerRadius={100}
                                                    fill="#8884d8"
                                                    dataKey="value"
                                                    label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                                                >
                                                    {Object.entries(statistics.summary.deviceData).map((entry, index) => (
                                                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                                    ))}
                                                </Pie>
                                                <RechartsTooltip />
                                            </PieChart>
                                        </ResponsiveContainer>
                                    </Paper>
                                </Grid>

                                <Grid item xs={12} md={6}>
                                    <Paper sx={{ p: 3, height: '100%' }}>
                                        <Typography variant="subtitle1" gutterBottom>
                                            Детализация по устройствам
                                        </Typography>

                                        {Object.entries(statistics.summary.deviceData)
                                            .sort((a, b) => b[1] - a[1])
                                            .map(([device, count], index) => (
                                                <Box key={device} mb={2}>
                                                    <Box display="flex" justifyContent="space-between" alignItems="center" mb={0.5}>
                                                        <Box display="flex" alignItems="center">
                                                            <DevicesIcon fontSize="small" sx={{ mr: 1 }} />
                                                            <Typography variant="body1">{device}</Typography>
                                                        </Box>
                                                        <Typography variant="body2">{formatNumber(count)}</Typography>
                                                    </Box>
                                                    <Box
                                                        sx={{
                                                            width: '100%',
                                                            bgcolor: 'background.default',
                                                            borderRadius: 1,
                                                            height: 8
                                                        }}
                                                    >
                                                        <Box
                                                            sx={{
                                                                width: `${(count / Object.values(statistics.summary.deviceData).reduce((a, b) => a + b, 0)) * 100}%`,
                                                                bgcolor: COLORS[index % COLORS.length],
                                                                borderRadius: 1,
                                                                height: 8
                                                            }}
                                                        />
                                                    </Box>
                                                </Box>
                                            ))}
                                    </Paper>
                                </Grid>
                            </Grid>
                        )}
                    </Box>
                </TabPanel>
            </Box>

            {/* Диалог подтверждения удаления */}
            <Dialog
                open={isDeleteDialogOpen}
                onClose={() => setIsDeleteDialogOpen(false)}
            >
                <DialogTitle>Подтверждение удаления</DialogTitle>
                <DialogContent>
                    <DialogContentText>
                        Вы действительно хотите удалить интеграцию "{integration.adOfferTitle}" с ресурса "{integration.resourceName}"?
                        Это действие нельзя будет отменить. Вся собранная статистика будет сохранена.
                    </DialogContentText>
                </DialogContent>
                <DialogActions>
                    <Button onClick={() => setIsDeleteDialogOpen(false)}>Отмена</Button>
                    <Button onClick={handleDeleteIntegration} color="error">
                        Удалить
                    </Button>
                </DialogActions>
            </Dialog>
        </Box>
    );
};

export default IntegrationDetail;