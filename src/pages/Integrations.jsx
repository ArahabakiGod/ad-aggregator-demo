import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
    Box,
    Typography,
    Button,
    Card,
    CardContent,
    Grid,
    Tabs,
    Tab,
    Chip,
    IconButton,
    Dialog,
    DialogTitle,
    DialogContent,
    DialogContentText,
    DialogActions,
    CircularProgress,
    Alert,
    Tooltip,
    Paper,
    Divider,
    TextField,
    InputAdornment,
    MenuItem,
    FormControl,
    InputLabel,
    Select
} from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import VisibilityIcon from '@mui/icons-material/Visibility';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import ContentCopyIcon from '@mui/icons-material/ContentCopy';
import SearchIcon from '@mui/icons-material/Search';
import FilterAltIcon from '@mui/icons-material/FilterAlt';
import ClearIcon from '@mui/icons-material/Clear';
import WebIcon from '@mui/icons-material/Web';
import CampaignIcon from '@mui/icons-material/Campaign';
import MonetizationOnIcon from '@mui/icons-material/MonetizationOn';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import CancelIcon from '@mui/icons-material/Cancel';
import PauseCircleFilledIcon from '@mui/icons-material/PauseCircleFilled';
import PlayCircleFilledIcon from '@mui/icons-material/PlayCircleFilled';

import { integrationsApi } from '../services/api';

const Integrations = () => {
    const navigate = useNavigate();

    // Состояния
    const [integrations, setIntegrations] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [tabValue, setTabValue] = useState(0);
    const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
    const [integrationToDelete, setIntegrationToDelete] = useState(null);
    const [copySuccess, setCopySuccess] = useState(null);
    const [searchQuery, setSearchQuery] = useState('');
    const [statusFilter, setStatusFilter] = useState('');
    const [filtersVisible, setFiltersVisible] = useState(false);

    // Загрузка интеграций
    const fetchIntegrations = async () => {
        setLoading(true);
        try {
            const response = await integrationsApi.getAll();
            setIntegrations(response.data);
            setError(null);
        } catch (err) {
            console.error('Ошибка при загрузке интеграций:', err);
            setError('Не удалось загрузить интеграции. Пожалуйста, попробуйте позже.');
        } finally {
            setLoading(false);
        }
    };

    // Загружаем интеграции при монтировании компонента
    useEffect(() => {
        fetchIntegrations();
    }, []);

    // Обработчик смены вкладки
    const handleTabChange = (event, newValue) => {
        setTabValue(newValue);
    };

    // Открытие/закрытие диалога удаления интеграции
    const handleDeleteDialogOpen = (integration) => {
        setIntegrationToDelete(integration);
        setIsDeleteDialogOpen(true);
    };

    const handleDeleteDialogClose = () => {
        setIsDeleteDialogOpen(false);
        setIntegrationToDelete(null);
    };

    // Обработчик удаления интеграции
    const handleDeleteIntegration = async () => {
        if (!integrationToDelete) return;

        try {
            await integrationsApi.delete(integrationToDelete.id);
            fetchIntegrations();
            handleDeleteDialogClose();
        } catch (err) {
            console.error('Ошибка при удалении интеграции:', err);
            setError('Не удалось удалить интеграцию. Пожалуйста, попробуйте позже.');
            handleDeleteDialogClose();
        }
    };

    // Обработчик смены статуса интеграции (активна/неактивна)
    const handleToggleStatus = async (integration) => {
        try {
            await integrationsApi.updateStatus(integration.id, {
                isActive: !integration.isActive
            });
            fetchIntegrations();
        } catch (err) {
            console.error('Ошибка при изменении статуса интеграции:', err);
            setError('Не удалось изменить статус интеграции. Пожалуйста, попробуйте позже.');
        }
    };

    // Копирование кода интеграции в буфер обмена
    const copyIntegrationCode = (code) => {
        navigator.clipboard.writeText(code)
            .then(() => {
                setCopySuccess('Код интеграции скопирован в буфер обмена');
                setTimeout(() => setCopySuccess(null), 3000);
            })
            .catch(() => {
                setError('Не удалось скопировать код. Пожалуйста, попробуйте вручную.');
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

    // Фильтрация интеграций по статусу вкладки
    const getFilteredIntegrations = () => {
        let filtered = [...integrations];

        // Фильтр по вкладке
        if (tabValue === 1) {
            filtered = filtered.filter(integration => integration.isActive);
        } else if (tabValue === 2) {
            filtered = filtered.filter(integration => !integration.isActive);
        }

        // Фильтр по поиску
        if (searchQuery) {
            const query = searchQuery.toLowerCase();
            filtered = filtered.filter(integration =>
                integration.adOfferTitle.toLowerCase().includes(query) ||
                integration.resourceName.toLowerCase().includes(query)
            );
        }

        // Фильтр по статусу
        if (statusFilter) {
            filtered = filtered.filter(integration => integration.status === statusFilter);
        }

        return filtered;
    };

    // Сброс фильтров
    const resetFilters = () => {
        setSearchQuery('');
        setStatusFilter('');
    };

    return (
        <Box>
            {/* Заголовок и кнопка добавления */}
            <Box display="flex" justifyContent="space-between" alignItems="center" mb={4}>
                <Typography variant="h4">Интеграции</Typography>
                <Button
                    variant="contained"
                    color="primary"
                    startIcon={<AddIcon />}
                    onClick={() => navigate('/integrations/new')}
                >
                    Создать интеграцию
                </Button>
            </Box>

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

            {/* Строка поиска и кнопка фильтров */}
            <Box display="flex" alignItems="center" mb={3}>
                <TextField
                    placeholder="Поиск интеграций..."
                    variant="outlined"
                    fullWidth
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    InputProps={{
                        startAdornment: (
                            <InputAdornment position="start">
                                <SearchIcon />
                            </InputAdornment>
                        ),
                        endAdornment: searchQuery && (
                            <InputAdornment position="end">
                                <IconButton
                                    size="small"
                                    onClick={() => setSearchQuery('')}
                                >
                                    <ClearIcon />
                                </IconButton>
                            </InputAdornment>
                        )
                    }}
                    sx={{ mr: 2 }}
                />

                <Button
                    variant={filtersVisible ? "contained" : "outlined"}
                    color="primary"
                    startIcon={<FilterAltIcon />}
                    onClick={() => setFiltersVisible(!filtersVisible)}
                >
                    Фильтры
                </Button>
            </Box>

            {/* Панель фильтров */}
            {filtersVisible && (
                <Paper elevation={2} sx={{ p: 3, mb: 3 }}>
                    <Grid container spacing={3} alignItems="center">
                        <Grid item xs={12} sm={6}>
                            <FormControl fullWidth>
                                <InputLabel id="status-label">Статус</InputLabel>
                                <Select
                                    labelId="status-label"
                                    value={statusFilter}
                                    onChange={(e) => setStatusFilter(e.target.value)}
                                    label="Статус"
                                >
                                    <MenuItem value="">Все статусы</MenuItem>
                                    <MenuItem value="ACTIVE">Активные</MenuItem>
                                    <MenuItem value="PENDING">Ожидающие</MenuItem>
                                    <MenuItem value="PAUSED">Приостановленные</MenuItem>
                                    <MenuItem value="COMPLETED">Завершенные</MenuItem>
                                    <MenuItem value="REJECTED">Отклоненные</MenuItem>
                                </Select>
                            </FormControl>
                        </Grid>

                        <Grid item xs={12} sm={6}>
                            <Box display="flex" justifyContent="flex-end">
                                <Button
                                    variant="outlined"
                                    color="secondary"
                                    onClick={resetFilters}
                                >
                                    Сбросить фильтры
                                </Button>
                            </Box>
                        </Grid>
                    </Grid>
                </Paper>
            )}

            {/* Табы для фильтрации */}
            <Tabs
                value={tabValue}
                onChange={handleTabChange}
                indicatorColor="primary"
                textColor="primary"
                sx={{ mb: 3 }}
            >
                <Tab label="Все интеграции" />
                <Tab label="Активные" />
                <Tab label="Неактивные" />
            </Tabs>

            {/* Индикатор загрузки */}
            {loading ? (
                <Box display="flex" justifyContent="center" py={4}>
                    <CircularProgress />
                </Box>
            ) : getFilteredIntegrations().length === 0 ? (
                <Box textAlign="center" py={4}>
                    <Typography variant="h6" color="textSecondary">
                        {tabValue === 0
                            ? 'У вас еще нет интеграций. Создайте свою первую интеграцию!'
                            : tabValue === 1
                                ? 'У вас нет активных интеграций.'
                                : 'У вас нет неактивных интеграций.'}
                    </Typography>
                    <Button
                        variant="contained"
                        color="primary"
                        startIcon={<AddIcon />}
                        onClick={() => navigate('/integrations/new')}
                        sx={{ mt: 2 }}
                    >
                        Создать интеграцию
                    </Button>
                </Box>
            ) : (
                <Grid container spacing={3}>
                    {getFilteredIntegrations().map((integration) => (
                        <Grid item xs={12} md={6} key={integration.id}>
                            <Card>
                                <CardContent>
                                    <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
                                        <Typography variant="h6" noWrap title={integration.adOfferTitle}>
                                            {integration.adOfferTitle}
                                        </Typography>

                                        <Chip
                                            icon={getStatusIcon(integration.status)}
                                            label={getStatusText(integration.status)}
                                            color={getStatusColor(integration.status)}
                                            size="small"
                                        />
                                    </Box>

                                    <Box display="flex" alignItems="center" mb={2}>
                                        <WebIcon fontSize="small" color="primary" sx={{ mr: 1 }} />
                                        <Typography variant="body2">
                                            Ресурс: {integration.resourceName}
                                        </Typography>
                                    </Box>

                                    <Divider sx={{ my: 2 }} />

                                    <Grid container spacing={2}>
                                        <Grid item xs={6}>
                                            <Typography variant="body2" color="textSecondary">
                                                Дата создания:
                                            </Typography>
                                            <Typography variant="body2">
                                                {new Date(integration.createdAt).toLocaleDateString('ru-RU')}
                                            </Typography>
                                        </Grid>

                                        <Grid item xs={6}>
                                            <Typography variant="body2" color="textSecondary">
                                                Статус активности:
                                            </Typography>
                                            <Box display="flex" alignItems="center">
                                                {integration.isActive ? (
                                                    <>
                                                        <PlayCircleFilledIcon fontSize="small" color="success" sx={{ mr: 0.5 }} />
                                                        <Typography variant="body2" color="success.main">Активна</Typography>
                                                    </>
                                                ) : (
                                                    <>
                                                        <PauseCircleFilledIcon fontSize="small" color="error" sx={{ mr: 0.5 }} />
                                                        <Typography variant="body2" color="error">Не активна</Typography>
                                                    </>
                                                )}
                                            </Box>
                                        </Grid>
                                    </Grid>

                                    <Box mt={2}>
                                        <Typography variant="body2" color="textSecondary" gutterBottom>
                                            Код интеграции:
                                        </Typography>
                                        <Paper
                                            variant="outlined"
                                            sx={{
                                                p: 1,
                                                overflow: 'hidden',
                                                bgcolor: 'background.default',
                                                display: 'flex',
                                                alignItems: 'center',
                                                justifyContent: 'space-between'
                                            }}
                                        >
                                            <Typography
                                                variant="caption"
                                                sx={{
                                                    whiteSpace: 'nowrap',
                                                    overflow: 'hidden',
                                                    textOverflow: 'ellipsis',
                                                    fontFamily: 'monospace'
                                                }}
                                            >
                                                {integration.integrationCode && integration.integrationCode.substring(0, 50) + '...'}
                                            </Typography>
                                            <Tooltip title="Скопировать код">
                                                <IconButton
                                                    size="small"
                                                    onClick={() => copyIntegrationCode(integration.integrationCode)}
                                                >
                                                    <ContentCopyIcon fontSize="small" />
                                                </IconButton>
                                            </Tooltip>
                                        </Paper>
                                    </Box>

                                    <Box display="flex" justifyContent="space-between" mt={3}>
                                        <Box>
                                            <Tooltip title="Посмотреть детали">
                                                <IconButton
                                                    color="primary"
                                                    onClick={() => navigate(`/integrations/${integration.id}`)}
                                                >
                                                    <VisibilityIcon />
                                                </IconButton>
                                            </Tooltip>

                                            <Tooltip title="Редактировать">
                                                <IconButton
                                                    color="primary"
                                                    onClick={() => navigate(`/integrations/${integration.id}/edit`)}
                                                >
                                                    <EditIcon />
                                                </IconButton>
                                            </Tooltip>

                                            <Tooltip title="Удалить">
                                                <IconButton
                                                    color="error"
                                                    onClick={() => handleDeleteDialogOpen(integration)}
                                                >
                                                    <DeleteIcon />
                                                </IconButton>
                                            </Tooltip>
                                        </Box>

                                        <Button
                                            variant={integration.isActive ? "outlined" : "contained"}
                                            color={integration.isActive ? "error" : "success"}
                                            size="small"
                                            onClick={() => handleToggleStatus(integration)}
                                        >
                                            {integration.isActive ? "Деактивировать" : "Активировать"}
                                        </Button>
                                    </Box>
                                </CardContent>
                            </Card>
                        </Grid>
                    ))}
                </Grid>
            )}

            {/* Диалог подтверждения удаления */}
            <Dialog
                open={isDeleteDialogOpen}
                onClose={handleDeleteDialogClose}
            >
                <DialogTitle>Подтверждение удаления</DialogTitle>
                <DialogContent>
                    <DialogContentText>
                        Вы действительно хотите удалить интеграцию "{integrationToDelete?.adOfferTitle}" с ресурса "{integrationToDelete?.resourceName}"?
                        Это действие нельзя будет отменить. Вся собранная статистика будет сохранена.
                    </DialogContentText>
                </DialogContent>
                <DialogActions>
                    <Button onClick={handleDeleteDialogClose}>Отмена</Button>
                    <Button onClick={handleDeleteIntegration} color="error">
                        Удалить
                    </Button>
                </DialogActions>
            </Dialog>
        </Box>
    );
};

export default Integrations;