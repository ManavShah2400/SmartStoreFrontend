import React from 'react';
import { RefreshCw, WifiOff, FlaskConical } from 'lucide-react';
import { ago } from './posApi';

// Small pill that tells whether the store agent is sending data
const PosStatus = ({ agent }) => {
    if (!agent) return <span className="pill pill-warning"><WifiOff size={12} /> POS not connected</span>;
    const stale = !agent.last_seen_at || Date.now() - new Date(agent.last_seen_at).getTime() > 20 * 60 * 1000;
    if (agent.last_error) return <span className="pill pill-danger" title={agent.last_error}><WifiOff size={12} /> POS error · {ago(agent.last_seen_at)}</span>;
    return (
        <span className="pos-status">
            {agent.mode === 'mock' && <span className="pill pill-info" title="The store agent is sending sample data, not your real POS"><FlaskConical size={12} /> Sample data</span>}
            <span className={`pill ${stale ? 'pill-warning' : 'pill-success'}`}>
                <RefreshCw size={12} /> Synced {ago(agent.last_seen_at)}
            </span>
        </span>
    );
};

export default PosStatus;
