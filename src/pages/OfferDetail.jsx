import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link as RouterLink } from 'react-router-dom';
import {
    Box,
    Typography,
    Button,
    Card,
    CardContent,
    CardMedia,
    CardActions,
    Grid,
    Chip,
    Divider,
    CircularProgress,
    Alert,
    Link,
    Breadcrumbs,
    Dialog,
    DialogTitle,
    DialogContent,
    DialogContentText,
    DialogActions,
    Paper,
    IconButton,
    Tooltip,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableRow
} from '@mui/material';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import MonetizationOnIcon from '@mui/icons-material/MonetizationOn';
import PublicIcon from '@mui/icons-material/Public';
import CalendarTodayIcon from '@mui/icons-material/CalendarToday';
import InfoOutlinedIcon from '@mui/icons-material/InfoOutlined';
import LanguageIcon from '@mui/icons-material/Language';
import ContentCopyIcon from '@mui/icons-material/ContentCopy';

import { useAuth } from '../hooks/useAuth';
import { offersApi, resourcesApi } from '../services/api';

const OfferDetail = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const { isAdmin, isPartner } = useAuth();

    const [offer, setOffer] = useState(null);
    const [resources, setResources] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [selectedResource, setSelectedResource] = useState(null);
    const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
    const [isIntegrateDialogOpen, setIsIntegrateDialogOpen] = useState(false);
    const [copySuccess, setCopySuccess] = useState(null);

    const fetchOfferData = async () => {
        setLoading(true);
        try {
            const offerResponse = await offersApi.getById(id);
            setOffer(offerResponse.data);

            if (isAdmin || isPartner) {
            } else {
                try {
                    const resourcesResponse = await resourcesApi.getAll();
                    const verifiedResources = resourcesResponse.data.filter(r => r.isVerified);
                    setResources(verifiedResources);
                } catch (err) {
                    console.error('Ошибка при загрузке ресурсов:', err);
                }
            }

            setError(null);
        } catch (err) {
            console.error('Ошибка при загрузке данных предложения:', err);
            setError('Не удалось загрузить данные предложения. Пожалуйста, попробуйте позже.');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchOfferData();
    }, [id]);

    const formatDate = (dateString) => {
        if (!dateString) return 'Не указано';

        const date = new Date(dateString);
        return new Intl.DateTimeFormat('ru-RU', {
            day: '2-digit',
            month: '2-digit',
            year: 'numeric'
        }).format(date);
    };

    const formatAmount = (amount, currency) => {
        if (!amount) return '0';

        const formatter = new Intl.NumberFormat('ru-RU', {
            style: 'currency',
            currency: currency || 'RUB',
            minimumFractionDigits: 2
        });

        return formatter.format(amount);
    };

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

    const handleDeleteOffer = async () => {
        try {
            await offersApi.delete(id);
            navigate('/offers');
        } catch (err) {
            console.error('Ошибка при удалении предложения:', err);
            setError('Не удалось удалить предложение. Пожалуйста, попробуйте позже.');
        }
        setIsDeleteDialogOpen(false);
    };

    const handleIntegrateOffer = () => {
        if (!selectedResource) return;

        navigate('/integrations/new', {
            state: {
                resourceId: selectedResource.id,
                offerId: offer.id
            }
        });
    };

    const copyToClipboard = (text, successMessage) => {
        navigator.clipboard.writeText(text)
            .then(() => {
                setCopySuccess(successMessage);
                setTimeout(() => setCopySuccess(null), 3000);
            })
            .catch(() => {
                setError('Не удалось скопировать текст. Пожалуйста, попробуйте вручную.');
            });
    };

    if (loading) {
        return (
            <Box display="flex" justifyContent="center" alignItems="center" minHeight="300px">
                <CircularProgress />
            </Box>
        );
    }

    if (error && !offer) {
        return (
            <Box>
                <Button
                    startIcon={<ArrowBackIcon />}
                    onClick={() => navigate('/offers')}
                    sx={{ mb: 3 }}
                >
                    Назад к списку предложений
                </Button>
                <Alert severity="error">{error}</Alert>
            </Box>
        );
    }

    if (!offer) {
        return (
            <Box>
                <Button
                    startIcon={<ArrowBackIcon />}
                    onClick={() => navigate('/offers')}
                    sx={{ mb: 3 }}
                >
                    Назад к списку предложений
                </Button>
                <Alert severity="error">Предложение не найдено</Alert>
            </Box>
        );
    }

    return (
        <Box>
            <Breadcrumbs sx={{ mb: 2 }}>
                <Link
                    component={RouterLink}
                    to="/offers"
                    color="inherit"
                    sx={{ display: 'flex', alignItems: 'center' }}
                >
                    <ArrowBackIcon sx={{ mr: 0.5 }} fontSize="inherit" />
                    Все предложения
                </Link>
                <Typography color="text.primary">{offer.title}</Typography>
            </Breadcrumbs>

            {copySuccess && (
                <Alert severity="success" sx={{ mb: 2 }}>
                    {copySuccess}
                </Alert>
            )}

            {error && (
                <Alert severity="error" sx={{ mb: 2 }}>
                    {error}
                </Alert>
            )}

            <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
                <Typography variant="h4" component="h1">
                    {offer.title}
                </Typography>

                <Box>
                    {(isAdmin || isPartner) && (
                        <>
                            <Tooltip title="Редактировать">
                                <IconButton
                                    color="primary"
                                    onClick={() => navigate(`/offers/${offer.id}/edit`)}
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
                        </>
                    )}
                </Box>
            </Box>

            <Grid container spacing={3}>
                <Grid item xs={12} md={8}>
                    <Card sx={{ mb: 3 }}>
                        {offer.imageUrl && (
                            <CardMedia
                                component="img"
                                height="240"
                                image={offer.imageUrl}
                                alt={offer.title}
                            />
                        )}

                        <CardContent>
                            <Box display="flex" flexWrap="wrap" gap={1} mb={2}>
                                <Chip
                                    label={offer.category || 'Общая категория'}
                                    color="primary"
                                    variant="outlined"
                                />
                                {offer.isActive ? (
                                    <Chip label="Активное" color="success" />
                                ) : (
                                    <Chip label="Неактивное" />
                                )}
                                {offer.payoutType && (
                                    <Chip
                                        label={offer.payoutType}
                                        color="secondary"
                                        variant="outlined"
                                    />
                                )}
                            </Box>

                            <Typography variant="body1" paragraph>
                                {offer.description}
                            </Typography>

                            <Divider sx={{ my: 2 }} />

                            <Typography variant="h6" gutterBottom>
                                Информация о выплатах
                            </Typography>

                            <Box display="flex" alignItems="center" mb={2}>
                                <MonetizationOnIcon color="success" sx={{ mr: 1 }} />
                                <Typography variant="body1">
                                    {getPayoutDescription(offer.payoutType, offer.payoutAmount, offer.currency)}
                                </Typography>
                            </Box>

                            {offer.minPayoutAmount && (
                                <Typography variant="body2" color="text.secondary">
                                    Минимальная сумма вывода: {formatAmount(offer.minPayoutAmount, offer.currency)}
                                </Typography>
                            )}

                            <Divider sx={{ my: 2 }} />

                            <TableContainer component={Paper} variant="outlined" sx={{ mb: 2 }}>
                                <Table>
                                    <TableBody>
                                        <TableRow>
                                            <TableCell component="th" scope="row" width="40%">
                                                <Typography variant="subtitle2">Рекламная сеть/Партнер</Typography>
                                            </TableCell>
                                            <TableCell>
                                                <Typography>{offer.partnerName}</Typography>
                                            </TableCell>
                                        </TableRow>

                                        <TableRow>
                                            <TableCell component="th" scope="row">
                                                <Typography variant="subtitle2">ID партнера</Typography>
                                            </TableCell>
                                            <TableCell>
                                                <Typography>{offer.partnerId}</Typography>
                                            </TableCell>
                                        </TableRow>

                                        <TableRow>
                                            <TableCell component="th" scope="row">
                                                <Typography variant="subtitle2">Даты проведения</Typography>
                                            </TableCell>
                                            <TableCell>
                                                <Box display="flex" alignItems="center">
                                                    <CalendarTodayIcon fontSize="small" sx={{ mr: 1 }} />
                                                    <Typography>
                                                        {formatDate(offer.startDate)} - {formatDate(offer.endDate)}
                                                    </Typography>
                                                </Box>
                                            </TableCell>
                                        </TableRow>

                                        {offer.landingUrl && (
                                            <TableRow>
                                                <TableCell component="th" scope="row">
                                                    <Typography variant="subtitle2">Целевая страница</Typography>
                                                </TableCell>
                                                <TableCell>
                                                    <Link
                                                        href={offer.landingUrl}
                                                        target="_blank"
                                                        rel="noopener noreferrer"
                                                        sx={{ display: 'flex', alignItems: 'center' }}
                                                    >
                                                        {offer.landingUrl}
                                                        <LanguageIcon fontSize="small" sx={{ ml: 0.5 }} />
                                                    </Link>
                                                </TableCell>
                                            </TableRow>
                                        )}
                                    </TableBody>
                                </Table>
                            </TableContainer>

                            {offer.geographicRestrictions && offer.geographicRestrictions.length > 0 && (
                                <Box mb={2}>
                                    <Typography variant="subtitle2" gutterBottom>
                                        Географические ограничения
                                    </Typography>
                                    <Box display="flex" alignItems="center">
                                        <PublicIcon fontSize="small" sx={{ mr: 1 }} />
                                        <Typography>
                                            {offer.geographicRestrictions.join(', ')}
                                        </Typography>
                                    </Box>
                                </Box>
                            )}

                            {offer.targetAudience && offer.targetAudience.length > 0 && (
                                <Box mb={2}>
                                    <Typography variant="subtitle2" gutterBottom>
                                        Целевая аудитория
                                    </Typography>
                                    <Typography>
                                        {offer.targetAudience.join(', ')}
                                    </Typography>
                                </Box>
                            )}
                        </CardContent>

                        <CardActions sx={{ p: 2 }}>
                            {!isAdmin && !isPartner && (
                                <Button
                                    variant="contained"
                                    color="primary"
                                    onClick={() => setIsIntegrateDialogOpen(true)}
                                    disabled={resources.length === 0}
                                >
                                    Интегрировать
                                </Button>
                            )}

                            {resources.length === 0 && !isAdmin && !isPartner && (
                                <Typography variant="caption" color="error" sx={{ ml: 2 }}>
                                    У вас нет верифицированных ресурсов для интеграции
                                </Typography>
                            )}
                        </CardActions>
                    </Card>

                    {offer.integrationCodeTemplate && (
                        <Card>
                            <CardContent>
                                <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
                                    <Typography variant="h6">
                                        Пример кода интеграции
                                    </Typography>
                                    <Tooltip title="Скопировать код">
                                        <IconButton
                                            size="small"
                                            onClick={() => copyToClipboard(
                                                offer.integrationCodeTemplate,
                                                'Код интеграции скопирован в буфер обмена'
                                            )}
                                        >
                                            <ContentCopyIcon fontSize="small" />
                                        </IconButton>
                                    </Tooltip>
                                </Box>

                                <Paper
                                    variant="outlined"
                                    sx={{
                                        p: 2,
                                        backgroundColor: 'background.default',
                                        fontFamily: 'monospace',
                                        overflow: 'auto',
                                        maxHeight: 200
                                    }}
                                >
                                    <pre style={{ margin: 0 }}>
                                        {offer.integrationCodeTemplate}
                                    </pre>
                                </Paper>

                                <Box mt={2}>
                                    <Typography variant="body2" color="text.secondary">
                                        <InfoOutlinedIcon fontSize="small" sx={{ verticalAlign: 'middle', mr: 1 }} />
                                        При создании интеграции, код будет автоматически настроен с вашим уникальным идентификатором.
                                    </Typography>
                                </Box>
                            </CardContent>
                        </Card>
                    )}
                </Grid>

                <Grid item xs={12} md={4}>
                    <Card sx={{ mb: 3 }}>
                        <CardContent>
                            <Typography variant="h6" gutterBottom>
                                О партнере
                            </Typography>
                            <Divider sx={{ mb: 2 }} />

                            <Typography variant="body1" gutterBottom>
                                <strong>{offer.partnerName}</strong>
                            </Typography>

                            <Typography variant="body2" paragraph>
                                ID партнера: {offer.partnerId}
                            </Typography>

                            {/* TODO доп инфа о партнере */}
                        </CardContent>
                    </Card>

                    <Card>
                        <CardContent>
                            <Typography variant="h6" gutterBottom>
                                Как интегрировать это предложение
                            </Typography>
                            <Divider sx={{ mb: 2 }} />

                            <Typography variant="body2" paragraph>
                                1. Нажмите кнопку "Интегрировать" на странице предложения.
                            </Typography>

                            <Typography variant="body2" paragraph>
                                2. Выберите один из ваших верифицированных ресурсов для размещения.
                            </Typography>

                            <Typography variant="body2" paragraph>
                                3. Скопируйте сгенерированный код интеграции и разместите его на своем ресурсе.
                            </Typography>

                            <Typography variant="body2" paragraph>
                                4. Статистика и доходы будут отображаться в вашем личном кабинете.
                            </Typography>

                            <Divider sx={{ my: 2 }} />

                            <Button
                                variant="contained"
                                color="primary"
                                fullWidth
                                onClick={() => setIsIntegrateDialogOpen(true)}
                                disabled={resources.length === 0 || isAdmin || isPartner}
                            >
                                Интегрировать предложение
                            </Button>

                            {resources.length === 0 && !isAdmin && !isPartner && (
                                <Alert severity="warning" sx={{ mt: 2 }}>
                                    У вас нет верифицированных ресурсов для интеграции. Пожалуйста, сначала добавьте и верифицируйте ресурс.
                                </Alert>
                            )}

                            {(isAdmin || isPartner) && (
                                <Alert severity="info" sx={{ mt: 2 }}>
                                    Администраторы и партнеры не могут создавать интеграции. Этот функционал доступен только для обычных пользователей.
                                </Alert>
                            )}
                        </CardContent>
                    </Card>
                </Grid>
            </Grid>

            <Dialog
                open={isDeleteDialogOpen}
                onClose={() => setIsDeleteDialogOpen(false)}
            >
                <DialogTitle>Подтверждение удаления</DialogTitle>
                <DialogContent>
                    <DialogContentText>
                        Вы действительно хотите удалить предложение "{offer.title}"?
                        Это действие нельзя будет отменить.
                    </DialogContentText>
                </DialogContent>
                <DialogActions>
                    <Button onClick={() => setIsDeleteDialogOpen(false)}>Отмена</Button>
                    <Button onClick={handleDeleteOffer} color="error">
                        Удалить
                    </Button>
                </DialogActions>
            </Dialog>

            <Dialog
                open={isIntegrateDialogOpen}
                onClose={() => setIsIntegrateDialogOpen(false)}
                maxWidth="sm"
                fullWidth
            >
                <DialogTitle>Выберите ресурс для интеграции</DialogTitle>
                <DialogContent>
                    {resources.length === 0 ? (
                        <DialogContentText>
                            У вас нет верифицированных ресурсов для интеграции. Пожалуйста, сначала добавьте и верифицируйте ресурс.
                        </DialogContentText>
                    ) : (
                        <>
                            <DialogContentText>
                                Выберите один из ваших верифицированных ресурсов, на котором хотите разместить рекламное предложение.
                            </DialogContentText>

                            <Box sx={{ mt: 2 }}>
                                {resources.map((resource) => (
                                    <Paper
                                        key={resource.id}
                                        variant="outlined"
                                        sx={{
                                            p: 2,
                                            mb: 1,
                                            cursor: 'pointer',
                                            border: selectedResource?.id === resource.id ? 2 : 1,
                                            borderColor: selectedResource?.id === resource.id ? 'primary.main' : 'divider'
                                        }}
                                        onClick={() => setSelectedResource(resource)}
                                    >
                                        <Box display="flex" justifyContent="space-between" alignItems="center">
                                            <Box>
                                                <Typography variant="subtitle1">
                                                    {resource.name}
                                                </Typography>
                                                <Typography variant="body2" color="text.secondary">
                                                    {resource.url}
                                                </Typography>
                                            </Box>
                                            <Chip
                                                label={resource.type}
                                                size="small"
                                                color="primary"
                                                variant="outlined"
                                            />
                                        </Box>
                                    </Paper>
                                ))}
                            </Box>
                        </>
                    )}
                </DialogContent>
                <DialogActions>
                    <Button onClick={() => setIsIntegrateDialogOpen(false)}>Отмена</Button>
                    <Button
                        onClick={handleIntegrateOffer}
                        color="primary"
                        variant="contained"
                        disabled={!selectedResource}
                    >
                        Интегрировать
                    </Button>
                </DialogActions>
            </Dialog>
        </Box>
    );
};

export default OfferDetail;