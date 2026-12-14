import React, { useCallback, useEffect, useState } from 'react';
import { Copy, Plus, Trash2 } from 'lucide-react';
import { posGet, posSend, ago } from '../Reports/posApi';
import { handleError, handleSuccess } from '../Common/utils';
import '../Reports/Reports.css';

// Store Settings > POS Connection: create the key the store agent uses, see if it is syncing
const PosConnection = ({ storeId }) => {
    const [agents, setAgents] = useState([]);
    const [name, setName] = useState('Back office PC');
    const [newKey, setNewKey] = useState(null);
    const [busy, setBusy] = useState(false);

    const load = useCallback(async () => {
        try { setAgents(await posGet(`${storeId}/agents`)); } catch (err) { handleError(err.message); }
    }, [storeId]);
    useEffect(() => { if (storeId) load(); }, [storeId, load]);

    const create = async (e) => {
        e.preventDefault();
        setBusy(true);
        try {
            const agent = await posSend(`${storeId}/agents`, 'POST', { name });
            setNewKey(agent.key);
            load();
        } catch (err) { handleError(err.message); } finally { setBusy(false); }
    };

    const revoke = async (id) => {
        if (!window.confirm('Disconnect this agent? It will stop sending sales right away.')) return;
        try { await posSend(`${storeId}/agents/${id}`, 'DELETE'); handleSuccess('Agent disconnected'); load(); } catch (err) { handleError(err.message); }
    };

    return (
        <div className="pos-connection">
            <section className="pos-block">
                <div className="card-header">
                    <div>
                        <h3>Verifone POS connection</h3>
                        <p className="card-subtitle">A small SmartStore agent runs on a PC in your store, reads your Commander reports every few minutes and sends them here.</p>
                    </div>
                </div>
                <ol>
                    <li>Ask your Verifone dealer to turn on Commander XML/CGI access for a third-party back office and give you a user and password.</li>
                    <li>Create an agent key below and copy it.</li>
                    <li>On a PC on the store network, install the SmartStore agent and put the key and the Commander details in its settings.</li>
                    <li>Sales show up on the Dashboard and in Reports within a few minutes.</li>
                </ol>
                <form className="agent-form" onSubmit={create}>
                    <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Agent name, e.g. Back office PC" maxLength={100} />
                    <button className="btnInv" disabled={busy}><Plus size={16} /> Create agent key</button>
                </form>
                {newKey && (
                    <div className="key-box">
                        <code>{newKey}</code>
                        <button type="button" className="btn" onClick={() => { navigator.clipboard?.writeText(newKey); handleSuccess('Key copied'); }}><Copy size={14} /> Copy</button>
                    </div>
                )}
                {newKey && <p className="card-subtitle">Copy this key now. For safety it is not shown again.</p>}
            </section>

            <section className="pos-block pos-block-divided">
                <div className="card-header"><h3>Connected agents</h3></div>
                {agents.length === 0 ? <div className="empty-state">No agents yet</div> : (
                    <table className="inventory-table compact">
                        <thead><tr><th>Name</th><th>Key ends</th><th>Data</th><th>Last sync</th><th>Status</th><th></th></tr></thead>
                        <tbody>
                            {agents.map((a) => (
                                <tr key={a.id}>
                                    <td>{a.name}</td>
                                    <td>…{a.key_hint}</td>
                                    <td>{a.mode === 'mock' ? 'Sample data' : a.mode === 'live' ? 'Live POS' : '—'}</td>
                                    <td>{ago(a.last_seen_at)}</td>
                                    <td>{a.last_error ? <span className="status out-stock" title={a.last_error}>Error</span>
                                        : a.last_seen_at ? <span className="status in-stock">Syncing</span> : <span className="status low-stock">Waiting</span>}</td>
                                    <td><button className="btn delete" onClick={() => revoke(a.id)}><Trash2 size={14} /> Disconnect</button></td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                )}
            </section>
        </div>
    );
};

export default PosConnection;
