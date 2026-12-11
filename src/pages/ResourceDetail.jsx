import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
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
    Link,
    Breadcrumbs
} from '@mui/material';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import VerifiedIcon from '@mui/icons-material/Verified';
import ErrorOutlineIcon from '@mui/icons-material/ErrorOutline';
import ContentCopyIcon from '@mui/icons-material/ContentCopy';
import InfoOutlinedIcon from '@mui/icons-material/InfoOutlined';
import CheckCircleOutlineIcon from '@mui/icons-material/CheckCircleOutline';
import LanguageIcon from '@mui/icons-material/Language';
import CategoryIcon from '@mui/icons-material/Category';
import GroupIcon from '@mui/icons-material/Group';
import PublicIcon from '@mui/icons-material/Public';

import ResourceCreateForm from '../components/specific/ResourceCreateForm';
import { resourcesApi, integrationsApi } from '../services/api';

const ResourceDetail = () => {
    const { id } = useParams();
    const navigate = useNavigate();

    // Состояния
    const [resource, setResource] = useState(null);
    const [integrations, setIntegrations] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
    const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
    const [isVerifyDialogOpen, setIsVerifyDialogOpen] = useState(false);
    const [copySuccess, setCopySuccess] = useState(null);

    const fetchResourceData = async () => {
        setLoading(true);
        try {
            const [resourceResponse, integrationsResponse] = await Promise.all([
                resourcesApi.getById(id),
                integrationsApi.getByResource(id)
            ]);

            setResource(resourceResponse.data);
            setIntegrations(integrationsResponse.data);
            setError(null);
        } catch (err) {
            console.error('Ошибка при загрузке данных ресурса:', err);
            setError('Не удалось загрузить данные ресурса. Пожалуйста, попробуйте позже.');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchResourceData();
    }, [id]);

    const handleDeleteResource = async () => {
        try {
            await resourcesApi.delete(id);
            navigate('/resources');
        } catch (err) {
            console.error('Ошибка при удалении ресурса:', err);
            setError('Не удалось удалить ресурс. Пожалуйста, попробуйте позже.');
        }
        setIsDeleteDialogOpen(false);
    };

    const handleUpdateResource = async (data) => {
        try {
            await resourcesApi.update(id, data);
            fetchResourceData();
            setIsEditDialogOpen(false);
        } catch (err) {
            console.error('Ошибка при обновлении ресурса:', err);
            throw err;
        }
    };

    const copyVerificationToken = () => {
        if (!resource?.verificationToken) return;

        navigator.clipboard.writeText(resource.verificationToken)
            .then(() => {
                setCopySuccess('Токен верификации скопирован в буфер обмена');
                setTimeout(() => setCopySuccess(null), 3000);
            })
            .catch(() => {
                setError('Не удалось скопировать токен. Пожалуйста, попробуйте вручную.');
            });
    };

    const copyVerificationUrl = () => {
        if (!resource?.id || !resource?.verificationToken) return;

        const verificationUrl = `${window.location.origin}/api/resources/${resource.id}/verify?token=${resource.verificationToken}`;

        navigator.clipboard.writeText(verificationUrl)
            .then(() => {
                setCopySuccess('URL верификации скопирован в буфер обмена');
                setTimeout(() => setCopySuccess(null), 3000);
            })
            .catch(() => {
                setError('Не удалось скопировать URL. Пожалуйста, попробуйте вручную.');
            });
    };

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

    if (loading) {
        return (
            <Box display="flex" justifyContent="center" alignItems="center" minHeight="300px">
                <CircularProgress />
            </Box>
        );
    }

    if (error && !resource) {
        return (
            <Box>
                <Button
                    startIcon={<ArrowBackIcon />}
                    onClick={() => navigate('/resources')}
                    sx={{ mb: 3 }}
                >
                    Назад к списку ресурсов
                </Button>
                <Alert severity="error">{error}</Alert>
            </Box>
        );
    }

    if (!resource) {
        return (
            <Box>
                <Button
                    startIcon={<ArrowBackIcon />}
                    onClick={() => navigate('/resources')}
                    sx={{ mb: 3 }}
                >
                    Назад к списку ресурсов
                </Button>
                <Alert severity="error">Ресурс не найден</Alert>
            </Box>
        );
    }

    return (
        <Box>
            <Breadcrumbs sx={{ mb: 2 }}>
                <Link
                    color="inherit"
                    sx={{ cursor: 'pointer', display: 'flex', alignItems: 'center' }}
                    onClick={() => navigate('/resources')}
                >
                    <ArrowBackIcon sx={{ mr: 0.5 }} fontSize="inherit" />
                    Все ресурсы
                </Link>
                <Typography color="text.primary">{resource.name}</Typography>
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
                <Box display="flex" alignItems="center">
                    <Typography variant="h4" component="h1">
                        {resource.name}
                    </Typography>
                    {resource.isVerified ? (
                        <Tooltip title="Ресурс верифицирован">
                            <VerifiedIcon color="success" sx={{ ml: 1 }} />
                        </Tooltip>
                    ) : (
                        <Tooltip title="Ресурс не верифицирован">
                            <ErrorOutlineIcon color="warning" sx={{ ml: 1 }} />
                        </Tooltip>
                    )}
                </Box>

                <Box>
                    <Tooltip title="Редактировать">
                        <IconButton
                            color="primary"
                            onClick={() => setIsEditDialogOpen(true)}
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

            <Grid container spacing={3}>
                <Grid item xs={12} md={8}>
                    <Card sx={{ mb: 3 }}>
                        <CardContent>
                            <Typography variant="h6" gutterBottom>
                                Основная информация
                            </Typography>
                            <Divider sx={{ mb: 2 }} />

                            <Grid container spacing={2}>
                                <Grid item xs={12} sm={4}>
                                    <Typography variant="subtitle2" color="textSecondary">
                                        Тип ресурса
                                    </Typography>
                                    <Typography variant="body1">
                                        {getResourceTypeText(resource.type)}
                                    </Typography>
                                </Grid>

                                <Grid item xs={12} sm={8}>
                                    <Typography variant="subtitle2" color="textSecondary">
                                        URL
                                    </Typography>
                                    <Link
                                        href={resource.url}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        sx={{ display: 'flex', alignItems: 'center' }}
                                    >
                                        {resource.url}
                                        <LanguageIcon fontSize="small" sx={{ ml: 0.5 }} />
                                    </Link>
                                </Grid>

                                {resource.description && (
                                    <Grid item xs={12}>
                                        <Typography variant="subtitle2" color="textSecondary">
                                            Описание
                                        </Typography>
                                        <Typography variant="body1">
                                            {resource.description}
                                        </Typography>
                                    </Grid>
                                )}

                                {resource.monthlyVisitors && (
                                    <Grid item xs={12} sm={4}>
                                        <Typography variant="subtitle2" color="textSecondary">
                                            Ежемесячных посетителей
                                        </Typography>
                                        <Box display="flex" alignItems="center">
                                            <GroupIcon fontSize="small" sx={{ mr: 0.5 }} />
                                            <Typography variant="body1">
                                                {new Intl.NumberFormat('ru-RU').format(resource.monthlyVisitors)}
                                            </Typography>
                                        </Box>
                                    </Grid>
                                )}

                                {resource.primaryLanguage && (
                                    <Grid item xs={12} sm={4}>
                                        <Typography variant="subtitle2" color="textSecondary">
                                            Основной язык
                                        </Typography>
                                        <Typography variant="body1">
                                            {resource.primaryLanguage.toUpperCase()}
                                        </Typography>
                                    </Grid>
                                )}

                                {resource.primaryCountry && (
                                    <Grid item xs={12} sm={4}>
                                        <Typography variant="subtitle2" color="textSecondary">
                                            Основная страна
                                        </Typography>
                                        <Box display="flex" alignItems="center">
                                            <PublicIcon fontSize="small" sx={{ mr: 0.5 }} />
                                            <Typography variant="body1">
                                                {resource.primaryCountry}
                                            </Typography>
                                        </Box>
                                    </Grid>
                                )}

                                {resource.contentCategories && resource.contentCategories.length > 0 && (
                                    <Grid item xs={12}>
                                        <Typography variant="subtitle2" color="textSecondary" sx={{ mb: 1 }}>
                                            Категории контента
                                        </Typography>
                                        <Box display="flex" flexWrap="wrap" gap={1}>
                                            {resource.contentCategories.map((category) => (
                                                <Chip
                                                    key={category}
                                                    label={category}
                                                    size="small"
                                                    icon={<CategoryIcon />}
                                                />
                                            ))}
                                        </Box>
                                    </Grid>
                                )}

                                <Grid item xs={12} sm={6}>
                                    <Typography variant="subtitle2" color="textSecondary">
                                        Дата создания
                                    </Typography>
                                    <Typography variant="body1">
                                        {formatDate(resource.createdAt)}
                                    </Typography>
                                </Grid>
                            </Grid>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardContent>
                            <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
                                <Typography variant="h6">
                                    Интеграции
                                </Typography>
                                <Button
                                    variant="outlined"
                                    onClick={() => navigate('/integrations')}
                                >
                                    Все интеграции
                                </Button>
                            </Box>
                            <Divider sx={{ mb: 2 }} />

                            {integrations.length === 0 ? (
                                <Box textAlign="center" py={3}>
                                    <InfoOutlinedIcon color="action" sx={{ fontSize: 48, mb: 2 }} />
                                    <Typography variant="body1" color="textSecondary">
                                        У этого ресурса еще нет интеграций
                                    </Typography>
                                    <Button
                                        variant="contained"
                                        color="primary"
                                        onClick={() => navigate('/integrations/new')}
                                        sx={{ mt: 2 }}
                                    >
                                        Добавить интеграцию
                                    </Button>
                                </Box>
                            ) : (
                                <Box>
                                    {integrations.map((integration) => (
                                        <Paper
                                            key={integration.id}
                                            elevation={0}
                                            sx={{
                                                p: 2,
                                                mb: 2,
                                                border: 1,
                                                borderColor: 'divider',
                                                borderRadius: 1
                                            }}
                                        >
                                            <Grid container spacing={2} alignItems="center">
                                                <Grid item xs={12} sm={6}>
                                                    <Typography variant="subtitle1">
                                                        {integration.adOfferTitle}
                                                    </Typography>
                                                    <Typography variant="body2" color="textSecondary">
                                                        Статус: {integration.status}
                                                    </Typography>
                                                </Grid>
                                                <Grid item xs={12} sm={3}>
                                                    <Chip
                                                        label={integration.isActive ? "Активна" : "Не активна"}
                                                        color={integration.isActive ? "success" : "default"}
                                                        size="small"
                                                    />
                                                </Grid>
                                                <Grid item xs={12} sm={3} sx={{ textAlign: 'right' }}>
                                                    <Button
                                                        variant="outlined"
                                                        size="small"
                                                        onClick={() => navigate(`/integrations/${integration.id}`)}
                                                    >
                                                        Подробнее
                                                    </Button>
                                                </Grid>
                                            </Grid>
                                        </Paper>
                                    ))}
                                </Box>
                            )}
                        </CardContent>
                    </Card>
                </Grid>

                <Grid item xs={12} md={4}>
                    <Card sx={{ mb: 3 }}>
                        <CardContent>
                            <Typography variant="h6" gutterBottom>
                                Статус верификации
                            </Typography>
                            <Divider sx={{ mb: 2 }} />

                            {resource.isVerified ? (
                                <Box textAlign="center" py={2}>
                                    <CheckCircleOutlineIcon color="success" sx={{ fontSize: 64, mb: 2 }} />
                                    <Typography variant="h6" color="success.main">
                                        Ресурс верифицирован
                                    </Typography>
                                    <Typography variant="body2" color="textSecondary" sx={{ mt: 1 }}>
                                        Вы можете добавлять интеграции рекламных предложений
                                    </Typography>
                                </Box>
                            ) : (
                                <Box>
                                    <Typography variant="body1" paragraph>
                                        Для использования ресурса необходимо подтвердить, что вы являетесь его владельцем.
                                    </Typography>

                                    <Typography variant="subtitle2" gutterBottom>
                                        Токен верификации:
                                    </Typography>
                                    <Box
                                        sx={{
                                            display: 'flex',
                                            alignItems: 'center',
                                            bgcolor: 'background.default',
                                            p: 1,
                                            borderRadius: 1,
                                            mb: 2
                                        }}
                                    >
                                        <Typography
                                            variant="body2"
                                            sx={{
                                                fontFamily: 'monospace',
                                                flexGrow: 1,
                                                overflow: 'hidden',
                                                textOverflow: 'ellipsis'
                                            }}
                                        >
                                            {resource.verificationToken}
                                        </Typography>
                                        <Tooltip title="Скопировать токен">
                                            <IconButton
                                                size="small"
                                                onClick={copyVerificationToken}
                                            >
                                                <ContentCopyIcon fontSize="small" />
                                            </IconButton>
                                        </Tooltip>
                                    </Box>

                                    <Button
                                        variant="outlined"
                                        fullWidth
                                        onClick={() => setIsVerifyDialogOpen(true)}
                                        sx={{ mb: 2 }}
                                    >
                                        Инструкция по верификации
                                    </Button>

                                    <Button
                                        variant="contained"
                                        fullWidth
                                        color="primary"
                                        onClick={copyVerificationUrl}
                                    >
                                        Скопировать URL верификации
                                    </Button>
                                </Box>
                            )}
                        </CardContent>
                    </Card>

                    <Card>
                        <CardContent>
                            <Typography variant="h6" gutterBottom>
                                Действия
                            </Typography>
                            <Divider sx={{ mb: 2 }} />

                            <Box display="flex" flexDirection="column" gap={2}>
                                <Button
                                    variant="outlined"
                                    fullWidth
                                    onClick={() => navigate(`/statistics/resource/${resource.id}`)}
                                >
                                    Статистика ресурса
                                </Button>

                                <Button
                                    variant="outlined"
                                    fullWidth
                                    onClick={() => navigate('/integrations/new', { state: { resourceId: resource.id } })}
                                    disabled={!resource.isVerified}
                                >
                                    Добавить интеграцию
                                </Button>
                            </Box>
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
                        Вы действительно хотите удалить ресурс "{resource.name}"?
                        Это действие приведет к удалению всех связанных интеграций и статистики.
                        Это действие нельзя будет отменить.
                    </DialogContentText>
                </DialogContent>
                <DialogActions>
                    <Button onClick={() => setIsDeleteDialogOpen(false)}>Отмена</Button>
                    <Button onClick={handleDeleteResource} color="error">
                        Удалить
                    </Button>
                </DialogActions>
            </Dialog>

            <Dialog
                open={isEditDialogOpen}
                onClose={() => setIsEditDialogOpen(false)}
                maxWidth="md"
                fullWidth
            >
                <DialogTitle>Редактирование ресурса</DialogTitle>
                <DialogContent>
                    <ResourceCreateForm
                        initialData={resource}
                        onSubmit={handleUpdateResource}
                        isEditing
                    />
                </DialogContent>
            </Dialog>

            <Dialog
                open={isVerifyDialogOpen}
                onClose={() => setIsVerifyDialogOpen(false)}
                maxWidth="md"
            >
                <DialogTitle>Инструкция по верификации ресурса</DialogTitle>
                <DialogContent>
                    <DialogContentText component="div">
                        <Typography variant="body1" paragraph>
                            Для верификации ресурса необходимо подтвердить, что вы являетесь его владельцем.
                            Вы можете выбрать один из следующих способов:
                        </Typography>

                        <Typography variant="h6" gutterBottom>
                            Способ 1: HTTP-запрос к URL верификации
                        </Typography>
                        <Typography variant="body1" paragraph>
                            Сделайте HTTP-запрос к URL верификации с вашего сервера:
                        </Typography>
                        <Box
                            sx={{
                                bgcolor: 'background.default',
                                p: 2,
                                borderRadius: 1,
                                fontFamily: 'monospace',
                                mb: 2,
                                overflowX: 'auto'
                            }}
                        >
                            GET {`${window.location.origin}/api/resources/${resource.id}/verify?token=${resource.verificationToken}`}
                        </Box>

                        <Typography variant="h6" gutterBottom>
                            Способ 2: Разместите HTML-элемент на странице
                        </Typography>
                        <Typography variant="body1" paragraph>
                            Добавьте следующий HTML-код в head-секцию вашего сайта:
                        </Typography>
                        <Box
                            sx={{
                                bgcolor: 'background.default',
                                p: 2,
                                borderRadius: 1,
                                fontFamily: 'monospace',
                                mb: 2,
                                overflowX: 'auto'
                            }}
                        >
                            {`<meta name="starkad-verification" content="${resource.verificationToken}" />`}
                        </Box>

                        <Typography variant="h6" gutterBottom>
                            Способ 3: Создайте файл верификации
                        </Typography>
                        <Typography variant="body1" paragraph>
                            Создайте файл с именем starkad-verify.txt в корневой директории вашего сайта со следующим содержимым:
                        </Typography>
                        <Box
                            sx={{
                                bgcolor: 'background.default',
                                p: 2,
                                borderRadius: 1,
                                fontFamily: 'monospace',
                                mb: 2,
                                overflowX: 'auto'
                            }}
                        >
                            {resource.verificationToken}
                        </Box>

                        <Typography variant="body1" sx={{ mt: 2 }}>
                            После выполнения одного из способов, нажмите кнопку "Скопировать URL верификации" и выполните запрос
                            к этому URL для завершения процесса верификации.
                        </Typography>
                    </DialogContentText>
                </DialogContent>
                <DialogActions>
                    <Button onClick={() => setIsVerifyDialogOpen(false)}>Закрыть</Button>
                    <Button onClick={copyVerificationUrl} variant="contained" color="primary">
                        Скопировать URL верификации
                    </Button>
                </DialogActions>
            </Dialog>
        </Box>
    );
};

export default ResourceDetail;