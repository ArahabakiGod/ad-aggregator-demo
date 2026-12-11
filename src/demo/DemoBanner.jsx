import { DEMO } from './flag';

// Fixed ribbon shown only in demo builds.
const DemoBanner = () => {
    if (!DEMO) return null;
    return (
        <div
            role="status"
            style={{
                position: 'fixed', bottom: 0, left: 0, right: 0, zIndex: 2000,
                background: '#ffb300', color: '#1b1b1b', textAlign: 'center',
                font: '500 13px/1.2 Roboto, Arial, sans-serif', padding: '6px 12px',
            }}
        >
            Demo mode — data is fictional, changes are not saved
        </div>
    );
};
export default DemoBanner;
