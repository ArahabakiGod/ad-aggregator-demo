import { lazy } from 'react';

const Login = lazy(() => import('../pages/Login'));
const Register = lazy(() => import('../pages/Register'));
const Dashboard = lazy(() => import('../pages/Dashboard'));
const Resources = lazy(() => import('../pages/Resources'));
const ResourceDetail = lazy(() => import('../pages/ResourceDetail'));
const Offers = lazy(() => import('../pages/Offers'));
const OfferDetail = lazy(() => import('../pages/OfferDetail'));
const Integrations = lazy(() => import('../pages/Integrations'));
const IntegrationDetail = lazy(() => import('../pages/IntegrationDetail'));
const Statistics = lazy(() => import('../pages/Statistics'));
const Finances = lazy(() => import('../pages/Finances'));
const Profile = lazy(() => import('../pages/Profile'));
const NotFound = lazy(() => import('../pages/NotFound'));

const routes = [
    // Публичные
    {
        path: '/login',
        element: Login,
        public: true,
    },
    {
        path: '/register',
        element: Register,
        public: true,
    },

    // Защищенные
    {
        path: '/',
        element: Dashboard,
        public: false,
    },
    {
        path: '/dashboard',
        element: Dashboard,
        public: false,
    },
    {
        path: '/resources',
        element: Resources,
        public: false,
    },
    {
        path: '/resources/:id',
        element: ResourceDetail,
        public: false,
    },
    {
        path: '/offers',
        element: Offers,
        public: false,
    },
    {
        path: '/offers/:id',
        element: OfferDetail,
        public: false,
    },
    {
        path: '/integrations',
        element: Integrations,
        public: false,
    },
    {
        path: '/integrations/:id',
        element: IntegrationDetail,
        public: false,
    },
    {
        path: '/statistics',
        element: Statistics,
        public: false,
    },
    {
        path: '/finances',
        element: Finances,
        public: false,
    },
    {
        path: '/profile',
        element: Profile,
        public: false,
    },

    // Админ
    {
        path: '/admin/offers',
        element: Offers,
        public: false,
        adminOnly: true,
    },
    {
        path: '/admin/payments',
        element: Finances,
        public: false,
        adminOnly: true,
    },

    // 404
    {
        path: '*',
        element: NotFound,
        public: true,
    },
];

export default routes;