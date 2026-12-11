import { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import {
    Box,
    Typography,
    Button,
    Stepper,
    Step,
    StepLabel,
    Paper,
    Grid,
    Card,
    CardContent,
    CardMedia,
    CardActions,
    Divider,
    FormControl,
    InputLabel,
    Select,
    MenuItem,
    TextField,
    Alert,
    CircularProgress,
    Chip,
    Link,
    IconButton,
    Tooltip,
    Breadcrumbs
} from '@mui/material';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import ContentCopyIcon from '@mui/icons-material/ContentCopy';
import MonetizationOnIcon from '@mui/icons-material/MonetizationOn';
import VerifiedIcon from '@mui/icons-material/Verified';
import ErrorOutlineIcon from '@mui/icons-material/ErrorOutline';
import WebIcon from '@mui/icons-material/Web';
import CampaignIcon from '@mui/icons-material/Campaign';

import { resourcesApi, offersApi, integrationsApi } from '../services/api';

// Шаги для создания интеграции
const steps = ['Выбор ресурса', 'Выбор рекламного предложения', 'Настройка и подтверждение'];

const IntegrationCreate = () => {
    const navigate = useNavigate();
    const location = useLocation();

    // Состояния для формы
    const [activeStep, setActiveStep] = useState(0);
    const [resources, setResources] = useState([]);
    const [offers, setOffers] = useState([]);
    const [selectedResource, setSelectedResource] = useState(null);
    const [selectedOffer, setSelectedOffer] = useState(null);
    const [integration, setIntegration] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [copySuccess, setCopySuccess] = useState(null);

    // Если заданы параметры через location.state, используем их
    useEffect(() => {
        if (location.state) {
            if (location.state.resourceId) {
                fetchResourceById(location.state.resourceId);
            }

            if (location.state.offerId) {
                fetchOfferById(location.state.offerId);
            }
        }

        // Загружаем доступные ресурсы и предложения
        fetchResources();
        fetchOffers();
    }, [location.state]);

    // Загрузка списка ресурсов
    const fetchResources = async () => {
        setLoading(true);
        try {
            const response = await resourcesApi.getAll();
            // Фильтруем только верифицированные ресурсы
            const verifiedResources = response.data.filter(r => r.isVerified);
            setResources(verifiedResources);
        } catch (err) {
            console.error('Ошибка при загрузке ресурсов:', err);
            setError('Не удалось загрузить список ресурсов. Пожалуйста, попробуйте позже.');
        } finally {
            setLoading(false);
        }
    };

    // Загрузка списка предложений
    const fetchOffers = async () => {
        setLoading(true);
        try {
            // Загружаем только активные предложения
            const response = await offersApi.getAll({ onlyActive: true });
            setOffers(response.data.content);
        } catch (err) {
            console.error('Ошибка при загрузке предложений:', err);
            setError('Не удалось загрузить список предложений. Пожалуйста, попробуйте позже.');
        } finally {
            setLoading(false);
        }
    };

    // Загрузка ресурса по ID
    const fetchResourceById = async (resourceId) => {
        setLoading(true);
        try {
            const response = await resourcesApi.getById(resourceId);
            const resource = response.data;
            if (resource.isVerified) {
                setSelectedResource(resource);
                setActiveStep(1); // Переходим к выбору предложения
            } else {
                setError('Выбранный ресурс не верифицирован. Пожалуйста, сначала верифицируйте ресурс.');
            }
        } catch (err) {
            console.error('Ошибка при загрузке ресурса:', err);
            setError('Не удалось загрузить информацию о ресурсе. Пожалуйста, попробуйте позже.');
        } finally {
            setLoading(false);
        }
    };

    // Загрузка предложения по ID
    const fetchOfferById = async (offerId) => {
        setLoading(true);
        try {
            const response = await offersApi.getById(offerId);
            setSelectedOffer(response.data);
            // Если активный шаг все еще 0, значит не выбран ресурс, остаемся на шаге 0
            // Иначе переходим к шагу 2 (настройка и подтверждение)
            if (activeStep > 0) {
                setActiveStep(2);
            }
        } catch (err) {
            console.error('Ошибка при загрузке предложения:', err);
            setError('Не удалось загрузить информацию о рекламном предложении. Пожалуйста, попробуйте позже.');
        } finally {
            setLoading(false);
        }
    };

    // Функция для создания интеграции
    const createIntegration = async () => {
        if (!selectedResource || !selectedOffer) {
            setError('Необходимо выбрать ресурс и рекламное предложение');
            return;
        }

        setLoading(true);
        try {
            const response = await integrationsApi.create({
                resourceId: selectedResource.id,
                adOfferId: selectedOffer.id
            });

            setIntegration(response.data);
            setError(null);
            // Остаемся на текущем шаге для просмотра результата
        } catch (err) {
            console.error('Ошибка при создании интеграции:', err);
            setError('Не удалось создать интеграцию. Пожалуйста, попробуйте позже.');
        } finally {
            setLoading(false);
        }
    };

    // Обработка перехода к следующему шагу
    const handleNext = () => {
        if (activeStep === steps.length - 1) {
            // Последний шаг - создаем интеграцию
            createIntegration();
        } else {
            setActiveStep((prevActiveStep) => prevActiveStep + 1);
        }
    };

    // Обработка перехода к предыдущему шагу
    const handleBack = () => {
        setActiveStep((prevActiveStep) => prevActiveStep - 1);
    };

    // Обработка выбора ресурса
    const handleResourceSelect = (resource) => {
        setSelectedResource(resource);
    };

    // Обработка выбора предложения
    const handleOfferSelect = (offer) => {
        setSelectedOffer(offer);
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

    // Копирование URL для отслеживания
    const copyTrackingUrl = () => {
        if (!integration || !integration.trackingUrl) return;

        navigator.clipboard.writeText(integration.trackingUrl)
            .then(() => {
                setCopySuccess('URL для отслеживания скопирован в буфер обмена');
                setTimeout(() => setCopySuccess(null), 3000);
            })
            .catch(() => {
                setError('Не удалось скопировать URL. Пожалуйста, попробуйте вручную.');
            });
    };

    // Валюта и форматирование суммы
    const formatAmount = (amount, currency) => {
        if (!amount) return '0';

        const formatter = new Intl.NumberFormat('ru-RU', {
            style: 'currency',
            currency: currency || 'RUB',
            minimumFractionDigits: 2
        });

        return formatter.format(amount);
    };

    // Получение описания типа выплаты
    const getPayoutDescription = (type, amount, currency) => {
        switch (type) {
            case 'CPC':
                return `${formatAmount(amount, currency)} за клик`;
            case 'CPM':
                return `${formatAmount(amount, currency)} за 1000 показов`;
            case 'CPA':
                return `${formatAmount(amount, currency)} за действие`;
            case 'CPL':
                return `${formatAmount(amount, currency)} за лид`;
            case 'CPI':
                return `${formatAmount(amount, currency)} за установку`;
            case 'FIXED':
                return `Фиксированная оплата: ${formatAmount(amount, currency)}`;
            default:
                return formatAmount(amount, currency);
        }
    };

    // Получение текста для типа ресурса
    const getResourceTypeText = (type) => {
        switch (type) {
            case 'WEBSITE':
                return 'Веб-сайт';
            case 'BLOG':
                return 'Блог';
            case 'MOBILE_APP':
                return 'Мобильное приложение';
            case 'SOCIAL_MEDIA':
                return 'Социальная сеть';
            default:
                return 'Другое';
        }
    };

    // Отображение индикатора загрузки
    if (loading && !resources.length && !offers.length) {
        return (
            <Box display="flex" justifyContent="center" alignItems="center" minHeight="400px">
                <CircularProgress />
            </Box>
        );
    }

    // Проверка, есть ли верифицированные ресурсы
    const hasVerifiedResources = resources.filter(r => r.isVerified).length > 0;

    return (
        <Box>
            {/* Хлебные крошки */}
            <Breadcrumbs sx={{ mb: 2 }}>
                <Link
                    color="inherit"
                    sx={{ cursor: 'pointer', display: 'flex', alignItems: 'center' }}
                    onClick={() => navigate('/integrations')}
                >
                    <ArrowBackIcon sx={{ mr: 0.5 }} fontSize="inherit" />
                    Все интеграции
                </Link>
                <Typography color="text.primary">Создание интеграции</Typography>
            </Breadcrumbs>

            {/* Заголовок */}
            <Typography variant="h4" component="h1" mb={4}>
                Создание новой интеграции
            </Typography>

            {/* Сообщение об ошибке */}
            {error && (
                <Alert severity="error" sx={{ mb: 3 }}>
                    {error}
                </Alert>
            )}

            {/* Уведомление об успешном копировании */}
            {copySuccess && (
                <Alert severity="success" sx={{ mb: 3 }}>
                    {copySuccess}
                </Alert>
            )}

            {/* Если нет верифицированных ресурсов, показываем соответствующее сообщение */}
            {!hasVerifiedResources && !integration && !loading && (
                <Alert severity="warning" sx={{ mb: 3 }}>
                    У вас нет верифицированных ресурсов. Пожалуйста, добавьте и верифицируйте ресурс прежде чем создавать интеграцию.
                    <Button
                        color="inherit"
                        size="small"
                        onClick={() => navigate('/resources')}
                        sx={{ ml: 2 }}
                    >
                        Перейти к ресурсам
                    </Button>
                </Alert>
            )}

            {/* Если интеграция успешно создана, показываем информацию о ней */}
            {integration ? (
                <Box>
                    <Alert severity="success" sx={{ mb: 3 }}>
                        Интеграция успешно создана!
                    </Alert>

                    <Paper elevation={3} sx={{ p: 3, mb: 4 }}>
                        <Box display="flex" alignItems="center" mb={2}>
                            <Typography variant="h5" component="h2">
                                {integration.adOfferTitle}
                            </Typography>
                            <Chip
                                label="Новая интеграция"
                                color="primary"
                                size="small"
                                sx={{ ml: 2 }}
                            />
                        </Box>

                        <Grid container spacing={3}>
                            <Grid item xs={12} md={6}>
                                <Typography variant="subtitle1" gutterBottom>
                                    Информация об интеграции:
                                </Typography>

                                <Box display="flex" alignItems="center" mb={1}>
                                    <WebIcon fontSize="small" color="primary" sx={{ mr: 1 }} />
                                    <Typography variant="body1">
                                        Ресурс: {integration.resourceName}
                                    </Typography>
                                </Box>

                                <Box display="flex" alignItems="center" mb={1}>
                                    <CampaignIcon fontSize="small" color="primary" sx={{ mr: 1 }} />
                                    <Typography variant="body1">
                                        Предложение: {integration.adOfferTitle}
                                    </Typography>
                                </Box>

                                <Typography color="text.secondary" variant="body2" mt={2}>
                                    Статус: {integration.status}
                                </Typography>

                                <Typography color="text.secondary" variant="body2">
                                    Активна: {integration.isActive ? 'Да' : 'Нет'}
                                </Typography>
                            </Grid>

                            <Grid item xs={12} md={6}>
                                <Typography variant="subtitle1" gutterBottom>
                                    Код интеграции:
                                </Typography>

                                <Paper
                                    variant="outlined"
                                    sx={{
                                        p: 2,
                                        mb: 2,
                                        bgcolor: 'background.default',
                                        maxHeight: 200,
                                        overflow: 'auto',
                                        fontFamily: 'monospace',
                                        fontSize: '0.875rem'
                                    }}
                                >
                                    <pre style={{ margin: 0, whiteSpace: 'pre-wrap', wordBreak: 'break-all' }}>
                                        {integration.integrationCode}
                                    </pre>
                                </Paper>

                                <Button
                                    variant="outlined"
                                    startIcon={<ContentCopyIcon />}
                                    onClick={copyIntegrationCode}
                                    fullWidth
                                >
                                    Скопировать код
                                </Button>
                            </Grid>
                        </Grid>

                        <Divider sx={{ my: 3 }} />

                        <Typography variant="h6" gutterBottom>
                            Следующие шаги:
                        </Typography>

                        <Box component="ol" sx={{ pl: 2 }}>
                            <li>
                                <Typography paragraph>
                                    Скопируйте код интеграции и разместите его на вашем ресурсе согласно инструкции.
                                </Typography>
                            </li>
                            <li>
                                <Typography paragraph>
                                    После размещения интеграция автоматически начнет отслеживать показы, клики и действия пользователей.
                                </Typography>
                            </li>
                            <li>
                                <Typography>
                                    Вы можете отслеживать статистику и доходы в разделе Статистика или на странице деталей интеграции.
                                </Typography>
                            </li>
                        </Box>

                        <Box display="flex" justifyContent="space-between" mt={4}>
                            <Button
                                variant="outlined"
                                onClick={() => navigate('/integrations')}
                            >
                                К списку интеграций
                            </Button>

                            <Button
                                variant="contained"
                                color="primary"
                                onClick={() => navigate(`/integrations/${integration.id}`)}
                            >
                                Перейти к деталям интеграции
                            </Button>
                        </Box>
                    </Paper>
                </Box>
            ) : (
                <Box>
                    {/* Стэппер для отображения шагов создания интеграции */}
                    <Stepper activeStep={activeStep} sx={{ mb: 4 }}>
                        {steps.map((label) => (
                            <Step key={label}>
                                <StepLabel>{label}</StepLabel>
                            </Step>
                        ))}
                    </Stepper>

                    {/* Шаг 1: Выбор ресурса */}
                    {activeStep === 0 && (
                        <Box>
                            <Typography variant="h5" mb={3}>
                                Выберите ресурс для размещения рекламы
                            </Typography>

                            {resources.length === 0 ? (
                                <Alert severity="info">
                                    У вас пока нет добавленных ресурсов. Сначала добавьте и верифицируйте ресурс.
                                </Alert>
                            ) : (
                                <Grid container spacing={3}>
                                    {resources.map((resource) => (
                                        <Grid item xs={12} sm={6} md={4} key={resource.id}>
                                            <Card
                                                sx={{
                                                    cursor: 'pointer',
                                                    transition: 'all 0.2s',
                                                    border: selectedResource?.id === resource.id ? 2 : 1,
                                                    borderColor: selectedResource?.id === resource.id ? 'primary.main' : 'transparent',
                                                    '&:hover': {
                                                        transform: 'translateY(-4px)',
                                                        boxShadow: 3
                                                    }
                                                }}
                                                onClick={() => handleResourceSelect(resource)}
                                            >
                                                <CardContent>
                                                    <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
                                                        <Typography variant="h6">{resource.name}</Typography>
                                                        {resource.isVerified ? (
                                                            <Tooltip title="Ресурс верифицирован">
                                                                <VerifiedIcon color="success" />
                                                            </Tooltip>
                                                        ) : (
                                                            <Tooltip title="Ресурс не верифицирован">
                                                                <ErrorOutlineIcon color="error" />
                                                            </Tooltip>
                                                        )}
                                                    </Box>

                                                    <Typography variant="body2" color="textSecondary" gutterBottom>
                                                        {getResourceTypeText(resource.type)}
                                                    </Typography>

                                                    <Typography variant="body2" noWrap>
                                                        {resource.url}
                                                    </Typography>

                                                    {!resource.isVerified && (
                                                        <Alert severity="warning" sx={{ mt: 2 }}>
                                                            Необходимо верифицировать ресурс
                                                        </Alert>
                                                    )}
                                                </CardContent>
                                            </Card>
                                        </Grid>
                                    ))}
                                </Grid>
                            )}
                        </Box>
                    )}

                    {/* Шаг 2: Выбор рекламного предложения */}
                    {activeStep === 1 && (
                        <Box>
                            <Typography variant="h5" mb={3}>
                                Выберите рекламное предложение
                            </Typography>

                            {offers.length === 0 ? (
                                <Alert severity="info">
                                    Нет доступных рекламных предложений. Пожалуйста, попробуйте позже.
                                </Alert>
                            ) : (
                                <Grid container spacing={3}>
                                    {offers.map((offer) => (
                                        <Grid item xs={12} sm={6} md={4} key={offer.id}>
                                            <Card
                                                sx={{
                                                    cursor: 'pointer',
                                                    transition: 'all 0.2s',
                                                    border: selectedOffer?.id === offer.id ? 2 : 1,
                                                    borderColor: selectedOffer?.id === offer.id ? 'primary.main' : 'transparent',
                                                    '&:hover': {
                                                        transform: 'translateY(-4px)',
                                                        boxShadow: 3
                                                    }
                                                }}
                                                onClick={() => handleOfferSelect(offer)}
                                            >
                                                {offer.imageUrl && (
                                                    <CardMedia
                                                        component="img"
                                                        height="140"
                                                        image={offer.imageUrl}
                                                        alt={offer.title}
                                                    />
                                                )}

                                                <CardContent>
                                                    <Typography variant="h6" gutterBottom>
                                                        {offer.title}
                                                    </Typography>

                                                    <Box display="flex" flexWrap="wrap" gap={1} mb={2}>
                                                        {offer.category && (
                                                            <Chip
                                                                label={offer.category}
                                                                size="small"
                                                                color="primary"
                                                                variant="outlined"
                                                            />
                                                        )}

                                                        <Chip
                                                            label={offer.payoutType}
                                                            size="small"
                                                            color="secondary"
                                                            variant="outlined"
                                                        />
                                                    </Box>

                                                    <Typography
                                                        variant="body2"
                                                        color="text.secondary"
                                                        sx={{
                                                            height: 60,
                                                            overflow: 'hidden',
                                                            textOverflow: 'ellipsis',
                                                            display: '-webkit-box',
                                                            WebkitLineClamp: 3,
                                                            WebkitBoxOrient: 'vertical',
                                                        }}
                                                    >
                                                        {offer.description}
                                                    </Typography>

                                                    <Box display="flex" alignItems="center" mt={2}>
                                                        <MonetizationOnIcon color="success" sx={{ mr: 1 }} />
                                                        <Typography variant="body2">
                                                            {getPayoutDescription(offer.payoutType, offer.payoutAmount, offer.currency)}
                                                        </Typography>
                                                    </Box>
                                                </CardContent>
                                            </Card>
                                        </Grid>
                                    ))}
                                </Grid>
                            )}
                        </Box>
                    )}

                    {/* Шаг 3: Настройка и подтверждение */}
                    {activeStep === 2 && (
                        <Box>
                            <Typography variant="h5" mb={3}>
                                Подтверждение создания интеграции
                            </Typography>

                            <Grid container spacing={4}>
                                <Grid item xs={12} md={6}>
                                    <Paper elevation={1} sx={{ p: 3, height: '100%' }}>
                                        <Typography variant="h6" gutterBottom>
                                            Ресурс
                                        </Typography>

                                        <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
                                            <Typography variant="subtitle1" fontWeight="bold">
                                                {selectedResource?.name}
                                            </Typography>

                                            <Chip
                                                label={getResourceTypeText(selectedResource?.type)}
                                                size="small"
                                                color="primary"
                                            />
                                        </Box>

                                        <Typography variant="body2" paragraph>
                                            {selectedResource?.url}
                                        </Typography>

                                        {selectedResource?.description && (
                                            <Typography variant="body2" color="text.secondary">
                                                {selectedResource?.description}
                                            </Typography>
                                        )}
                                    </Paper>
                                </Grid>

                                <Grid item xs={12} md={6}>
                                    <Paper elevation={1} sx={{ p: 3, height: '100%' }}>
                                        <Typography variant="h6" gutterBottom>
                                            Рекламное предложение
                                        </Typography>

                                        <Typography variant="subtitle1" fontWeight="bold" gutterBottom>
                                            {selectedOffer?.title}
                                        </Typography>

                                        <Typography variant="body2" paragraph>
                                            {selectedOffer?.description}
                                        </Typography>

                                        <Box display="flex" alignItems="center">
                                            <MonetizationOnIcon color="success" sx={{ mr: 1 }} />
                                            <Typography variant="body1">
                                                {getPayoutDescription(
                                                    selectedOffer?.payoutType,
                                                    selectedOffer?.payoutAmount,
                                                    selectedOffer?.currency
                                                )}
                                            </Typography>
                                        </Box>
                                    </Paper>
                                </Grid>
                            </Grid>

                            <Alert severity="info" sx={{ mt: 3 }}>
                                После создания интеграции вы получите код для размещения на вашем ресурсе.
                                Этот код будет автоматически отслеживать показы, клики и действия пользователей.
                            </Alert>
                        </Box>
                    )}

                    {/* Кнопки навигации */}
                    <Box sx={{ display: 'flex', flexDirection: 'row', pt: 4 }}>
                        <Button
                            color="inherit"
                            disabled={activeStep === 0}
                            onClick={handleBack}
                            sx={{ mr: 1 }}
                        >
                            Назад
                        </Button>
                        <Box sx={{ flex: '1 1 auto' }} />

                        <Button
                            onClick={() => navigate('/integrations')}
                            sx={{ mr: 1 }}
                        >
                            Отмена
                        </Button>

                        <Button
                            variant="contained"
                            onClick={handleNext}
                            disabled={
                                (activeStep === 0 && !selectedResource) ||
                                (activeStep === 1 && !selectedOffer) ||
                                loading
                            }
                        >
                            {activeStep === steps.length - 1 ? 'Создать интеграцию' : 'Далее'}
                            {loading && activeStep === steps.length - 1 && (
                                <CircularProgress size={24} sx={{ ml: 1 }} />
                            )}
                        </Button>
                    </Box>
                </Box>
            )}
        </Box>
    );
};

export default IntegrationCreate;