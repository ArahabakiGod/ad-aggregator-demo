import axios from '../lib/axios';

// База
class BaseApi {
    constructor(basePath) {
        this.basePath = basePath;
    }

    getAll(params = {}) {
        return axios.get(this.basePath, { params });
    }

    getById(id) {
        return axios.get(`${this.basePath}/${id}`);
    }

    create(data) {
        return axios.post(this.basePath, data);
    }

    update(id, data) {
        return axios.put(`${this.basePath}/${id}`, data);
    }

    patch(id, data) {
        return axios.patch(`${this.basePath}/${id}`, data);
    }

    delete(id) {
        return axios.delete(`${this.basePath}/${id}`);
    }
}

// Ресурсы пользователя
export class ResourcesApi extends BaseApi {
    constructor() {
        super('/resources');
    }

    verify(id, token) {
        return axios.get(`${this.basePath}/${id}/verify`, { params: { token } });
    }
}

// Рекламные предложения
export class OffersApi extends BaseApi {
    constructor() {
        super('/offers');
    }

    getRecommended(params = {}) {
        return axios.get(`${this.basePath}/recommended`, { params });
    }

    toggleStatus(id, active) {
        return axios.patch(`${this.basePath}/${id}/status`, null, { params: { active } });
    }
}

// Работа с интеграциями
export class IntegrationsApi extends BaseApi {
    constructor() {
        super('/integrations');
    }

    getByResource(resourceId) {
        return axios.get(`${this.basePath}/resource/${resourceId}`);
    }

    updateStatus(id, data) {
        return axios.patch(`${this.basePath}/${id}`, data);
    }
}

// Работа со статистикой
export class StatisticsApi extends BaseApi {
    constructor() {
        super('/statistics');
    }

    getResourceStatistics(resourceId, startDate, endDate) {
        return axios.get(`${this.basePath}/resource/${resourceId}`, {
            params: { startDate, endDate }
        });
    }

    getIntegrationStatistics(integrationId, startDate, endDate) {
        return axios.get(`${this.basePath}/integration/${integrationId}`, {
            params: { startDate, endDate }
        });
    }

    trackEvent(trackingId, data) {
        return axios.post(`/public/track/${trackingId}`, data);
    }

    importStatistics(data) {
        return axios.post('/admin/statistics/import', data);
    }
}

// Работа с платежами
export class PaymentsApi extends BaseApi {
    constructor() {
        super('/payments');
    }

    requestWithdrawal(data) {
        return axios.post(`${this.basePath}/withdrawal`, data);
    }

    getBalance() {
        return axios.get(`${this.basePath}/balance`);
    }

    getPaymentMethods() {
        return axios.get(`${this.basePath}/methods`);
    }

    updateStatus(id, status) {
        return axios.patch(`${this.basePath}/${id}/status`, null, { params: { status } });
    }
}

// Работа с пользователями
export class UsersApi extends BaseApi {
    constructor() {
        super('/users');
    }

    getProfile() {
        return axios.get(`${this.basePath}/profile`);
    }

    updateProfile(data) {
        return axios.put(`${this.basePath}/profile`, data);
    }
}

export const resourcesApi = new ResourcesApi();
export const offersApi = new OffersApi();
export const integrationsApi = new IntegrationsApi();
export const statisticsApi = new StatisticsApi();
export const paymentsApi = new PaymentsApi();
export const usersApi = new UsersApi();

export default {
    resources: resourcesApi,
    offers: offersApi,
    integrations: integrationsApi,
    statistics: statisticsApi,
    payments: paymentsApi,
    users: usersApi,
};