import { useState, useEffect, lazy, Suspense } from 'react';
import { BrowserRouter, HashRouter, Routes, Route, Navigate } from 'react-router-dom';
import { ThemeProvider, CssBaseline, Box, CircularProgress } from '@mui/material';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';

// Темы
import theme, { darkTheme } from './theme';

// Компоненты
import DashboardLayout from './components/layout/DashboardLayout';
import ProtectedRoute from './components/common/ProtectedRoute';
import { DEMO } from './demo/flag';
import DemoBanner from './demo/DemoBanner';

// Demo build is served from a sub-folder of a static site, so it uses hash routing.
const Router = DEMO ? HashRouter : BrowserRouter;

// Ленивая загрузка страниц
const Login = lazy(() => import('./pages/Login'));
const Register = lazy(() => import('./pages/Register'));
const Dashboard = lazy(() => import('./pages/Dashboard'));
const NotFound = lazy(() => import('./pages/NotFound'));
const Profile = lazy(() => import('./pages/Profile'));
const Finances = lazy(() => import('./pages/Finances'));

// Админка
const AdminLayout = lazy(() => import('./components/layout/AdminLayout'));
const AdminDashboard = lazy(() => import('./pages/admin/AdminDashboard'));
const UserManagement = lazy(() => import('./pages/admin/UserManagement'));

// Ресурсы
const Resources = lazy(() => import('./pages/Resources'));
const ResourceDetail = lazy(() => import('./pages/ResourceDetail'));

// Рекламные предложения
const Offers = lazy(() => import('./pages/Offers'));
const OfferDetail = lazy(() => import('./pages/OfferDetail'));

// Интеграции
const Integrations = lazy(() => import('./pages/Integrations'));
const IntegrationCreate = lazy(() => import('./pages/IntegrationCreate'));
const IntegrationDetail = lazy(() => import('./pages/IntegrationDetail'));

// Создаем клиент для React Query
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      refetchOnWindowFocus: false,
      retry: 1,
      staleTime: 1000 * 60 * 5, // 5 минут
    },
  },
});

// Компонент загрузки для Suspense
const LoadingFallback = () => (
  <Box display="flex" justifyContent="center" alignItems="center" minHeight="100vh">
    <CircularProgress />
  </Box>
);

function App() {
  // Состояние для темной темы (можно было бы использовать useLocalStorage)
  const [darkMode, setDarkMode] = useState(false);

  // Получаем предпочтения темы из localStorage при загрузке
  useEffect(() => {
    const savedTheme = localStorage.getItem('theme');
    if (savedTheme === 'dark') {
      setDarkMode(true);
    }
  }, []);

  // Обработчик изменения темы
  const toggleTheme = () => {
    setDarkMode(!darkMode);
    localStorage.setItem('theme', !darkMode ? 'dark' : 'light');
  };

  // Выбираем тему в зависимости от darkMode
  const currentTheme = darkMode ? darkTheme : theme;

  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider theme={currentTheme}>
        <CssBaseline />
        <Router>
          <Suspense fallback={<LoadingFallback />}>
            <Routes>
              {/* Публичные маршруты */}
              <Route path="/login" element={<Login />} />
              <Route path="/register" element={<Register />} />

              {/* Защищенные маршруты */}
              <Route path="/" element={
                <ProtectedRoute>
                  <DashboardLayout />
                </ProtectedRoute>
              }>
                <Route index element={<Dashboard />} />
                <Route path="dashboard" element={<Dashboard />} />

                {/* Ресурсы пользователя */}
                <Route path="resources" element={<Resources />} />
                <Route path="resources/:id" element={<ResourceDetail />} />

                {/* Рекламные предложения */}
                <Route path="offers" element={<Offers />} />
                <Route path="offers/:id" element={<OfferDetail />} />

                {/* Интеграции */}
                <Route path="integrations" element={<Integrations />} />
                <Route path="integrations/new" element={<IntegrationCreate />} />
                <Route path="integrations/:id" element={<IntegrationDetail />} />

                {/* Заготовки для других маршрутов (будут реализованы позже) */}
                <Route path="statistics/*" element={<div>Статистика (в разработке)</div>} />
                <Route path="finances/*" element={DEMO ? <Finances /> : <div>Финансы (в разработке)</div>} />
                <Route path="profile/*" element={<Profile />} />

                {/* Маршруты для админа */}
                <Route path="admin/*" element={
                  <ProtectedRoute adminOnly>
                    <AdminLayout />
                  </ProtectedRoute>
                }>
                  <Route index element={<AdminDashboard />} />
                  <Route path="users" element={<UserManagement />} />
                  <Route path="offers" element={<div>Управление рекламными предложениями (в разработке)</div>} />
                  <Route path="finances" element={<div>Финансы и выплаты (в разработке)</div>} />
                  <Route path="settings" element={<div>Настройки системы (в разработке)</div>} />
                </Route>

                {/* Маршруты для партнера */}
                <Route path="partner/*" element={
                  <ProtectedRoute partnerOnly>
                    <div>Партнерский кабинет (в разработке)</div>
                  </ProtectedRoute>
                } />
              </Route>

              {/* Маршрут для 404 */}
              <Route path="*" element={<NotFound />} />
            </Routes>
          </Suspense>
        </Router>
        <DemoBanner />
      </ThemeProvider>
    </QueryClientProvider>
  );
}

export default App;