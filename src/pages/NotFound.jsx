import { Link as RouterLink } from 'react-router-dom';
import { Box, Button, Container, Typography, Paper } from '@mui/material';
import ErrorOutlineIcon from '@mui/icons-material/ErrorOutline';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';

const NotFound = () => {
    return (
        <Container maxWidth="md">
            <Box
                sx={{
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    justifyContent: 'center',
                    minHeight: '100vh',
                    textAlign: 'center',
                    py: 5,
                }}
            >
                <Paper
                    elevation={3}
                    sx={{
                        p: 5,
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: 'center',
                        borderRadius: 2,
                    }}
                >
                    <ErrorOutlineIcon sx={{ fontSize: 100, color: 'error.main', mb: 2 }} />

                    <Typography variant="h1" component="h1" gutterBottom>
                        404
                    </Typography>

                    <Typography variant="h4" component="h2" gutterBottom>
                        Страница не найдена
                    </Typography>

                    <Typography color="textSecondary" paragraph>
                        Извините, запрашиваемая страница не существует или была перемещена.
                    </Typography>

                    <Box sx={{ mt: 4 }}>
                        <Button
                            variant="contained"
                            color="primary"
                            component={RouterLink}
                            to="/"
                            startIcon={<ArrowBackIcon />}
                            size="large"
                        >
                            Вернуться на главную
                        </Button>
                    </Box>
                </Paper>
            </Box>
        </Container>
    );
};

export default NotFound;