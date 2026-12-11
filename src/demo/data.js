// Fictional seed data for the static portfolio demo. Nothing here is real.
const uuid = (n) => `00000000-0000-4000-8000-${String(n).padStart(12, '0')}`;
const day = (offset) => {
    const d = new Date();
    d.setDate(d.getDate() + offset);
    return d.toISOString().split('T')[0];
};
const iso = (offset) => `${day(offset)}T10:00:00`;

export const DEMO_USERS = {
    USER: { id: uuid(1), email: 'demo.user@example.com', roles: 'ROLE_USER', firstName: 'Alex', lastName: 'Morgan', companyName: 'Morgan Media (demo)', phoneNumber: '+000 000 0001' },
    ADMIN: { id: uuid(2), email: 'demo.admin@example.com', roles: 'ROLE_ADMIN,ROLE_USER', firstName: 'Dana', lastName: 'Reyes', companyName: 'Platform Team (demo)', phoneNumber: '+000 000 0002' },
    PARTNER: { id: uuid(3), email: 'demo.partner@example.com', roles: 'ROLE_PARTNER,ROLE_USER', firstName: 'Sam', lastName: 'Ivers', companyName: 'Northwind Ads (demo)', phoneNumber: '+000 000 0003' },
};

export const resources = [
    { id: uuid(101), name: 'Tech Weekly Blog', type: 'BLOG', url: 'https://tech-weekly.example.com', description: 'Weekly gadget and software reviews', monthlyVisitors: 84000, primaryLanguage: 'en', primaryCountry: 'US', contentCategories: ['TECH', 'GADGETS'], isVerified: true, verificationToken: 'demo-token-a1', createdAt: iso(-120) },
    { id: uuid(102), name: 'Trail Buddy App', type: 'MOBILE_APP', url: 'https://trailbuddy.example.com', description: 'Hiking route planner', monthlyVisitors: 31000, primaryLanguage: 'en', primaryCountry: 'DE', contentCategories: ['TRAVEL', 'SPORT'], isVerified: true, verificationToken: 'demo-token-b2', createdAt: iso(-90) },
    { id: uuid(103), name: 'Cooking Notes', type: 'WEBSITE', url: 'https://cooking-notes.example.com', description: 'Recipes and kitchen tips', monthlyVisitors: 52000, primaryLanguage: 'en', primaryCountry: 'GB', contentCategories: ['FOOD'], isVerified: false, verificationToken: 'demo-token-c3', createdAt: iso(-20) },
];

export const offers = [
    { id: uuid(201), title: 'CloudBox Storage — free 30-day trial', description: 'Cloud storage for teams. Pay per registered trial.', partnerId: 'p-1', partnerName: 'CloudBox (fictional)', imageUrl: '', landingUrl: 'https://cloudbox.example.com', payoutType: 'CPA', payoutAmount: 12.5, currency: 'USD', geographicRestrictions: ['US', 'GB', 'DE'], category: 'SOFTWARE', isActive: true, startDate: iso(-200), endDate: iso(160) },
    { id: uuid(202), title: 'FitPulse Tracker — spring sale', description: 'Wearable fitness tracker, pay per click.', partnerId: 'p-2', partnerName: 'FitPulse (fictional)', imageUrl: '', landingUrl: 'https://fitpulse.example.com', payoutType: 'CPC', payoutAmount: 0.35, currency: 'USD', geographicRestrictions: ['US', 'CA'], category: 'HEALTH', isActive: true, startDate: iso(-100), endDate: iso(80) },
    { id: uuid(203), title: 'Voyago Flights — newsletter signup', description: 'Flight deals aggregator, pay per lead.', partnerId: 'p-3', partnerName: 'Voyago (fictional)', imageUrl: '', landingUrl: 'https://voyago.example.com', payoutType: 'CPL', payoutAmount: 2.1, currency: 'EUR', geographicRestrictions: ['DE', 'FR', 'GB'], category: 'TRAVEL', isActive: true, startDate: iso(-60), endDate: iso(120) },
    { id: uuid(204), title: 'PixelForge Game Launch', description: 'Mobile RPG install campaign (CPI).', partnerId: 'p-4', partnerName: 'PixelForge (fictional)', imageUrl: '', landingUrl: 'https://pixelforge.example.com', payoutType: 'CPI', payoutAmount: 1.8, currency: 'USD', geographicRestrictions: [], category: 'GAMES', isActive: true, startDate: iso(-30), endDate: iso(150) },
    { id: uuid(205), title: 'BrightBank Cashback Card', description: 'Fixed payout per approved application.', partnerId: 'p-5', partnerName: 'BrightBank (fictional)', imageUrl: '', landingUrl: 'https://brightbank.example.com', payoutType: 'FIXED', payoutAmount: 25, currency: 'USD', geographicRestrictions: ['US'], category: 'FINANCE', isActive: false, startDate: iso(-300), endDate: iso(-10) },
];

export const integrations = [
    { id: uuid(301), userId: uuid(1), resourceId: uuid(101), resourceName: 'Tech Weekly Blog', adOfferId: uuid(201), adOfferTitle: offers[0].title, integrationCode: '<script src="https://cdn.example.com/ad.js?t=demo-301"></script>', trackingUrl: 'https://track.example.com/c/demo-301', status: 'ACTIVE', isActive: true, startDate: iso(-80), endDate: null, createdAt: iso(-81) },
    { id: uuid(302), userId: uuid(1), resourceId: uuid(102), resourceName: 'Trail Buddy App', adOfferId: uuid(202), adOfferTitle: offers[1].title, integrationCode: '<script src="https://cdn.example.com/ad.js?t=demo-302"></script>', trackingUrl: 'https://track.example.com/c/demo-302', status: 'ACTIVE', isActive: true, startDate: iso(-55), endDate: null, createdAt: iso(-56) },
    { id: uuid(303), userId: uuid(1), resourceId: uuid(101), resourceName: 'Tech Weekly Blog', adOfferId: uuid(203), adOfferTitle: offers[2].title, integrationCode: '<script src="https://cdn.example.com/ad.js?t=demo-303"></script>', trackingUrl: 'https://track.example.com/c/demo-303', status: 'PAUSED', isActive: false, startDate: iso(-40), endDate: null, createdAt: iso(-41) },
    { id: uuid(304), userId: uuid(1), resourceId: uuid(103), resourceName: 'Cooking Notes', adOfferId: uuid(204), adOfferTitle: offers[3].title, integrationCode: '<script src="https://cdn.example.com/ad.js?t=demo-304"></script>', trackingUrl: 'https://track.example.com/c/demo-304', status: 'PENDING', isActive: false, startDate: iso(-5), endDate: null, createdAt: iso(-5) },
];

export const payments = [
    { id: uuid(401), userId: uuid(1), userEmail: DEMO_USERS.USER.email, type: 'INCOMING', amount: 412.4, currency: 'USD', commissionAmount: 0, status: 'COMPLETED', paymentMethod: 'SYSTEM', externalReference: 'DEMO-0001', description: 'Earnings for the previous period', periodStart: iso(-60), periodEnd: iso(-31), createdAt: iso(-30), processedAt: iso(-30) },
    { id: uuid(402), userId: uuid(1), userEmail: DEMO_USERS.USER.email, type: 'OUTGOING', amount: 250, currency: 'USD', commissionAmount: 5, status: 'COMPLETED', paymentMethod: 'BANK_TRANSFER', externalReference: 'DEMO-0002', description: 'Withdrawal', periodStart: null, periodEnd: null, createdAt: iso(-24), processedAt: iso(-22) },
    { id: uuid(403), userId: uuid(1), userEmail: DEMO_USERS.USER.email, type: 'INCOMING', amount: 538.9, currency: 'USD', commissionAmount: 0, status: 'COMPLETED', paymentMethod: 'SYSTEM', externalReference: 'DEMO-0003', description: 'Earnings for the last period', periodStart: iso(-30), periodEnd: iso(-1), createdAt: iso(-1), processedAt: iso(-1) },
    { id: uuid(404), userId: uuid(1), userEmail: DEMO_USERS.USER.email, type: 'OUTGOING', amount: 100, currency: 'USD', commissionAmount: 2, status: 'PENDING', paymentMethod: 'PAYPAL', externalReference: 'DEMO-0004', description: 'Withdrawal', periodStart: null, periodEnd: null, createdAt: iso(-2), processedAt: null },
];

export const paymentMethods = [
    { id: 'BANK_TRANSFER', name: 'Bank transfer', supportedCurrencies: ['USD', 'EUR'] },
    { id: 'PAYPAL', name: 'PayPal', supportedCurrencies: ['USD', 'EUR'] },
    { id: 'CRYPTO', name: 'Crypto wallet', supportedCurrencies: ['USD'] },
];

// Deterministic pseudo-random so every build looks the same.
const rnd = (i, salt) => { const x = Math.sin(i * 12.9898 + salt * 78.233) * 43758.5453; return x - Math.floor(x); };

export function buildStatistics(startDate, endDate, scale = 1) {
    const start = new Date(startDate || day(-30));
    const end = new Date(endDate || day(0));
    const dailyStatistics = [];
    let i = 0;
    for (let d = new Date(start); d <= end; d.setDate(d.getDate() + 1), i++) {
        const trend = 1 + i * 0.012;
        const impressions = Math.round((2800 + rnd(i, 1) * 1800) * trend * scale);
        const clicks = Math.round(impressions * (0.018 + rnd(i, 2) * 0.012));
        const actions = Math.round(clicks * (0.05 + rnd(i, 3) * 0.05));
        dailyStatistics.push({
            date: d.toISOString().split('T')[0], impressions, clicks, actions,
            ctr: +((clicks / impressions) * 100).toFixed(2),
            earnings: +(clicks * 0.14 + actions * 4.2).toFixed(2),
        });
    }
    const sum = (k) => dailyStatistics.reduce((a, r) => a + Number(r[k]), 0);
    const totalImpressions = sum('impressions'), totalClicks = sum('clicks');
    const totalEarnings = +sum('earnings').toFixed(2);
    const summary = {
        totalImpressions, totalClicks, totalActions: sum('actions'),
        avgCtr: totalImpressions ? +((totalClicks / totalImpressions) * 100).toFixed(2) : 0,
        totalEarnings, confirmedEarnings: +(totalEarnings * 0.8).toFixed(2),
        dailyStatistics,
        geographyData: { US: Math.round(totalClicks * 0.42), DE: Math.round(totalClicks * 0.2), GB: Math.round(totalClicks * 0.17), FR: Math.round(totalClicks * 0.11), CA: Math.round(totalClicks * 0.1) },
        deviceData: { desktop: Math.round(totalClicks * 0.52), mobile: Math.round(totalClicks * 0.41), tablet: Math.round(totalClicks * 0.07) },
    };
    // Dashboard reads the totals at top level, Statistics page reads `.summary`.
    return { ...summary, summary };
}
