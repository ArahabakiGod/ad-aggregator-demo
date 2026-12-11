// axios adapter that answers every API call from in-memory fictional data.
// Only installed when DEMO is true (see lib/axios.js). Changes live until reload.
import * as seed from './data';
import { DEMO_USERS, buildStatistics } from './data';

const db = {
    resources: structuredClone(seed.resources),
    offers: structuredClone(seed.offers),
    integrations: structuredClone(seed.integrations),
    payments: structuredClone(seed.payments),
    profile: {},
};
let counter = 900;
const newId = () => `00000000-0000-4000-8000-${String(++counter).padStart(12, '0')}`;

const currentRole = () => {
    try {
        const email = localStorage.getItem('userEmail');
        return Object.values(DEMO_USERS).find((u) => u.email === email) || DEMO_USERS.USER;
    } catch { return DEMO_USERS.USER; }
};

const b64 = (o) => btoa(JSON.stringify(o)).replace(/=/g, '').replace(/\+/g, '-').replace(/\//g, '_');
export const fakeToken = (u) =>
    `${b64({ alg: 'none', typ: 'JWT' })}.${b64({ sub: u.email, userId: u.id, authorities: u.roles, exp: Math.floor(Date.now() / 1000) + 86400 })}.demo`;

const balance = () => {
    const sumOf = (t) => db.payments.filter((p) => p.type === t && p.status !== 'FAILED' && p.status !== 'CANCELLED').reduce((a, p) => a + p.amount + (t === 'OUTGOING' ? p.commissionAmount : 0), 0);
    return +(sumOf('INCOMING') - sumOf('OUTGOING')).toFixed(2);
};

function route(method, path, params, body) {
    let m;
    // auth
    if (method === 'post' && (path === '/auth/login' || path === '/auth/register')) {
        const u = Object.values(DEMO_USERS).find((x) => x.email === body?.email) || DEMO_USERS.USER;
        return { accessToken: fakeToken(u), refreshToken: 'demo-refresh', email: u.email };
    }
    if (method === 'post' && path === '/auth/refresh-token') {
        const u = currentRole();
        return { accessToken: fakeToken(u), refreshToken: 'demo-refresh', email: u.email };
    }
    // users
    if (path === '/users/profile') {
        const u = currentRole();
        if (method === 'put') db.profile = { ...db.profile, ...body };
        return { id: u.id, email: u.email, firstName: u.firstName, lastName: u.lastName, companyName: u.companyName, phoneNumber: u.phoneNumber, createdAt: seed.resources[0].createdAt, lastLogin: new Date().toISOString(), ...db.profile };
    }
    // payments
    if (path === '/payments/balance') return balance();
    if (path === '/payments/methods') return seed.paymentMethods;
    if (path === '/payments/withdrawal' && method === 'post') {
        const p = { id: newId(), userId: currentRole().id, userEmail: currentRole().email, type: 'OUTGOING', amount: Number(body.amount), currency: body.currency || 'USD', commissionAmount: +(body.amount * 0.02).toFixed(2), status: 'PENDING', paymentMethod: body.paymentMethod, externalReference: `DEMO-${counter}`, description: 'Withdrawal (demo)', periodStart: null, periodEnd: null, createdAt: new Date().toISOString(), processedAt: null };
        db.payments.unshift(p);
        return p;
    }
    if (path === '/payments' && method === 'get') return [...db.payments].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
    // statistics
    if (path === '/statistics') return buildStatistics(params?.startDate, params?.endDate);
    if ((m = path.match(/^\/statistics\/resource\/(.+)$/))) return buildStatistics(params?.startDate, params?.endDate, 0.6);
    if ((m = path.match(/^\/statistics\/integration\/(.+)$/))) {
        const it = db.integrations.find((x) => x.id === m[1]) || db.integrations[0];
        return { integrationId: it.id, resourceId: it.resourceId, resourceName: it.resourceName, adOfferId: it.adOfferId, adOfferTitle: it.adOfferTitle, startDate: params?.startDate, endDate: params?.endDate, daysActive: 30, status: it.status, isActive: it.isActive, summary: buildStatistics(params?.startDate, params?.endDate, 0.35).summary };
    }
    // offers
    if (path === '/offers/recommended') return db.offers.filter((o) => o.isActive).slice(0, Number(params?.limit) || 3);
    if ((m = path.match(/^\/offers\/([^/]+)\/status$/))) {
        const o = db.offers.find((x) => x.id === m[1]); if (o) o.isActive = params?.active === true || params?.active === 'true'; return o;
    }
    // generic CRUD collections
    const col = { '/resources': 'resources', '/offers': 'offers', '/integrations': 'integrations' };
    for (const [prefix, key] of Object.entries(col)) {
        if (path === prefix) {
            if (method === 'get') {
                let list = db[key];
                if (key === 'offers') {
                    if (params?.onlyActive === true || params?.onlyActive === 'true') list = list.filter((o) => o.isActive);
                    if (params?.category) list = list.filter((o) => o.category === params.category);
                    if (params?.payoutType) list = list.filter((o) => o.payoutType === params.payoutType);
                    if (params?.country) list = list.filter((o) => !o.geographicRestrictions.length || o.geographicRestrictions.includes(params.country));
                    if (params?.categories) list = list.filter((o) => String(params.categories).split(',').includes(o.category));
                    if (params?.size !== undefined) { // Spring Data Page shape
                        const size = Number(params.size) || 10, page = Number(params.page) || 0;
                        return { content: list.slice(page * size, (page + 1) * size), totalElements: list.length, totalPages: Math.max(1, Math.ceil(list.length / size)), number: page, size };
                    }
                }
                return list;
            }
            if (method === 'post') {
                const item = { id: newId(), createdAt: new Date().toISOString(), isVerified: false, verificationToken: `demo-${counter}`, ...body };
                if (key === 'integrations') {
                    const r = db.resources.find((x) => x.id === body.resourceId), o = db.offers.find((x) => x.id === body.adOfferId);
                    Object.assign(item, { userId: currentRole().id, resourceName: r?.name, adOfferTitle: o?.title, integrationCode: `<script src="https://cdn.example.com/ad.js?t=demo-${counter}"></script>`, trackingUrl: `https://track.example.com/c/demo-${counter}`, status: 'PENDING', isActive: false, startDate: new Date().toISOString(), endDate: null });
                }
                db[key].unshift(item);
                return item;
            }
        }
        if (path.startsWith(`${prefix}/`)) {
            const id = path.split('/')[2];
            const idx = db[key].findIndex((x) => x.id === id);
            if (path.endsWith('/verify')) return { verified: true };
            if (idx < 0) return undefined;
            if (method === 'get') return db[key][idx];
            if (method === 'put' || method === 'patch') { db[key][idx] = { ...db[key][idx], ...body }; if (key === 'integrations' && body?.status) db[key][idx].isActive = body.status === 'ACTIVE'; return db[key][idx]; }
            if (method === 'delete') { db[key].splice(idx, 1); return ''; }
        }
    }
    if ((m = path.match(/^\/integrations\/resource\/(.+)$/))) return db.integrations.filter((i) => i.resourceId === m[1]);
    return undefined;
}

export const demoAdapter = async (config) => {
    const method = (config.method || 'get').toLowerCase();
    const path = (config.url || '').replace(/^https?:\/\/[^/]+/, '').replace(/^\/api(?=\/)/, '');
    let body = config.data;
    if (typeof body === 'string') { try { body = JSON.parse(body); } catch { /* keep */ } }
    await new Promise((r) => setTimeout(r, 120));
    const data = route(method, path, config.params, body);
    const mk = (status, d) => ({ data: d, status, statusText: String(status), headers: {}, config, request: {} });
    if (data === undefined) {
        const err = new Error(`Demo: no mock for ${method.toUpperCase()} ${path}`);
        err.config = config; err.response = mk(404, { message: 'Not found (demo)' });
        throw err;
    }
    return mk(200, data);
};
