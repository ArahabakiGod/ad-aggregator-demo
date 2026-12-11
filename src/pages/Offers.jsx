import { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import {
    Box,
    Typography,
    Card,
    CardContent,
    CardMedia,
    CardActionArea,
    CardActions,
    Button,
    Grid,
    TextField,
    InputAdornment,
    MenuItem,
    FormControl,
    InputLabel,
    Select,
    Chip,
    CircularProgress,
    Pagination,
    Alert,
    Divider,
    IconButton,
    Tooltip,
    Paper
} from '@mui/material';
import SearchIcon from '@mui/icons-material/Search';
import FilterAltIcon from '@mui/icons-material/FilterAlt';
import ClearIcon from '@mui/icons-material/Clear';
import MonetizationOnIcon from '@mui/icons-material/MonetizationOn';
import AddIcon from '@mui/icons-material/Add';

import { useAuth } from '../hooks/useAuth';
import { offersApi } from '../services/api';

const payoutTypes = [
    { value: 'CPC', label: 'За клик (CPC)' },
    { value: 'CPM', label: 'За 1000 показов (CPM)' },
    { value: 'CPA', label: 'За действие (CPA)' },
    { value: 'CPL', label: 'За лид (CPL)' },
    { value: 'CPI', label: 'За установку (CPI)' },
    { value: 'FIXED', label: 'Фиксированная оплата' },
];

const popularCategories = [
    'Technology',
    'Business',
    'Education',
    'Health',
    'Beauty',
    'Sports',
    'Games',
    'News',
    'Entertainment',
    'Finance',
    'Travel',
    'Food',
    'Fashion',
    'Music',
    'Movies'
];

const popularCountries = [
    { code: 'RU', name: 'Россия' },
    { code: 'US', name: 'США' },
    { code: 'GB', name: 'Великобритания' },
    { code: 'DE', name: 'Германия' },
    { code: 'FR', name: 'Франция' }
];

const Offers = () => {
    const navigate = useNavigate();
    const location = useLocation();
    const { isAdmin, isPartner } = useAuth();

    const [offers, setOffers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [page, setPage] = useState(0);
    const [totalPages, setTotalPages] = useState(0);
    const [filtersVisible, setFiltersVisible] = useState(false);

    const [filters, setFilters] = useState({
        search: '',
        country: '',
        categories: [],
        payoutType: '',
        onlyActive: true
    });

    const pageSize = 9;

    const fetchOffers = async () => {
        setLoading(true);
        try {
            const params = {
                page,
                size: pageSize,
                onlyActive: filters.onlyActive
            };

            if (filters.country) params.country = filters.country;
            if (filters.categories.length > 0) params.categories = filters.categories.join(',');
            if (filters.payoutType) params.payoutType = filters.payoutType;

            const response = await offersApi.getAll(params);

            setOffers(response.data.content);
            setTotalPages(response.data.totalPages);
            setError(null);
        } catch (err) {
            console.error('Ошибка при загрузке рекламных предложений:', err);
            setError('Не удалось загрузить рекламные предложения. Пожалуйста, попробуйте позже.');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchOffers();
    }, [page, filters.country, filters.payoutType, filters.onlyActive]);

    const applyFilters = () => {
        setPage(0);
        fetchOffers();
    };

    const handlePageChange = (event, value) => {
        setPage(value - 1);
    };

    const handleFilterChange = (name, value) => {
        setFilters(prev => ({ ...prev, [name]: value }));
    };

    const resetFilters = () => {
        setFilters({
            search: '',
            country: '',
            categories: [],
            payoutType: '',
            onlyActive: true
        });
        setPage(0);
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

    return (
        <Box>
            <Box display="flex" justifyContent="space-between" alignItems="center" mb={4}>
                <Typography variant="h4">Рекламные предложения</Typography>

                {(isAdmin || isPartner) && (
                    <Button
                        variant="contained"
                        color="primary"
                        startIcon={<AddIcon />}
                        onClick={() => navigate('/offers/create')}
                    >
                        Создать предложение
                    </Button>
                )}
            </Box>

            {error && (
                <Alert severity="error" sx={{ mb: 3 }}>
                    {error}
                </Alert>
            )}

            <Box display="flex" alignItems="center" mb={3}>
                <TextField
                    placeholder="Поиск предложений..."
                    variant="outlined"
                    fullWidth
                    value={filters.search}
                    onChange={(e) => handleFilterChange('search', e.target.value)}
                    onKeyPress={(e) => e.key === 'Enter' && applyFilters()}
                    InputProps={{
                        startAdornment: (
                            <InputAdornment position="start">
                                <SearchIcon />
                            </InputAdornment>
                        ),
                        endAdornment: filters.search && (
                            <InputAdornment position="end">
                                <IconButton
                                    size="small"
                                    onClick={() => {
                                        handleFilterChange('search', '');
                                        applyFilters();
                                    }}
                                >
                                    <ClearIcon />
                                </IconButton>
                            </InputAdornment>
                        )
                    }}
                    sx={{ mr: 2 }}
                />

                <Tooltip title="Показать фильтры">
                    <Button
                        variant={filtersVisible ? "contained" : "outlined"}
                        color="primary"
                        startIcon={<FilterAltIcon />}
                        onClick={() => setFiltersVisible(!filtersVisible)}
                    >
                        Фильтры
                    </Button>
                </Tooltip>

                <Button
                    variant="outlined"
                    color="inherit"
                    onClick={applyFilters}
                    sx={{ ml: 2 }}
                >
                    Применить
                </Button>
            </Box>

            {filtersVisible && (
                <Paper elevation={2} sx={{ p: 3, mb: 3 }}>
                    <Grid container spacing={3} alignItems="center">
                        <Grid item xs={12} sm={6} md={3}>
                            <FormControl fullWidth>
                                <InputLabel id="country-label">Страна</InputLabel>
                                <Select
                                    labelId="country-label"
                                    value={filters.country}
                                    onChange={(e) => handleFilterChange('country', e.target.value)}
                                    label="Страна"
                                >
                                    <MenuItem value="">Все страны</MenuItem>
                                    {popularCountries.map((country) => (
                                        <MenuItem key={country.code} value={country.code}>
                                            {country.name}
                                        </MenuItem>
                                    ))}
                                </Select>
                            </FormControl>
                        </Grid>

                        <Grid item xs={12} sm={6} md={3}>
                            <FormControl fullWidth>
                                <InputLabel id="payout-type-label">Тип оплаты</InputLabel>
                                <Select
                                    labelId="payout-type-label"
                                    value={filters.payoutType}
                                    onChange={(e) => handleFilterChange('payoutType', e.target.value)}
                                    label="Тип оплаты"
                                >
                                    <MenuItem value="">Все типы</MenuItem>
                                    {payoutTypes.map((type) => (
                                        <MenuItem key={type.value} value={type.value}>
                                            {type.label}
                                        </MenuItem>
                                    ))}
                                </Select>
                            </FormControl>
                        </Grid>

                        <Grid item xs={12} sm={6} md={3}>
                            <FormControl fullWidth>
                                <InputLabel id="active-label">Статус</InputLabel>
                                <Select
                                    labelId="active-label"
                                    value={filters.onlyActive}
                                    onChange={(e) => handleFilterChange('onlyActive', e.target.value)}
                                    label="Статус"
                                >
                                    <MenuItem value={true}>Только активные</MenuItem>
                                    <MenuItem value={false}>Все предложения</MenuItem>
                                </Select>
                            </FormControl>
                        </Grid>

                        <Grid item xs={12} md={3}>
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

                        <Grid item xs={12}>
                            <FormControl fullWidth>
                                <InputLabel id="categories-label">Категории</InputLabel>
                                <Select
                                    labelId="categories-label"
                                    multiple
                                    value={filters.categories}
                                    onChange={(e) => handleFilterChange('categories', e.target.value)}
                                    label="Категории"
                                    renderValue={(selected) => (
                                        <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>
                                            {selected.map((value) => (
                                                <Chip key={value} label={value} />
                                            ))}
                                        </Box>
                                    )}
                                >
                                    {popularCategories.map((category) => (
                                        <MenuItem key={category} value={category}>
                                            {category}
                                        </MenuItem>
                                    ))}
                                </Select>
                            </FormControl>
                        </Grid>
                    </Grid>
                </Paper>
            )}

            {loading ? (
                <Box display="flex" justifyContent="center" py={5}>
                    <CircularProgress />
                </Box>
            ) : offers.length === 0 ? (
                <Box textAlign="center" py={5}>
                    <Typography variant="h6" color="textSecondary">
                        Нет доступных рекламных предложений по заданным критериям
                    </Typography>
                </Box>
            ) : (
                <>
                    <Grid container spacing={3}>
                        {offers.map((offer) => (
                            <Grid item xs={12} sm={6} md={4} key={offer.id}>
                                <Card sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
                                    {offer.imageUrl ? (
                                        <CardMedia
                                            component="img"
                                            height="140"
                                            image={offer.imageUrl}
                                            alt={offer.title}
                                        />
                                    ) : (
                                        <Box
                                            sx={{
                                                height: 140,
                                                bgcolor: 'primary.light',
                                                color: 'white',
                                                display: 'flex',
                                                alignItems: 'center',
                                                justifyContent: 'center'
                                            }}
                                        >
                                            <Typography variant="h6">{offer.title}</Typography>
                                        </Box>
                                    )}

                                    <CardContent sx={{ flexGrow: 1 }}>
                                        <Typography gutterBottom variant="h6" component="div" noWrap>
                                            {offer.title}
                                        </Typography>

                                        <Box display="flex" justifyContent="space-between" alignItems="center" mb={1}>
                                            <Chip
                                                label={offer.category || 'Общая'}
                                                size="small"
                                                color="primary"
                                                variant="outlined"
                                            />
                                            {offer.isActive ? (
                                                <Chip label="Активно" size="small" color="success" />
                                            ) : (
                                                <Chip label="Не активно" size="small" />
                                            )}
                                        </Box>

                                        <Typography variant="body2" color="text.secondary" sx={{
                                            height: 60,
                                            overflow: 'hidden',
                                            textOverflow: 'ellipsis',
                                            display: '-webkit-box',
                                            WebkitLineClamp: 3,
                                            WebkitBoxOrient: 'vertical',
                                        }}>
                                            {offer.description}
                                        </Typography>

                                        <Box display="flex" alignItems="center" mt={2}>
                                            <MonetizationOnIcon color="success" sx={{ mr: 1 }} />
                                            <Typography variant="body2">
                                                {getPayoutDescription(offer.payoutType, offer.payoutAmount, offer.currency)}
                                            </Typography>
                                        </Box>
                                    </CardContent>

                                    <Divider />

                                    <CardActions>
                                        <Button
                                            size="small"
                                            onClick={() => navigate(`/offers/${offer.id}`)}
                                        >
                                            Подробнее
                                        </Button>
                                        <Button
                                            size="small"
                                            color="primary"
                                            onClick={() => navigate('/integrations/new', { state: { offerId: offer.id } })}
                                        >
                                            Интегрировать
                                        </Button>
                                    </CardActions>
                                </Card>
                            </Grid>
                        ))}
                    </Grid>

                    {totalPages > 1 && (
                        <Box display="flex" justifyContent="center" mt={4}>
                            <Pagination
                                count={totalPages}
                                page={page + 1}
                                onChange={handlePageChange}
                                color="primary"
                                showFirstButton
                                showLastButton
                            />
                        </Box>
                    )}
                </>
            )}
        </Box>
    );
};

export default Offers;