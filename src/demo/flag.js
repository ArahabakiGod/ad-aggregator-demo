// Demo mode is compiled in only when the build is made with VITE_DEMO=true.
export const DEMO = import.meta.env.VITE_DEMO === 'true';

if (DEMO && typeof document !== 'undefined') {
    document.title = 'Advertising Aggregator · Demo';
}
