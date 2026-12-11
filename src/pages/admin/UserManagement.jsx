import { useState, useEffect } from 'react';
import {
    Box,
    Divider,
    Typography,
    Paper,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
    TablePagination,
    TextField,
    InputAdornment,
    IconButton,
    Chip,
    Button,
    Menu,
    MenuItem,
    Dialog,
    DialogTitle,
    DialogContent,
    DialogContentText,
    DialogActions,
    FormControl,
    InputLabel,
    Select,
    CircularProgress,
    Alert,
    Tooltip,
    Checkbox
} from '@mui/material';
import SearchIcon from '@mui/icons-material/Search';
import FilterListIcon from '@mui/icons-material/FilterList';
import MoreVertIcon from '@mui/icons-material/MoreVert';
import BlockIcon from '@mui/icons-material/Block';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import DeleteIcon from '@mui/icons-material/Delete';
import EditIcon from '@mui/icons-material/Edit';
import LockResetIcon from '@mui/icons-material/LockReset';
import MailIcon from '@mui/icons-material/Mail';
import RefreshIcon from '@mui/icons-material/Refresh';

const mockUsers = [
    {
        id: 'u1',
        email: 'a.petrov@example.com',
        firstName: 'Александр',
        lastName: 'Петров',
        companyName: 'ООО "Технологии"',
        role: 'USER',
        isActive: true,
        isEmailVerified: true,
        createdAt: '2025-02-15T10:30:00',
        lastLogin: '2025-05-04T14:25:12'
    },
    {
        id: 'u2',
        email: 'e.smirnova@example.com',
        firstName: 'Елена',
        lastName: 'Смирнова',
        companyName: 'ИП Смирнова Е.В.',
        role: 'USER',
        isActive: true,
        isEmailVerified: true,
        createdAt: '2025-03-10T12:45:00',
        lastLogin: '2025-05-03T19:18:45'
    },
    {
        id: 'u3',
        email: 'd.ivanov@example.com',
        firstName: 'Дмитрий',
        lastName: 'Иванов',
        companyName: 'ООО "МедиаГрупп"',
        role: 'PARTNER',
        isActive: true,
        isEmailVerified: true,
        createdAt: '2025-01-05T09:15:00',
        lastLogin: '2025-05-04T11:30:22'
    },
    {
        id: 'u4',
        email: 'o.sokolova@example.com',
        firstName: 'Ольга',
        lastName: 'Соколова',
        companyName: '',
        role: 'USER',
        isActive: false,
        isEmailVerified: true,
        createdAt: '2025-04-20T15:20:00',
        lastLogin: '2025-04-25T10:05:38'
    },
    {
        id: 'u5',
        email: 's.kozlov@example.com',
        firstName: 'Сергей',
        lastName: 'Козлов',
        companyName: 'Блог о технологиях',
        role: 'USER',
        isActive: true,
        isEmailVerified: false,
        createdAt: '2025-04-28T11:10:00',
        lastLogin: '2025-04-28T11:15:30'
    },
    {
        id: 'u6',
        email: 'admin@example.com',
        firstName: 'Администратор',
        lastName: 'Системы',
        companyName: 'Система рекламы',
        role: 'ADMIN',
        isActive: true,
        isEmailVerified: true,
        createdAt: '2025-01-01T00:00:00',
        lastLogin: '2025-05-04T18:45:12'
    }
];

const UserManagement = () => {
    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [searchQuery, setSearchQuery] = useState('');
    const [roleFilter, setRoleFilter] = useState('');
    const [statusFilter, setStatusFilter] = useState('');
    const [page, setPage] = useState(0);
    const [rowsPerPage, setRowsPerPage] = useState(10);
    const [anchorEl, setAnchorEl] = useState(null);
    const [selectedUser, setSelectedUser] = useState(null);
    const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
    const [isResetDialogOpen, setIsResetDialogOpen] = useState(false);
    const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
    const [selectedUsers, setSelectedUsers] = useState([]);
    const [selectAll, setSelectAll] = useState(false);

    useEffect(() => {
        const fetchUsers = async () => {
            setLoading(true);
            try {
                await new Promise(resolve => setTimeout(resolve, 1000));
                setUsers(mockUsers);
                setError(null);
            } catch (err) {
                console.error('Ошибка при загрузке пользователей:', err);
                setError('Не удалось загрузить список пользователей. Пожалуйста, попробуйте позже.');
            } finally {
                setLoading(false);
            }
        };

        fetchUsers();
    }, []);

    const formatDate = (dateString) => {
        if (!dateString) return '-';
        const date = new Date(dateString);
        return new Intl.DateTimeFormat('ru-RU', {
            day: '2-digit',
            month: '2-digit',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        }).format(date);
    };

    const handleChangePage = (event, newPage) => {
        setPage(newPage);
    };

    const handleChangeRowsPerPage = (event) => {
        setRowsPerPage(parseInt(event.target.value, 10));
        setPage(0);
    };

    const handleMenuOpen = (event, user) => {
        setAnchorEl(event.currentTarget);
        setSelectedUser(user);
    };

    const handleMenuClose = () => {
        setAnchorEl(null);
    };

    const handleDeleteDialogOpen = () => {
        setIsDeleteDialogOpen(true);
        handleMenuClose();
    };

    const handleDeleteDialogClose = () => {
        setIsDeleteDialogOpen(false);
        setSelectedUser(null);
    };

    const handleResetDialogOpen = () => {
        setIsResetDialogOpen(true);
        handleMenuClose();
    };

    const handleResetDialogClose = () => {
        setIsResetDialogOpen(false);
        setSelectedUser(null);
    };

    const handleEditDialogOpen = () => {
        setIsEditDialogOpen(true);
        handleMenuClose();
    };

    const handleEditDialogClose = () => {
        setIsEditDialogOpen(false);
        setSelectedUser(null);
    };

    const handleToggleUserStatus = (userId) => {
        setUsers(users.map(user =>
            user.id === userId ? { ...user, isActive: !user.isActive } : user
        ));
        handleMenuClose();
    };

    const handleDeleteUser = () => {
        setUsers(users.filter(user => user.id !== selectedUser.id));
        handleDeleteDialogClose();
    };

    const handleResetPassword = () => {
        //API запрос для сброса пароля
        handleResetDialogClose();
    };

    const handleUpdateUser = () => {
        //API запрос для обновления данных
        handleEditDialogClose();
    };

    const handleSendVerificationEmail = () => {
        //API запрос для отправки письма
        handleMenuClose();
    };

    const handleSelectAll = (event) => {
        const isChecked = event.target.checked;
        setSelectAll(isChecked);

        if (isChecked) {
            const filteredUserIds = getFilteredUsers().map(user => user.id);
            setSelectedUsers(filteredUserIds);
        } else {
            setSelectedUsers([]);
        }
    };

    const handleSelectUser = (userId) => {
        setSelectedUsers(prev => {
            if (prev.includes(userId)) {
                return prev.filter(id => id !== userId);
            } else {
                return [...prev, userId];
            }
        });
    };

    const handleDeleteSelected = () => {
        setUsers(users.filter(user => !selectedUsers.includes(user.id)));
        setSelectedUsers([]);
        setSelectAll(false);
    };

    const getFilteredUsers = () => {
        return users.filter(user => {
            const matchesSearch = searchQuery === '' ||
                user.firstName.toLowerCase().includes(searchQuery.toLowerCase()) ||
                user.lastName.toLowerCase().includes(searchQuery.toLowerCase()) ||
                user.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
                user.companyName.toLowerCase().includes(searchQuery.toLowerCase());

            const matchesRole = roleFilter === '' || user.role === roleFilter;

            const matchesStatus = statusFilter === '' ||
                (statusFilter === 'ACTIVE' && user.isActive) ||
                (statusFilter === 'INACTIVE' && !user.isActive) ||
                (statusFilter === 'UNVERIFIED' && !user.isEmailVerified);

            return matchesSearch && matchesRole && matchesStatus;
        });
    };

    const getVisibleUsers = () => {
        return getFilteredUsers().slice(
            page * rowsPerPage,
            page * rowsPerPage + rowsPerPage
        );
    };

    const handleResetFilters = () => {
        setSearchQuery('');
        setRoleFilter('');
        setStatusFilter('');
    };

    const handleRefresh = () => {
        setLoading(true);
        setTimeout(() => {
            setUsers(mockUsers);
            setLoading(false);
        }, 1000);
    };

    return (
        <Box>
            <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
                <Typography variant="h4">
                    Управление пользователями
                </Typography>
                <Button variant="contained" startIcon={<RefreshIcon />} onClick={handleRefresh} disabled={loading}>
                    Обновить
                </Button>
            </Box>

            {error && (
                <Alert severity="error" sx={{ mb: 3 }}>
                    {error}
                </Alert>
            )}

            <Paper sx={{ mb: 3, p: 2 }}>
                <Box display="flex" flexWrap="wrap" gap={2}>
                    <TextField
                        placeholder="Поиск по имени, email или компании"
                        variant="outlined"
                        size="small"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        sx={{ flexGrow: 1, minWidth: '200px' }}
                        InputProps={{
                            startAdornment: (
                                <InputAdornment position="start">
                                    <SearchIcon />
                                </InputAdornment>
                            ),
                        }}
                    />

                    <FormControl size="small" sx={{ minWidth: '150px' }}>
                        <InputLabel id="role-filter-label">Роль</InputLabel>
                        <Select
                            labelId="role-filter-label"
                            label="Роль"
                            value={roleFilter}
                            onChange={(e) => setRoleFilter(e.target.value)}
                        >
                            <MenuItem value="">Все роли</MenuItem>
                            <MenuItem value="ADMIN">Администратор</MenuItem>
                            <MenuItem value="PARTNER">Партнер</MenuItem>
                            <MenuItem value="USER">Пользователь</MenuItem>
                        </Select>
                    </FormControl>

                    <FormControl size="small" sx={{ minWidth: '150px' }}>
                        <InputLabel id="status-filter-label">Статус</InputLabel>
                        <Select
                            labelId="status-filter-label"
                            label="Статус"
                            value={statusFilter}
                            onChange={(e) => setStatusFilter(e.target.value)}
                        >
                            <MenuItem value="">Все статусы</MenuItem>
                            <MenuItem value="ACTIVE">Активные</MenuItem>
                            <MenuItem value="INACTIVE">Неактивные</MenuItem>
                            <MenuItem value="UNVERIFIED">Не подтвержденные</MenuItem>
                        </Select>
                    </FormControl>

                    <Button
                        variant="outlined"
                        onClick={handleResetFilters}
                        disabled={!searchQuery && !roleFilter && !statusFilter}
                    >
                        Сбросить
                    </Button>
                </Box>

                {selectedUsers.length > 0 && (
                    <Box mt={2} display="flex" alignItems="center">
                        <Typography variant="body2" mr={2}>
                            Выбрано пользователей: {selectedUsers.length}
                        </Typography>
                        <Button
                            variant="outlined"
                            color="error"
                            startIcon={<DeleteIcon />}
                            onClick={handleDeleteSelected}
                        >
                            Удалить выбранных
                        </Button>
                    </Box>
                )}
            </Paper>

            <TableContainer component={Paper}>
                {loading ? (
                    <Box display="flex" justifyContent="center" p={4}>
                        <CircularProgress />
                    </Box>
                ) : getFilteredUsers().length === 0 ? (
                    <Box p={4} textAlign="center">
                        <Typography variant="body1">
                            Пользователи не найдены
                        </Typography>
                    </Box>
                ) : (
                    <>
                        <Table>
                            <TableHead>
                                <TableRow>
                                    <TableCell padding="checkbox">
                                        <Checkbox
                                            checked={selectAll}
                                            onChange={handleSelectAll}
                                        />
                                    </TableCell>
                                    <TableCell>Имя</TableCell>
                                    <TableCell>Email</TableCell>
                                    <TableCell>Компания</TableCell>
                                    <TableCell>Роль</TableCell>
                                    <TableCell>Статус</TableCell>
                                    <TableCell>Дата регистрации</TableCell>
                                    <TableCell>Последний вход</TableCell>
                                    <TableCell align="right">Действия</TableCell>
                                </TableRow>
                            </TableHead>
                            <TableBody>
                                {getVisibleUsers().map((user) => (
                                    <TableRow key={user.id}>
                                        <TableCell padding="checkbox">
                                            <Checkbox
                                                checked={selectedUsers.includes(user.id)}
                                                onChange={() => handleSelectUser(user.id)}
                                            />
                                        </TableCell>
                                        <TableCell>
                                            {user.firstName} {user.lastName}
                                        </TableCell>
                                        <TableCell>{user.email}</TableCell>
                                        <TableCell>{user.companyName || '-'}</TableCell>
                                        <TableCell>
                                            {user.role === 'ADMIN' && <Chip label="Администратор" color="error" size="small" />}
                                            {user.role === 'PARTNER' && <Chip label="Партнер" color="primary" size="small" />}
                                            {user.role === 'USER' && <Chip label="Пользователь" color="default" size="small" />}
                                        </TableCell>
                                        <TableCell>
                                            {user.isActive ? (
                                                <Chip
                                                    icon={<CheckCircleIcon />}
                                                    label="Активен"
                                                    color="success"
                                                    size="small"
                                                />
                                            ) : (
                                                <Chip
                                                    icon={<BlockIcon />}
                                                    label="Заблокирован"
                                                    color="default"
                                                    size="small"
                                                />
                                            )}
                                            {!user.isEmailVerified && (
                                                <Chip
                                                    label="Не подтвержден"
                                                    color="warning"
                                                    size="small"
                                                    sx={{ ml: 1 }}
                                                />
                                            )}
                                        </TableCell>
                                        <TableCell>{formatDate(user.createdAt)}</TableCell>
                                        <TableCell>{formatDate(user.lastLogin)}</TableCell>
                                        <TableCell align="right">
                                            <IconButton
                                                size="small"
                                                onClick={(event) => handleMenuOpen(event, user)}
                                            >
                                                <MoreVertIcon />
                                            </IconButton>
                                        </TableCell>
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                        <TablePagination
                            component="div"
                            count={getFilteredUsers().length}
                            page={page}
                            onPageChange={handleChangePage}
                            rowsPerPage={rowsPerPage}
                            onRowsPerPageChange={handleChangeRowsPerPage}
                            labelRowsPerPage="Строк на странице:"
                            labelDisplayedRows={({ from, to, count }) =>
                                `${from}-${to} из ${count}`
                            }
                        />
                    </>
                )}
            </TableContainer>

            <Menu
                anchorEl={anchorEl}
                open={Boolean(anchorEl)}
                onClose={handleMenuClose}
            >
                <MenuItem onClick={handleEditDialogOpen}>
                    <EditIcon fontSize="small" sx={{ mr: 1 }} />
                    Редактировать
                </MenuItem>
                {selectedUser && (
                    <MenuItem onClick={() => handleToggleUserStatus(selectedUser.id)}>
                        {selectedUser.isActive ? (
                            <>
                                <BlockIcon fontSize="small" sx={{ mr: 1 }} />
                                Заблокировать
                            </>
                        ) : (
                            <>
                                <CheckCircleIcon fontSize="small" sx={{ mr: 1 }} />
                                Активировать
                            </>
                        )}
                    </MenuItem>
                )}
                <MenuItem onClick={handleResetDialogOpen}>
                    <LockResetIcon fontSize="small" sx={{ mr: 1 }} />
                    Сбросить пароль
                </MenuItem>
                {selectedUser && !selectedUser.isEmailVerified && (
                    <MenuItem onClick={handleSendVerificationEmail}>
                        <MailIcon fontSize="small" sx={{ mr: 1 }} />
                        Отправить письмо
                    </MenuItem>
                )}
                <Divider />
                <MenuItem onClick={handleDeleteDialogOpen} sx={{ color: 'error.main' }}>
                    <DeleteIcon fontSize="small" sx={{ mr: 1 }} />
                    Удалить
                </MenuItem>
            </Menu>

            <Dialog
                open={isDeleteDialogOpen}
                onClose={handleDeleteDialogClose}
            >
                <DialogTitle>Подтверждение удаления</DialogTitle>
                <DialogContent>
                    <DialogContentText>
                        Вы действительно хотите удалить пользователя {selectedUser?.firstName} {selectedUser?.lastName} ({selectedUser?.email})?
                        Это действие нельзя будет отменить.
                    </DialogContentText>
                </DialogContent>
                <DialogActions>
                    <Button onClick={handleDeleteDialogClose}>Отмена</Button>
                    <Button onClick={handleDeleteUser} color="error">
                        Удалить
                    </Button>
                </DialogActions>
            </Dialog>

            {/* Диалог сброса пароля */}
            <Dialog
                open={isResetDialogOpen}
                onClose={handleResetDialogClose}
            >
                <DialogTitle>Сброс пароля</DialogTitle>
                <DialogContent>
                    <DialogContentText>
                        Вы действительно хотите сбросить пароль пользователя {selectedUser?.firstName} {selectedUser?.lastName} ({selectedUser?.email})?
                        Пользователю будет отправлено письмо со ссылкой для создания нового пароля.
                    </DialogContentText>
                </DialogContent>
                <DialogActions>
                    <Button onClick={handleResetDialogClose}>Отмена</Button>
                    <Button onClick={handleResetPassword} color="primary">
                        Сбросить пароль
                    </Button>
                </DialogActions>
            </Dialog>

            {/* Диалог редактирования пользователя */}
            <Dialog
                open={isEditDialogOpen}
                onClose={handleEditDialogClose}
                maxWidth="sm"
                fullWidth
            >
                <DialogTitle>Редактирование пользователя</DialogTitle>
                <DialogContent>
                    {selectedUser && (
                        <Box component="form" sx={{ mt: 2 }}>
                            <Grid container spacing={2}>
                                <Grid item xs={12} sm={6}>
                                    <TextField
                                        fullWidth
                                        label="Имя"
                                        defaultValue={selectedUser.firstName}
                                    />
                                </Grid>
                                <Grid item xs={12} sm={6}>
                                    <TextField
                                        fullWidth
                                        label="Фамилия"
                                        defaultValue={selectedUser.lastName}
                                    />
                                </Grid>
                                <Grid item xs={12}>
                                    <TextField
                                        fullWidth
                                        label="Email"
                                        defaultValue={selectedUser.email}
                                    />
                                </Grid>
                                <Grid item xs={12}>
                                    <TextField
                                        fullWidth
                                        label="Компания"
                                        defaultValue={selectedUser.companyName}
                                    />
                                </Grid>
                                <Grid item xs={12}>
                                    <FormControl fullWidth>
                                        <InputLabel>Роль</InputLabel>
                                        <Select
                                            defaultValue={selectedUser.role}
                                            label="Роль"
                                        >
                                            <MenuItem value="ADMIN">Администратор</MenuItem>
                                            <MenuItem value="PARTNER">Партнер</MenuItem>
                                            <MenuItem value="USER">Пользователь</MenuItem>
                                        </Select>
                                    </FormControl>
                                </Grid>
                            </Grid>
                        </Box>
                    )}
                </DialogContent>
                <DialogActions>
                    <Button onClick={handleEditDialogClose}>Отмена</Button>
                    <Button onClick={handleUpdateUser} color="primary">
                        Сохранить
                    </Button>
                </DialogActions>
            </Dialog>
        </Box>
    );
};

export default UserManagement;