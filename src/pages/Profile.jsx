import { useState, useEffect } from 'react';
import {
    Box,
    Typography,
    Card,
    CardContent,
    CardHeader,
    Grid,
    TextField,
    Button,
    Divider,
    Avatar,
    Paper,
    Alert,
    CircularProgress,
    Tabs,
    Tab,
    Switch,
    FormControlLabel,
    IconButton,
    InputAdornment,
    Tooltip
} from '@mui/material';
import SaveIcon from '@mui/icons-material/Save';
import EditIcon from '@mui/icons-material/Edit';
import VisibilityIcon from '@mui/icons-material/Visibility';
import VisibilityOffIcon from '@mui/icons-material/VisibilityOff';
import NotificationsIcon from '@mui/icons-material/Notifications';
import SecurityIcon from '@mui/icons-material/Security';
import PersonIcon from '@mui/icons-material/Person';
import LockIcon from '@mui/icons-material/Lock';

import { useAuth } from '../hooks/useAuth';
import { usersApi } from '../services/api';

// Компонент для отображения вкладок
function TabPanel(props) {
    const { children, value, index, ...other } = props;

    return (
        <div
            role="tabpanel"
            hidden={value !== index}
            id={`profile-tabpanel-${index}`}
            aria-labelledby={`profile-tab-${index}`}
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

const Profile = () => {
    const { user, logout } = useAuth();
    const [tabValue, setTabValue] = useState(0);

    // Состояния для данных пользователя
    const [profileData, setProfileData] = useState({
        firstName: '',
        lastName: '',
        email: '',
        companyName: '',
        phoneNumber: ''
    });

    // Состояние для данных пароля
    const [passwordData, setPasswordData] = useState({
        currentPassword: '',
        newPassword: '',
        confirmPassword: ''
    });

    // Состояния для настроек уведомлений
    const [notificationSettings, setNotificationSettings] = useState({
        emailNotifications: true,
        paymentNotifications: true,
        integrationNotifications: true,
        offerNotifications: true,
        marketingNotifications: false
    });

    // Служебные состояния
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState(null);
    const [success, setSuccess] = useState(null);
    const [showCurrentPassword, setShowCurrentPassword] = useState(false);
    const [showNewPassword, setShowNewPassword] = useState(false);
    const [isEditing, setIsEditing] = useState(false);

    // Загружаем данные профиля при монтировании компонента
    useEffect(() => {
        const fetchProfileData = async () => {
            setLoading(true);
            try {
                const response = await usersApi.getProfile();
                setProfileData({
                    firstName: response.data.firstName || '',
                    lastName: response.data.lastName || '',
                    email: response.data.email || '',
                    companyName: response.data.companyName || '',
                    phoneNumber: response.data.phoneNumber || ''
                });
                setError(null);
            } catch (err) {
                console.error('Ошибка при загрузке профиля:', err);
                setError('Не удалось загрузить данные профиля. Пожалуйста, попробуйте позже.');
            } finally {
                setLoading(false);
            }
        };

        fetchProfileData();
    }, []);

    // Обработчик изменения вкладки
    const handleTabChange = (event, newValue) => {
        setTabValue(newValue);
    };

    // Обработчик изменения полей профиля
    const handleProfileChange = (field, value) => {
        setProfileData(prev => ({
            ...prev,
            [field]: value
        }));
    };

    // Обработчик изменения полей пароля
    const handlePasswordChange = (field, value) => {
        setPasswordData(prev => ({
            ...prev,
            [field]: value
        }));
    };

    // Обработчик изменения настроек уведомлений
    const handleNotificationChange = (setting) => {
        setNotificationSettings(prev => ({
            ...prev,
            [setting]: !prev[setting]
        }));
    };

    // Обработчик сохранения профиля
    const handleSaveProfile = async () => {
        setSaving(true);
        setError(null);
        setSuccess(null);

        try {
            await usersApi.updateProfile({
                firstName: profileData.firstName,
                lastName: profileData.lastName,
                companyName: profileData.companyName,
                phoneNumber: profileData.phoneNumber
            });
            setSuccess('Данные профиля успешно обновлены');
            setIsEditing(false);
        } catch (err) {
            console.error('Ошибка при обновлении профиля:', err);
            setError('Не удалось обновить профиль. Пожалуйста, проверьте введенные данные.');
        } finally {
            setSaving(false);
        }
    };

    // Обработчик изменения пароля
    const handleChangePassword = async () => {
        // Валидация паролей
        if (passwordData.newPassword !== passwordData.confirmPassword) {
            setError('Новый пароль и подтверждение не совпадают');
            return;
        }

        if (passwordData.newPassword.length < 8) {
            setError('Новый пароль должен содержать минимум 8 символов');
            return;
        }

        setSaving(true);
        setError(null);
        setSuccess(null);

        try {
            // В реальном приложении здесь будет API запрос для изменения пароля
            // await usersApi.changePassword(passwordData);
            await new Promise(resolve => setTimeout(resolve, 1000)); // Симуляция запроса

            setSuccess('Пароль успешно изменен');
            setPasswordData({
                currentPassword: '',
                newPassword: '',
                confirmPassword: ''
            });
        } catch (err) {
            console.error('Ошибка при изменении пароля:', err);
            setError('Не удалось изменить пароль. Пожалуйста, проверьте текущий пароль.');
        } finally {
            setSaving(false);
        }
    };

    // Обработчик сохранения настроек уведомлений
    const handleSaveNotifications = async () => {
        setSaving(true);
        setError(null);
        setSuccess(null);

        try {
            // В реальном приложении здесь будет API запрос для сохранения настроек уведомлений
            // await usersApi.updateNotificationSettings(notificationSettings);
            await new Promise(resolve => setTimeout(resolve, 1000)); // Симуляция запроса

            setSuccess('Настройки уведомлений успешно сохранены');
        } catch (err) {
            console.error('Ошибка при сохранении настроек уведомлений:', err);
            setError('Не удалось сохранить настройки уведомлений. Пожалуйста, попробуйте позже.');
        } finally {
            setSaving(false);
        }
    };

    if (loading) {
        return (
            <Box display="flex" justifyContent="center" alignItems="center" minHeight="400px">
                <CircularProgress />
            </Box>
        );
    }

    // Получаем инициалы пользователя для аватара
    const getInitials = () => {
        let initials = '';
        if (profileData.firstName) {
            initials += profileData.firstName.charAt(0).toUpperCase();
        }
        if (profileData.lastName) {
            initials += profileData.lastName.charAt(0).toUpperCase();
        }
        if (!initials && profileData.email) {
            initials = profileData.email.charAt(0).toUpperCase();
        }
        return initials || '?';
    };

    return (
        <Box>
            <Typography variant="h4" gutterBottom>
                Профиль пользователя
            </Typography>

            {error && (
                <Alert severity="error" sx={{ mb: 3 }}>
                    {error}
                </Alert>
            )}

            {success && (
                <Alert severity="success" sx={{ mb: 3 }}>
                    {success}
                </Alert>
            )}

            <Grid container spacing={3} sx={{ mb: 3 }}>
                <Grid item xs={12} md={4}>
                    <Card>
                        <CardContent sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', p: 4 }}>
                            <Avatar
                                sx={{
                                    width: 96,
                                    height: 96,
                                    fontSize: 36,
                                    bgcolor: 'primary.main',
                                    mb: 2
                                }}
                            >
                                {getInitials()}
                            </Avatar>
                            <Typography variant="h5" gutterBottom>
                                {profileData.firstName} {profileData.lastName}
                            </Typography>
                            <Typography variant="body1" color="textSecondary" gutterBottom>
                                {profileData.email}
                            </Typography>
                            {profileData.companyName && (
                                <Typography variant="body2" color="textSecondary">
                                    {profileData.companyName}
                                </Typography>
                            )}
                            <Button
                                variant="outlined"
                                color="primary"
                                onClick={logout}
                                sx={{ mt: 3 }}
                            >
                                Выйти из аккаунта
                            </Button>
                        </CardContent>
                    </Card>
                </Grid>

                <Grid item xs={12} md={8}>
                    <Paper sx={{ mb: 3 }}>
                        <Tabs
                            value={tabValue}
                            onChange={handleTabChange}
                            indicatorColor="primary"
                            textColor="primary"
                            variant="fullWidth"
                        >
                            <Tab icon={<PersonIcon />} label="Личные данные" />
                            <Tab icon={<LockIcon />} label="Безопасность" />
                            <Tab icon={<NotificationsIcon />} label="Уведомления" />
                        </Tabs>

                        <TabPanel value={tabValue} index={0}>
                            <Box>
                                <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
                                    <Typography variant="h6">
                                        Личная информация
                                    </Typography>
                                    <Button
                                        startIcon={isEditing ? <SaveIcon /> : <EditIcon />}
                                        variant={isEditing ? "contained" : "outlined"}
                                        color="primary"
                                        onClick={isEditing ? handleSaveProfile : () => setIsEditing(true)}
                                        disabled={saving}
                                    >
                                        {saving ? <CircularProgress size={24} /> : (isEditing ? "Сохранить" : "Редактировать")}
                                    </Button>
                                </Box>

                                <Grid container spacing={3}>
                                    <Grid item xs={12} sm={6}>
                                        <TextField
                                            fullWidth
                                            label="Имя"
                                            value={profileData.firstName}
                                            onChange={(e) => handleProfileChange('firstName', e.target.value)}
                                            disabled={!isEditing || saving}
                                        />
                                    </Grid>
                                    <Grid item xs={12} sm={6}>
                                        <TextField
                                            fullWidth
                                            label="Фамилия"
                                            value={profileData.lastName}
                                            onChange={(e) => handleProfileChange('lastName', e.target.value)}
                                            disabled={!isEditing || saving}
                                        />
                                    </Grid>
                                    <Grid item xs={12}>
                                        <TextField
                                            fullWidth
                                            label="Email"
                                            value={profileData.email}
                                            disabled={true}
                                            helperText="Email нельзя изменить. Это ваш логин для входа в систему."
                                        />
                                    </Grid>
                                    <Grid item xs={12} sm={6}>
                                        <TextField
                                            fullWidth
                                            label="Компания"
                                            value={profileData.companyName}
                                            onChange={(e) => handleProfileChange('companyName', e.target.value)}
                                            disabled={!isEditing || saving}
                                        />
                                    </Grid>
                                    <Grid item xs={12} sm={6}>
                                        <TextField
                                            fullWidth
                                            label="Телефон"
                                            value={profileData.phoneNumber}
                                            onChange={(e) => handleProfileChange('phoneNumber', e.target.value)}
                                            disabled={!isEditing || saving}
                                        />
                                    </Grid>
                                </Grid>
                            </Box>
                        </TabPanel>

                        <TabPanel value={tabValue} index={1}>
                            <Box>
                                <Typography variant="h6" gutterBottom>
                                    Изменение пароля
                                </Typography>

                                <Grid container spacing={3}>
                                    <Grid item xs={12}>
                                        <TextField
                                            fullWidth
                                            label="Текущий пароль"
                                            type={showCurrentPassword ? 'text' : 'password'}
                                            value={passwordData.currentPassword}
                                            onChange={(e) => handlePasswordChange('currentPassword', e.target.value)}
                                            disabled={saving}
                                            InputProps={{
                                                endAdornment: (
                                                    <InputAdornment position="end">
                                                        <IconButton
                                                            onClick={() => setShowCurrentPassword(!showCurrentPassword)}
                                                            edge="end"
                                                        >
                                                            {showCurrentPassword ? <VisibilityOffIcon /> : <VisibilityIcon />}
                                                        </IconButton>
                                                    </InputAdornment>
                                                ),
                                            }}
                                        />
                                    </Grid>
                                    <Grid item xs={12}>
                                        <TextField
                                            fullWidth
                                            label="Новый пароль"
                                            type={showNewPassword ? 'text' : 'password'}
                                            value={passwordData.newPassword}
                                            onChange={(e) => handlePasswordChange('newPassword', e.target.value)}
                                            disabled={saving}
                                            helperText="Пароль должен содержать минимум 8 символов"
                                            InputProps={{
                                                endAdornment: (
                                                    <InputAdornment position="end">
                                                        <IconButton
                                                            onClick={() => setShowNewPassword(!showNewPassword)}
                                                            edge="end"
                                                        >
                                                            {showNewPassword ? <VisibilityOffIcon /> : <VisibilityIcon />}
                                                        </IconButton>
                                                    </InputAdornment>
                                                ),
                                            }}
                                        />
                                    </Grid>
                                    <Grid item xs={12}>
                                        <TextField
                                            fullWidth
                                            label="Подтверждение пароля"
                                            type={showNewPassword ? 'text' : 'password'}
                                            value={passwordData.confirmPassword}
                                            onChange={(e) => handlePasswordChange('confirmPassword', e.target.value)}
                                            disabled={saving}
                                            error={passwordData.newPassword !== passwordData.confirmPassword && passwordData.confirmPassword !== ''}
                                            helperText={
                                                passwordData.newPassword !== passwordData.confirmPassword && passwordData.confirmPassword !== ''
                                                    ? "Пароли не совпадают"
                                                    : ""
                                            }
                                        />
                                    </Grid>
                                </Grid>

                                <Box mt={3} display="flex" justifyContent="flex-end">
                                    <Button
                                        variant="contained"
                                        color="primary"
                                        onClick={handleChangePassword}
                                        disabled={
                                            saving ||
                                            !passwordData.currentPassword ||
                                            !passwordData.newPassword ||
                                            !passwordData.confirmPassword ||
                                            passwordData.newPassword !== passwordData.confirmPassword
                                        }
                                    >
                                        {saving ? <CircularProgress size={24} /> : "Изменить пароль"}
                                    </Button>
                                </Box>
                            </Box>
                        </TabPanel>

                        <TabPanel value={tabValue} index={2}>
                            <Box>
                                <Typography variant="h6" gutterBottom>
                                    Настройки уведомлений
                                </Typography>

                                <Typography variant="body2" color="textSecondary" paragraph>
                                    Выберите типы уведомлений, которые вы хотите получать
                                </Typography>

                                <Paper variant="outlined" sx={{ p: 2, mb: 3 }}>
                                    <FormControlLabel
                                        control={
                                            <Switch
                                                checked={notificationSettings.emailNotifications}
                                                onChange={() => handleNotificationChange('emailNotifications')}
                                                color="primary"
                                                disabled={saving}
                                            />
                                        }
                                        label="Включить email-уведомления"
                                    />
                                </Paper>

                                <Divider sx={{ my: 2 }} />

                                <Typography variant="subtitle1" gutterBottom>
                                    Типы уведомлений
                                </Typography>

                                <Grid container spacing={2}>
                                    <Grid item xs={12}>
                                        <FormControlLabel
                                            control={
                                                <Switch
                                                    checked={notificationSettings.paymentNotifications}
                                                    onChange={() => handleNotificationChange('paymentNotifications')}
                                                    color="primary"
                                                    disabled={saving || !notificationSettings.emailNotifications}
                                                />
                                            }
                                            label="Финансовые операции (начисления, выводы средств)"
                                        />
                                    </Grid>
                                    <Grid item xs={12}>
                                        <FormControlLabel
                                            control={
                                                <Switch
                                                    checked={notificationSettings.integrationNotifications}
                                                    onChange={() => handleNotificationChange('integrationNotifications')}
                                                    color="primary"
                                                    disabled={saving || !notificationSettings.emailNotifications}
                                                />
                                            }
                                            label="Статус интеграций"
                                        />
                                    </Grid>
                                    <Grid item xs={12}>
                                        <FormControlLabel
                                            control={
                                                <Switch
                                                    checked={notificationSettings.offerNotifications}
                                                    onChange={() => handleNotificationChange('offerNotifications')}
                                                    color="primary"
                                                    disabled={saving || !notificationSettings.emailNotifications}
                                                />
                                            }
                                            label="Новые рекламные предложения"
                                        />
                                    </Grid>
                                    <Grid item xs={12}>
                                        <FormControlLabel
                                            control={
                                                <Switch
                                                    checked={notificationSettings.marketingNotifications}
                                                    onChange={() => handleNotificationChange('marketingNotifications')}
                                                    color="primary"
                                                    disabled={saving || !notificationSettings.emailNotifications}
                                                />
                                            }
                                            label="Маркетинговые рассылки и новости"
                                        />
                                    </Grid>
                                </Grid>

                                <Box mt={3} display="flex" justifyContent="flex-end">
                                    <Button
                                        variant="contained"
                                        color="primary"
                                        onClick={handleSaveNotifications}
                                        disabled={saving}
                                    >
                                        {saving ? <CircularProgress size={24} /> : "Сохранить настройки"}
                                    </Button>
                                </Box>
                            </Box>
                        </TabPanel>
                    </Paper>
                </Grid>
            </Grid>
        </Box>
    );
};

export default Profile;