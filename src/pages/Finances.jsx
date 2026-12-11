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
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
    Button,
    Chip,
    CircularProgress,
    Alert,
    Dialog,
    DialogTitle,
    DialogContent,
    DialogContentText,
    DialogActions,
    TextField,
    FormControl,
    InputLabel,
    Select,
    MenuItem,
    InputAdornment,
    Tabs,
    Tab,
    IconButton,
    Tooltip
} from '@mui/material';
import AccountBalanceWalletIcon from '@mui/icons-material/AccountBalanceWallet';
import MonetizationOnIcon from '@mui/icons-material/MonetizationOn';
import AttachMoneyIcon from '@mui/icons-material/AttachMoney';
import PaidIcon from '@mui/icons-material/Paid';
import InfoIcon from '@mui/icons-material/Info';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import ScheduleIcon from '@mui/icons-material/Schedule';
import ErrorIcon from '@mui/icons-material/Error';
import CancelIcon from '@mui/icons-material/Cancel';
import SyncAltIcon from '@mui/icons-material/SyncAlt';
import ReceiptIcon from '@mui/icons-material/Receipt';

import { paymentsApi } from '../services/api';

const Finances = () => {
    const navigate = useNavigate();

    const [payments, setPayments] = useState([]);
    const [balance, setBalance] = useState(0);
    const [paymentMethods, setPaymentMethods] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [tabValue, setTabValue] = useState(0);
    const [isWithdrawalDialogOpen, setIsWithdrawalDialogOpen] = useState(false);
    const [withdrawalData, setWithdrawalData] = useState({
        amount: '',
        currency: 'RUB',
        paymentMethod: ''
    });
    const [withdrawalLoading, setWithdrawalLoading] = useState(false);
    const [withdrawalError, setWithdrawalError] = useState(null);

    useEffect(() => {
        const fetchFinancialData = async () => {
            setLoading(true);
            try {
                const [paymentsResponse, balanceResponse, methodsResponse] = await Promise.all([
                    paymentsApi.getAll(),
                    paymentsApi.getBalance(),
                    paymentsApi.getPaymentMethods()
                ]);

                setPayments(paymentsResponse.data);
                setBalance(balanceResponse.data);
                setPaymentMethods(methodsResponse.data);
                setError(null);
            } catch (err) {
                console.error('Ошибка при загрузке финансовых данных:', err);
                setError('Не удалось загрузить финансовые данные. Пожалуйста, попробуйте позже.');
            } finally {
                setLoading(false);
            }
        };

        fetchFinancialData();
    }, []);

    const handleTabChange = (event, newValue) => {
        setTabValue(newValue);
    };

    const handleWithdrawalChange = (field, value) => {
        setWithdrawalData((prev) => ({
            ...prev,
            [field]: value
        }));
    };

    const handleWithdrawalDialogOpen = () => {
        setIsWithdrawalDialogOpen(true);
        setWithdrawalError(null);
    };

    const handleWithdrawalDialogClose = () => {
        setIsWithdrawalDialogOpen(false);
        setWithdrawalData({
            amount: '',
            currency: 'RUB',
            paymentMethod: ''
        });
    };

    const handleWithdrawalRequest = async () => {
        if (!withdrawalData.amount || isNaN(parseFloat(withdrawalData.amount)) || parseFloat(withdrawalData.amount) <= 0) {
            setWithdrawalError('Введите корректную сумму для вывода');
            return;
        }

        if (!withdrawalData.paymentMethod) {
            setWithdrawalError('Выберите способ вывода');
            return;
        }

        setWithdrawalLoading(true);

        try {
            await paymentsApi.requestWithdrawal(withdrawalData);

            const [paymentsResponse, balanceResponse] = await Promise.all([
                paymentsApi.getAll(),
                paymentsApi.getBalance()
            ]);

            setPayments(paymentsResponse.data);
            setBalance(balanceResponse.data);

            handleWithdrawalDialogClose();
        } catch (err) {
            console.error('Ошибка при запросе на вывод средств:', err);
            setWithdrawalError(
                err.response?.data?.message || 'Не удалось выполнить запрос на вывод средств. Пожалуйста, попробуйте позже.'
            );
        } finally {
            setWithdrawalLoading(false);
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

    const formatCurrency = (amount, currency = 'RUB') => {
        if (amount === undefined || amount === null) return '0';
        return new Intl.NumberFormat('ru-RU', {
            style: 'currency',
            currency,
            maximumFractionDigits: 2
        }).format(amount);
    };

    const getPaymentStatusColor = (status) => {
        switch (status) {
            case 'COMPLETED':
                return 'success';
            case 'PENDING':
                return 'warning';
            case 'PROCESSING':
                return 'info';
            case 'FAILED':
                return 'error';
            case 'CANCELLED':
                return 'default';
            default:
                return 'default';
        }
    };

    const getPaymentStatusText = (status) => {
        switch (status) {
            case 'COMPLETED':
                return 'Выполнен';
            case 'PENDING':
                return 'Ожидает';
            case 'PROCESSING':
                return 'Обрабатывается';
            case 'FAILED':
                return 'Ошибка';
            case 'CANCELLED':
                return 'Отменен';
            default:
                return status;
        }
    };

    const getPaymentStatusIcon = (status) => {
        switch (status) {
            case 'COMPLETED':
                return <CheckCircleIcon fontSize="small" />;
            case 'PENDING':
                return <ScheduleIcon fontSize="small" />;
            case 'PROCESSING':
                return <SyncAltIcon fontSize="small" />;
            case 'FAILED':
                return <ErrorIcon fontSize="small" />;
            case 'CANCELLED':
                return <CancelIcon fontSize="small" />;
            default:
                return <InfoIcon fontSize="small" />;
        }
    };

    const getPaymentTypeIcon = (type) => {
        switch (type) {
            case 'INCOMING':
                return <AttachMoneyIcon fontSize="small" color="success" />;
            case 'OUTGOING':
                return <PaidIcon fontSize="small" color="primary" />;
            default:
                return <MonetizationOnIcon fontSize="small" />;
        }
    };

    const getPaymentTypeText = (type) => {
        switch (type) {
            case 'INCOMING':
                return 'Начисление';
            case 'OUTGOING':
                return 'Вывод средств';
            default:
                return type;
        }
    };

    const getFilteredPayments = () => {
        switch (tabValue) {
            case 0: // Все платежи
                return payments;
            case 1: // Начисления
                return payments.filter(payment => payment.type === 'INCOMING');
            case 2: // Выводы
                return payments.filter(payment => payment.type === 'OUTGOING');
            default:
                return payments;
        }
    };

    return (
        <Box>
            <Typography variant="h4" mb={4}>
                Финансы
            </Typography>

            {error && (
                <Alert severity="error" sx={{ mb: 3 }}>
                    {error}
                </Alert>
            )}

            <Grid container spacing={3} mb={4}>
                <Grid item xs={12} md={6}>
                    <Card>
                        <CardContent sx={{
                            display: 'flex',
                            flexDirection: { xs: 'column', sm: 'row' },
                            alignItems: 'center',
                            justifyContent: 'space-between'
                        }}>
                            <Box display="flex" alignItems="center">
                                <AccountBalanceWalletIcon
                                    sx={{
                                        fontSize: 48,
                                        color: 'primary.main',
                                        mr: 2
                                    }}
                                />
                                <Box>
                                    <Typography variant="h5">
                                        Доступный баланс
                                    </Typography>
                                    <Typography variant="subtitle1" color="textSecondary">
                                        Средства, доступные для вывода
                                    </Typography>
                                </Box>
                            </Box>

                            <Box sx={{ mt: { xs: 2, sm: 0 } }}>
                                <Typography variant="h4" color="success.main">
                                    {loading ? (
                                        <CircularProgress size={24} />
                                    ) : (
                                        formatCurrency(balance)
                                    )}
                                </Typography>
                            </Box>
                        </CardContent>
                    </Card>
                </Grid>

                <Grid item xs={12} md={6}>
                    <Card>
                        <CardContent>
                            <Typography variant="h5" gutterBottom>
                                Вывод средств
                            </Typography>
                            <Typography variant="body2" paragraph color="textSecondary">
                                Вы можете вывести заработанные средства на выбранный платежный метод
                            </Typography>
                            <Button
                                variant="contained"
                                color="primary"
                                startIcon={<PaidIcon />}
                                onClick={handleWithdrawalDialogOpen}
                                disabled={loading || balance <= 0}
                            >
                                Вывести средства
                            </Button>
                        </CardContent>
                    </Card>
                </Grid>
            </Grid>

            <Card>
                <CardHeader
                    title="История платежей"
                    action={
                        <Tooltip title="Каждый месяц платформа автоматически начисляет заработанные средства на ваш баланс">
                            <IconButton>
                                <InfoIcon />
                            </IconButton>
                        </Tooltip>
                    }
                />
                <Divider />

                <Tabs
                    value={tabValue}
                    onChange={handleTabChange}
                    sx={{ px: 2 }}
                >
                    <Tab label="Все" icon={<MonetizationOnIcon />} iconPosition="start" />
                    <Tab label="Начисления" icon={<AttachMoneyIcon />} iconPosition="start" />
                    <Tab label="Выводы" icon={<PaidIcon />} iconPosition="start" />
                </Tabs>

                <Divider />

                <CardContent>
                    {loading ? (
                        <Box display="flex" justifyContent="center" py={4}>
                            <CircularProgress />
                        </Box>
                    ) : getFilteredPayments().length === 0 ? (
                        <Box textAlign="center" py={4}>
                            <ReceiptIcon color="action" sx={{ fontSize: 48, mb: 2 }} />
                            <Typography variant="h6" color="textSecondary">
                                {tabValue === 0
                                    ? 'История платежей пуста'
                                    : tabValue === 1
                                        ? 'Нет начислений'
                                        : 'Нет выводов средств'}
                            </Typography>
                        </Box>
                    ) : (
                        <TableContainer>
                            <Table>
                                <TableHead>
                                    <TableRow>
                                        <TableCell>Тип</TableCell>
                                        <TableCell>Дата</TableCell>
                                        <TableCell>Описание</TableCell>
                                        <TableCell>Способ</TableCell>
                                        <TableCell>Статус</TableCell>
                                        <TableCell align="right">Сумма</TableCell>
                                    </TableRow>
                                </TableHead>
                                <TableBody>
                                    {getFilteredPayments().map((payment) => (
                                        <TableRow
                                            key={payment.id}
                                            sx={{
                                                '&:last-child td, &:last-child th': { border: 0 },
                                                backgroundColor: payment.type === 'INCOMING'
                                                    ? 'success.lighter'
                                                    : payment.status === 'PENDING' || payment.status === 'PROCESSING'
                                                        ? 'warning.lighter'
                                                        : 'inherit'
                                            }}
                                        >
                                            <TableCell>
                                                <Box display="flex" alignItems="center">
                                                    {getPaymentTypeIcon(payment.type)}
                                                    <Typography variant="body2" sx={{ ml: 1 }}>
                                                        {getPaymentTypeText(payment.type)}
                                                    </Typography>
                                                </Box>
                                            </TableCell>

                                            <TableCell>
                                                <Typography variant="body2">
                                                    {formatDate(payment.createdAt)}
                                                </Typography>
                                            </TableCell>

                                            <TableCell>
                                                <Typography variant="body2">
                                                    {payment.description || (
                                                        payment.type === 'INCOMING'
                                                            ? 'Начисление за рекламу'
                                                            : 'Вывод средств'
                                                    )}
                                                </Typography>
                                                {payment.periodStart && payment.periodEnd && (
                                                    <Typography variant="caption" color="textSecondary">
                                                        Период: {formatDate(payment.periodStart)} - {formatDate(payment.periodEnd)}
                                                    </Typography>
                                                )}
                                            </TableCell>

                                            <TableCell>
                                                <Typography variant="body2">
                                                    {payment.paymentMethod}
                                                </Typography>
                                            </TableCell>

                                            <TableCell>
                                                <Chip
                                                    icon={getPaymentStatusIcon(payment.status)}
                                                    label={getPaymentStatusText(payment.status)}
                                                    color={getPaymentStatusColor(payment.status)}
                                                    size="small"
                                                />
                                            </TableCell>

                                            <TableCell align="right">
                                                <Typography
                                                    variant="body2"
                                                    fontWeight="bold"
                                                    color={payment.type === 'INCOMING' ? 'success.main' : 'primary.main'}
                                                >
                                                    {payment.type === 'INCOMING' ? '+' : '-'}
                                                    {formatCurrency(payment.amount, payment.currency)}
                                                </Typography>
                                            </TableCell>
                                        </TableRow>
                                    ))}
                                </TableBody>
                            </Table>
                        </TableContainer>
                    )}
                </CardContent>
            </Card>

            <Dialog
                open={isWithdrawalDialogOpen}
                onClose={handleWithdrawalDialogClose}
                maxWidth="sm"
                fullWidth
            >
                <DialogTitle>Вывод средств</DialogTitle>
                <DialogContent>
                    <DialogContentText paragraph>
                        Введите сумму и выберите способ вывода. Минимальная сумма вывода: 500 ₽.
                    </DialogContentText>

                    <Box sx={{ mt: 2 }}>
                        <Typography variant="subtitle1" gutterBottom>
                            Доступно для вывода: {formatCurrency(balance)}
                        </Typography>
                    </Box>

                    {withdrawalError && (
                        <Alert severity="error" sx={{ my: 2 }}>
                            {withdrawalError}
                        </Alert>
                    )}

                    <Grid container spacing={3} sx={{ mt: 1 }}>
                        <Grid item xs={12}>
                            <TextField
                                label="Сумма"
                                fullWidth
                                type="number"
                                value={withdrawalData.amount}
                                onChange={(e) => handleWithdrawalChange('amount', e.target.value)}
                                InputProps={{
                                    inputProps: { min: 0, step: 100 },
                                    startAdornment: (
                                        <InputAdornment position="start">
                                            <MonetizationOnIcon />
                                        </InputAdornment>
                                    ),
                                }}
                                placeholder="Введите сумму для вывода"
                                helperText={`Максимальная сумма: ${formatCurrency(balance)}`}
                            />
                        </Grid>

                        <Grid item xs={12} sm={6}>
                            <FormControl fullWidth>
                                <InputLabel id="currency-select-label">Валюта</InputLabel>
                                <Select
                                    labelId="currency-select-label"
                                    id="currency-select"
                                    value={withdrawalData.currency}
                                    label="Валюта"
                                    onChange={(e) => handleWithdrawalChange('currency', e.target.value)}
                                >
                                    <MenuItem value="RUB">Российский рубль (RUB)</MenuItem>
                                    <MenuItem value="USD">Доллар США (USD)</MenuItem>
                                    <MenuItem value="EUR">Евро (EUR)</MenuItem>
                                </Select>
                            </FormControl>
                        </Grid>

                        <Grid item xs={12} sm={6}>
                            <FormControl fullWidth>
                                <InputLabel id="payment-method-select-label">Способ вывода</InputLabel>
                                <Select
                                    labelId="payment-method-select-label"
                                    id="payment-method-select"
                                    value={withdrawalData.paymentMethod}
                                    label="Способ вывода"
                                    onChange={(e) => handleWithdrawalChange('paymentMethod', e.target.value)}
                                >
                                    {paymentMethods
                                        .filter(method => method.supportedCurrencies.includes(withdrawalData.currency))
                                        .map((method) => (
                                            <MenuItem key={method.id} value={method.id}>
                                                {method.name}
                                            </MenuItem>
                                        ))}
                                </Select>
                            </FormControl>
                        </Grid>
                    </Grid>

                    <Box sx={{ mt: 3 }}>
                        <Typography variant="body2" color="textSecondary">
                            После создания запроса на вывод средств, он будет обработан в течение 1-3 рабочих дней.
                            Комиссия за вывод средств составляет 0%.
                        </Typography>
                    </Box>
                </DialogContent>
                <DialogActions>
                    <Button onClick={handleWithdrawalDialogClose}>Отмена</Button>
                    <Button
                        onClick={handleWithdrawalRequest}
                        variant="contained"
                        color="primary"
                        disabled={withdrawalLoading || !withdrawalData.amount || !withdrawalData.paymentMethod}
                    >
                        {withdrawalLoading ? <CircularProgress size={24} /> : 'Вывести'}
                    </Button>
                </DialogActions>
            </Dialog>
        </Box>
    );
};

export default Finances;