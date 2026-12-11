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
    DialogActions,
    CircularProgress,
    Alert,
    Tooltip
} from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import VisibilityIcon from '@mui/icons-material/Visibility';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import VerifiedIcon from '@mui/icons-material/Verified';
import ErrorOutlineIcon from '@mui/icons-material/ErrorOutline';
import ContentCopyIcon from '@mui/icons-material/ContentCopy';

import ResourceCreateForm from '../components/specific/ResourceCreateForm';
import { resourcesApi } from '../services/api';

const Resources = () => {
    const navigate = useNavigate();

    const [resources, setResources] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [tabValue, setTabValue] = useState(0);
    const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
    const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
    const [resourceToDelete, setResourceToDelete] = useState(null);
    const [copySuccess, setCopySuccess] = useState(null);

    const fetchResources = async () => {
        setLoading(true);
        try {
            const response = await resourcesApi.getAll();
            setResources(response.data);
            setError(null);
        } catch (err) {
            console.error('Ошибка при загрузке ресурсов:', err);
            setError('Не удалось загрузить ресурсы. Пожалуйста, попробуйте позже.');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchResources();
    }, []);

    const handleTabChange = (event, newValue) => {
        setTabValue(newValue);
    };

    const handleCreateDialogOpen = () => {
        setIsCreateDialogOpen(true);
    };

    const handleCreateDialogClose = () => {
        setIsCreateDialogOpen(false);
    };

    const handleCreateResource = async (resourceData) => {
        try {
            await resourcesApi.create(resourceData);
            fetchResources();
            handleCreateDialogClose();
        } catch (err) {
            console.error('Ошибка при создании ресурса:', err);
            setError('Не удалось создать ресурс. Пожалуйста, проверьте введенные данные.');
        }
    };

    const handleDeleteDialogOpen = (resource) => {
        setResourceToDelete(resource);
        setIsDeleteDialogOpen(true);
    };

    const handleDeleteDialogClose = () => {
        setIsDeleteDialogOpen(false);
        setResourceToDelete(null);
    };

    const handleDeleteResource = async () => {
        if (!resourceToDelete) return;

        try {
            await resourcesApi.delete(resourceToDelete.id);
            fetchResources();
            handleDeleteDialogClose();
        } catch (err) {
            console.error('Ошибка при удалении ресурса:', err);
            setError('Не удалось удалить ресурс. Пожалуйста, попробуйте позже.');
            handleDeleteDialogClose();
        }
    };

    const copyVerificationToken = (token) => {
        navigator.clipboard.writeText(token)
            .then(() => {
                setCopySuccess('Токен верификации скопирован в буфер обмена');
                setTimeout(() => setCopySuccess(null), 3000);
            })
            .catch(() => {
                setError('Не удалось скопировать токен. Пожалуйста, попробуйте вручную.');
            });
    };

    const filteredResources = tabValue === 0
        ? resources
        : tabValue === 1
            ? resources.filter(resource => resource.isVerified)
            : resources.filter(resource => !resource.isVerified);

    const getResourceTypeColor = (type) => {
        switch (type) {
            case 'WEBSITE':
                return 'primary';
            case 'BLOG':
                return 'secondary';
            case 'MOBILE_APP':
                return 'success';
            case 'SOCIAL_MEDIA':
                return 'info';
            default:
                return 'default';
        }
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

    return (
        <Box>
            <Box display="flex" justifyContent="space-between" alignItems="center" mb={4}>
                <Typography variant="h4">Мои ресурсы</Typography>
                <Button
                    variant="contained"
                    color="primary"
                    startIcon={<AddIcon />}
                    onClick={handleCreateDialogOpen}
                >
                    Добавить ресурс
                </Button>
            </Box>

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

            <Tabs
                value={tabValue}
                onChange={handleTabChange}
                indicatorColor="primary"
                textColor="primary"
                sx={{ mb: 3 }}
            >
                <Tab label="Все ресурсы" />
                <Tab label="Верифицированные" />
                <Tab label="Неверифицированные" />
            </Tabs>

            {loading ? (
                <Box display="flex" justifyContent="center" py={4}>
                    <CircularProgress />
                </Box>
            ) : filteredResources.length === 0 ? (
                <Box textAlign="center" py={4}>
                    <Typography variant="h6" color="textSecondary">
                        {tabValue === 0
                            ? 'У вас еще нет ресурсов. Добавьте свой первый ресурс!'
                            : tabValue === 1
                                ? 'У вас еще нет верифицированных ресурсов.'
                                : 'У вас нет неверифицированных ресурсов.'}
                    </Typography>
                </Box>
            ) : (
                <Grid container spacing={3}>
                    {filteredResources.map((resource) => (
                        <Grid item xs={12} sm={6} md={4} key={resource.id}>
                            <Card>
                                <CardContent>
                                    <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
                                        <Typography variant="h6" noWrap title={resource.name}>
                                            {resource.name}
                                        </Typography>

                                        <Chip
                                            label={getResourceTypeText(resource.type)}
                                            color={getResourceTypeColor(resource.type)}
                                            size="small"
                                        />
                                    </Box>

                                    <Typography variant="body2" color="textSecondary" gutterBottom>
                                        {resource.url}
                                    </Typography>

                                    <Box display="flex" alignItems="center" mb={2}>
                                        {resource.isVerified ? (
                                            <Chip
                                                icon={<VerifiedIcon />}
                                                label="Верифицирован"
                                                color="success"
                                                size="small"
                                            />
                                        ) : (
                                            <Chip
                                                icon={<ErrorOutlineIcon />}
                                                label="Не верифицирован"
                                                color="warning"
                                                size="small"
                                            />
                                        )}
                                    </Box>

                                    {!resource.isVerified && (
                                        <Box mb={2}>
                                            <Typography variant="body2" gutterBottom>
                                                Токен верификации:
                                            </Typography>
                                            <Box display="flex" alignItems="center">
                                                <Typography
                                                    variant="caption"
                                                    sx={{
                                                        width: '80%',
                                                        whiteSpace: 'nowrap',
                                                        overflow: 'hidden',
                                                        textOverflow: 'ellipsis'
                                                    }}
                                                >
                                                    {resource.verificationToken}
                                                </Typography>
                                                <Tooltip title="Скопировать токен">
                                                    <IconButton
                                                        size="small"
                                                        onClick={() => copyVerificationToken(resource.verificationToken)}
                                                    >
                                                        <ContentCopyIcon fontSize="small" />
                                                    </IconButton>
                                                </Tooltip>
                                            </Box>
                                        </Box>
                                    )}

                                    <Box display="flex" justifyContent="space-between" mt={2}>
                                        <Tooltip title="Просмотреть детали">
                                            <IconButton
                                                color="primary"
                                                onClick={() => navigate(`/resources/${resource.id}`)}
                                            >
                                                <VisibilityIcon />
                                            </IconButton>
                                        </Tooltip>

                                        <Tooltip title="Редактировать">
                                            <IconButton
                                                color="primary"
                                                onClick={() => navigate(`/resources/${resource.id}/edit`)}
                                            >
                                                <EditIcon />
                                            </IconButton>
                                        </Tooltip>

                                        <Tooltip title="Удалить">
                                            <IconButton
                                                color="error"
                                                onClick={() => handleDeleteDialogOpen(resource)}
                                            >
                                                <DeleteIcon />
                                            </IconButton>
                                        </Tooltip>
                                    </Box>
                                </CardContent>
                            </Card>
                        </Grid>
                    ))}
                </Grid>
            )}

            <Dialog
                open={isCreateDialogOpen}
                onClose={handleCreateDialogClose}
                maxWidth="md"
                fullWidth
            >
                <DialogTitle>Добавление нового ресурса</DialogTitle>
                <DialogContent>
                    <ResourceCreateForm onSubmit={handleCreateResource} />
                </DialogContent>
            </Dialog>

            <Dialog
                open={isDeleteDialogOpen}
                onClose={handleDeleteDialogClose}
            >
                <DialogTitle>Подтверждение удаления</DialogTitle>
                <DialogContent>
                    <Typography>
                        Вы действительно хотите удалить ресурс "{resourceToDelete?.name}"?
                        Это действие нельзя будет отменить.
                    </Typography>
                </DialogContent>
                <DialogActions>
                    <Button onClick={handleDeleteDialogClose}>Отмена</Button>
                    <Button onClick={handleDeleteResource} color="error">
                        Удалить
                    </Button>
                </DialogActions>
            </Dialog>
        </Box>
    );
};

export default Resources;