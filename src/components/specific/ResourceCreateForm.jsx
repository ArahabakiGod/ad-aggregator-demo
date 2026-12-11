import { useState } from 'react';
import { useForm, Controller } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';
import {
    Box,
    TextField,
    Button,
    FormControl,
    InputLabel,
    Select,
    MenuItem,
    FormHelperText,
    Grid,
    Typography,
    Chip,
    Autocomplete,
    CircularProgress,
    Alert
} from '@mui/material';

const validationSchema = yup.object().shape({
    name: yup.string().required('Название ресурса обязательно'),
    type: yup.string().required('Тип ресурса обязателен'),
    url: yup.string().required('URL ресурса обязателен')
        .url('Введите корректный URL адрес'),
    description: yup.string().max(500, 'Описание не должно превышать 500 символов'),
    monthlyVisitors: yup.number()
        .transform((value) => (isNaN(value) ? undefined : value))
        .nullable()
        .min(0, 'Количество посетителей не может быть отрицательным'),
    primaryLanguage: yup.string(),
    primaryCountry: yup.string(),
});

const resourceTypes = [
    { value: 'WEBSITE', label: 'Веб-сайт' },
    { value: 'BLOG', label: 'Блог' },
    { value: 'MOBILE_APP', label: 'Мобильное приложение' },
    { value: 'SOCIAL_MEDIA', label: 'Социальная сеть' },
    { value: 'OTHER', label: 'Другое' },
];

const languages = [
    { code: 'ru', name: 'Русский' },
    { code: 'en', name: 'Английский' },
    { code: 'es', name: 'Испанский' },
    { code: 'de', name: 'Немецкий' },
    { code: 'fr', name: 'Французский' },
    { code: 'it', name: 'Итальянский' },
    { code: 'zh', name: 'Китайский' },
    { code: 'ja', name: 'Японский' },
    { code: 'ko', name: 'Корейский' },
    { code: 'ar', name: 'Арабский' },
];

const countries = [
    { code: 'RU', name: 'Россия' },
    { code: 'US', name: 'США' },
    { code: 'GB', name: 'Великобритания' },
    { code: 'DE', name: 'Германия' },
    { code: 'FR', name: 'Франция' },
    { code: 'CA', name: 'Канада' },
    { code: 'CN', name: 'Китай' },
    { code: 'JP', name: 'Япония' },
    { code: 'IN', name: 'Индия' },
    { code: 'BR', name: 'Бразилия' },
];

const contentCategories = [
    'Технологии',
    'Бизнес',
    'Образование',
    'Здоровье',
    'Красота',
    'Спорт',
    'Игры',
    'Новости',
    'Развлечения',
    'Финансы',
    'Путешествия',
    'Еда',
    'Мода',
    'Музыка',
    'Кино',
    'Искусство',
    'Наука',
];

const ResourceCreateForm = ({ initialData, onSubmit, isEditing = false }) => {
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [error, setError] = useState(null);

    const {
        register,
        handleSubmit,
        control,
        formState: { errors }
    } = useForm({
        resolver: yupResolver(validationSchema),
        defaultValues: initialData || {
            name: '',
            type: '',
            url: '',
            description: '',
            monthlyVisitors: '',
            primaryLanguage: '',
            primaryCountry: '',
            contentCategories: [],
        }
    });

    const onFormSubmit = async (data) => {
        setIsSubmitting(true);
        setError(null);

        try {
            if (data.primaryLanguage && typeof data.primaryLanguage === 'object') {
                data.primaryLanguage = data.primaryLanguage.code;
            }

            if (data.primaryCountry && typeof data.primaryCountry === 'object') {
                data.primaryCountry = data.primaryCountry.code;
            }

            await onSubmit(data);
        } catch (err) {
            console.error('Ошибка при отправке формы:', err);
            setError(err.response?.data?.message || 'Произошла ошибка при сохранении данных');
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <Box component="form" onSubmit={handleSubmit(onFormSubmit)} sx={{ mt: 2 }}>
            {error && (
                <Alert severity="error" sx={{ mb: 2 }}>
                    {error}
                </Alert>
            )}

            <Grid container spacing={2}>
                <Grid item xs={12}>
                    <TextField
                        fullWidth
                        id="name"
                        label="Название ресурса"
                        {...register('name')}
                        error={!!errors.name}
                        helperText={errors.name?.message}
                        required
                    />
                </Grid>

                <Grid item xs={12} sm={6}>
                    <FormControl fullWidth error={!!errors.type} required>
                        <InputLabel id="type-label">Тип ресурса</InputLabel>
                        <Select
                            labelId="type-label"
                            id="type"
                            label="Тип ресурса"
                            {...register('type')}
                        >
                            {resourceTypes.map((type) => (
                                <MenuItem key={type.value} value={type.value}>
                                    {type.label}
                                </MenuItem>
                            ))}
                        </Select>
                        {errors.type && <FormHelperText>{errors.type.message}</FormHelperText>}
                    </FormControl>
                </Grid>

                <Grid item xs={12} sm={6}>
                    <TextField
                        fullWidth
                        id="url"
                        label="URL ресурса"
                        {...register('url')}
                        error={!!errors.url}
                        helperText={errors.url?.message}
                        required
                    />
                </Grid>

                <Grid item xs={12}>
                    <TextField
                        fullWidth
                        id="description"
                        label="Описание"
                        multiline
                        rows={3}
                        {...register('description')}
                        error={!!errors.description}
                        helperText={errors.description?.message}
                    />
                </Grid>

                <Grid item xs={12} sm={4}>
                    <TextField
                        fullWidth
                        id="monthlyVisitors"
                        label="Ежемесячные посетители"
                        type="number"
                        {...register('monthlyVisitors')}
                        error={!!errors.monthlyVisitors}
                        helperText={errors.monthlyVisitors?.message}
                        InputProps={{ inputProps: { min: 0 } }}
                    />
                </Grid>

                <Grid item xs={12} sm={4}>
                    <Controller
                        name="primaryLanguage"
                        control={control}
                        render={({ field }) => (
                            <Autocomplete
                                id="primaryLanguage"
                                options={languages}
                                getOptionLabel={(option) =>
                                    typeof option === 'string' ? option : option.name
                                }
                                value={
                                    field.value
                                        ? typeof field.value === 'string'
                                            ? languages.find(lang => lang.code === field.value) || null
                                            : field.value
                                        : null
                                }
                                onChange={(_, newValue) => field.onChange(newValue)}
                                renderInput={(params) => (
                                    <TextField
                                        {...params}
                                        label="Основной язык"
                                        error={!!errors.primaryLanguage}
                                        helperText={errors.primaryLanguage?.message}
                                    />
                                )}
                            />
                        )}
                    />
                </Grid>

                <Grid item xs={12} sm={4}>
                    <Controller
                        name="primaryCountry"
                        control={control}
                        render={({ field }) => (
                            <Autocomplete
                                id="primaryCountry"
                                options={countries}
                                getOptionLabel={(option) =>
                                    typeof option === 'string' ? option : option.name
                                }
                                value={
                                    field.value
                                        ? typeof field.value === 'string'
                                            ? countries.find(country => country.code === field.value) || null
                                            : field.value
                                        : null
                                }
                                onChange={(_, newValue) => field.onChange(newValue)}
                                renderInput={(params) => (
                                    <TextField
                                        {...params}
                                        label="Основная страна"
                                        error={!!errors.primaryCountry}
                                        helperText={errors.primaryCountry?.message}
                                    />
                                )}
                            />
                        )}
                    />
                </Grid>

                <Grid item xs={12}>
                    <Typography variant="subtitle2" gutterBottom>
                        Категории контента
                    </Typography>
                    <Controller
                        name="contentCategories"
                        control={control}
                        render={({ field }) => (
                            <Autocomplete
                                multiple
                                id="contentCategories"
                                options={contentCategories}
                                value={field.value || []}
                                onChange={(_, newValue) => field.onChange(newValue)}
                                renderInput={(params) => (
                                    <TextField
                                        {...params}
                                        variant="outlined"
                                        label="Выберите категории"
                                        placeholder="Категории"
                                    />
                                )}
                                renderTags={(value, getTagProps) =>
                                    value.map((option, index) => (
                                        <Chip
                                            label={option}
                                            {...getTagProps({ index })}
                                            key={option}
                                        />
                                    ))
                                }
                            />
                        )}
                    />
                </Grid>

                <Grid item xs={12} mt={2}>
                    <Box display="flex" justifyContent="flex-end">
                        <Button
                            type="submit"
                            variant="contained"
                            color="primary"
                            disabled={isSubmitting}
                            sx={{ minWidth: 120 }}
                        >
                            {isSubmitting ? (
                                <CircularProgress size={24} />
                            ) : isEditing ? (
                                'Сохранить'
                            ) : (
                                'Создать'
                            )}
                        </Button>
                    </Box>
                </Grid>
            </Grid>
        </Box>
    );
};

export default ResourceCreateForm;