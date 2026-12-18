import React, { useEffect, useMemo, useState } from 'react';
import { Check } from 'lucide-react';
import { baseUrl, handleError, handleSuccess, apiError } from '../Common/utils';
import { fetchCatalog, refreshStoreSetup, saveModules } from '../Common/modules';
import './BusinessModules.css';

// Store Settings > Business & Modules: what kind of business this is and which
// parts of SmartStore it uses. Turning a module off hides it from every menu.
const BusinessModules = ({ storeId }) => {
    const isOwner = localStorage.getItem('role') === 'Owner';
    const [catalog, setCatalog] = useState(null);
    const [typeKey, setTypeKey] = useState('');
    const [customType, setCustomType] = useState('');
    const [modules, setModules] = useState([]);
    const [saved, setSaved] = useState({ type: '', modules: [] });
    const [busy, setBusy] = useState(false);

    useEffect(() => {
        let alive = true;
        (async () => {
            try {
                const [cat, setup] = await Promise.all([fetchCatalog(), refreshStoreSetup(storeId)]);
                if (!alive) return;
                setCatalog(cat);
                const current = setup?.businessType || '';
                const match = cat.businessTypes.find(t => t.label === current || t.key === current)
                    || (setup?.businessTypeKey && setup.businessTypeKey !== 'other' ? cat.businessTypes.find(t => t.key === setup.businessTypeKey) : null);
                setTypeKey(match ? match.key : (current ? 'other' : ''));
                setCustomType(match ? '' : current);
                setModules(setup?.modules || []);
                setSaved({ type: current, modules: setup?.modules || [] });
            } catch (err) {
                handleError(err.message);
            }
        })();
        return () => { alive = false; };
    }, [storeId]);

    const type = catalog?.businessTypes.find(t => t.key === typeKey);
    const typeLabel = typeKey === 'other' && customType.trim() ? customType.trim() : type?.label || '';
    const dirty = useMemo(() => typeLabel !== saved.type
        || modules.length !== saved.modules.length
        || modules.some(m => !saved.modules.includes(m)), [typeLabel, modules, saved]);

    const pickType = (t) => {
        if (!isOwner) return;
        setTypeKey(t.key);
        setModules(t.modules); // start from the usual set for this business; can be adjusted below
    };
    const toggle = (key) => {
        if (!isOwner) return;
        setModules(prev => prev.includes(key) ? prev.filter(k => k !== key) : [...prev, key]);
    };

    const save = async () => {
        if (!typeLabel) return handleError('Pick your type of business');
        setBusy(true);
        try {
            const res = await fetch(`${baseUrl}/store/storeId/${storeId}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${localStorage.getItem('token')}` },
                body: JSON.stringify({ business_type: typeLabel, modules }),
            });
            const result = await res.json();
            if (!result.success) return handleError(apiError(result));
            saveModules(result.data.modules);
            localStorage.setItem('businessType', typeLabel);
            setSaved({ type: typeLabel, modules: result.data.modules });
            handleSuccess('Saved. Your menu now shows only the modules you use.');
        } catch (err) {
            handleError(err);
        } finally {
            setBusy(false);
        }
    };

    if (!catalog) return <p className="page-subtitle">Loading…</p>;

    return (
        <div className="biz-modules">
            <section>
                <h3>Type of business</h3>
                <p className="card-subtitle">Picking one switches on the modules most businesses like yours use. You can change them below.</p>
                <div className="biz-type-grid">
                    {catalog.businessTypes.map(t => (
                        <button key={t.key} type="button" disabled={!isOwner}
                            className={`biz-type ${typeKey === t.key ? 'selected' : ''}`}
                            onClick={() => pickType(t)}>
                            <span className="biz-type-name">{t.label}</span>
                            <span className="biz-type-count">{t.modules.length} modules</span>
                            {typeKey === t.key && <Check size={16} className="biz-type-check" />}
                        </button>
                    ))}
                </div>
                {typeKey === 'other' && (
                    <input className="inputFieldProfile biz-other" placeholder="What kind of business? (optional)"
                        value={customType} disabled={!isOwner} onChange={(e) => setCustomType(e.target.value)} />
                )}
            </section>

            <section>
                <h3>Modules</h3>
                <p className="card-subtitle">Modules you turn off disappear from the menu, the dashboard and the daily activity log. Your data is kept.</p>
                <div className="module-list">
                    {catalog.modules.map(m => {
                        const on = modules.includes(m.key);
                        return (
                            <label key={m.key} className={`module-row ${on ? 'on' : ''}`}>
                                <div>
                                    <span className="module-name">{m.label}</span>
                                    <span className="module-desc">{m.description}</span>
                                </div>
                                <input type="checkbox" className="switch" checked={on} disabled={!isOwner}
                                    onChange={() => toggle(m.key)} aria-label={m.label} />
                            </label>
                        );
                    })}
                </div>
            </section>

            {isOwner ? (
                <div className="biz-actions">
                    {type && <button type="button" className="btn" disabled={busy} onClick={() => setModules(type.modules)}>Use recommended for {type.label}</button>}
                    <button type="button" className="btnInv" disabled={busy || !dirty} onClick={save}>{busy ? 'Saving…' : 'Save changes'}</button>
                </div>
            ) : <p className="card-subtitle">Only the store owner can change these.</p>}
        </div>
    );
};

export default BusinessModules;
