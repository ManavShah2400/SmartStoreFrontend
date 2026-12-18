import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
    FileUp, Camera, Settings2, Send, Check, X, RotateCcw, ArrowUp, ArrowDown, Sparkles, FileText, Trash2, Plus,
} from 'lucide-react';
import { handleError, handleSuccess } from '../Common/utils';
import { api, money, cost, suggestPrice, marginOf } from './scanApi';
import './ScanInvoice.css';

const STATUS = {
    pending: ['Waiting for POS', 'pill-info'],
    sent: ['Sending', 'pill-info'],
    applied: ['On POS', 'pill-success'],
    failed: ['Needs manual entry', 'pill-danger'],
    cancelled: ['Cancelled', ''],
};
const timeAgo = (ts) => new Date(ts).toLocaleString('en-US', { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' });

// ---------- Departments & margins ----------

const DepartmentsModal = ({ storeId, departments, onClose, onChange }) => {
    const [rows, setRows] = useState(departments.map((d) => ({ ...d, margin_pct: Number(d.margin_pct) })));
    const [adding, setAdding] = useState({ name: '', margin_pct: 30, pos_dept_number: '' });
    const [busy, setBusy] = useState(false);
    const edit = (id, field, value) => setRows((r) => r.map((d) => (d.id === id ? { ...d, [field]: value, dirty: true } : d)));

    const save = async () => {
        setBusy(true);
        try {
            for (const d of rows.filter((x) => x.dirty)) {
                await api(`/invoice-scan/${storeId}/departments/${d.id}`, { method: 'PUT', body: d });
            }
            if (adding.name.trim()) await api(`/invoice-scan/${storeId}/departments`, { method: 'POST', body: adding });
            handleSuccess('Departments saved');
            await onChange();
            onClose();
        } catch (err) {
            handleError(err.message);
        } finally {
            setBusy(false);
        }
    };
    const remove = async (d) => {
        try {
            await api(`/invoice-scan/${storeId}/departments/${d.id}`, { method: 'DELETE' });
            setRows((r) => r.filter((x) => x.id !== d.id));
            await onChange();
        } catch (err) {
            handleError(err.message);
        }
    };

    return (
        <div className="si-modal-overlay" onClick={onClose}>
            <div className="si-modal" onClick={(e) => e.stopPropagation()} role="dialog" aria-label="Departments and margins">
                <div className="si-modal-head">
                    <div>
                        <h2>Departments &amp; margins</h2>
                        <p className="si-muted">Suggested price = unit cost ÷ (1 − margin), rounded up to the next price ending in 9¢.
                            The POS department # tells the register where new items go.</p>
                    </div>
                    <button type="button" className="si-icon-btn" onClick={onClose} aria-label="Close"><X size={18} /></button>
                </div>
                <table className="inventory-table compact si-dept-table">
                    <thead><tr><th>Department</th><th className="num">Target margin</th><th>POS dept #</th><th className="num">Example: $1.00 cost</th><th /></tr></thead>
                    <tbody>
                        {rows.map((d) => (
                            <tr key={d.id}>
                                <td><input className="si-input" value={d.name} onChange={(e) => edit(d.id, 'name', e.target.value)} /></td>
                                <td className="num">
                                    <span className="si-suffix"><input className="si-input si-num" type="number" min="0" max="94" step="0.5"
                                        value={d.margin_pct} onChange={(e) => edit(d.id, 'margin_pct', e.target.value)} />%</span>
                                </td>
                                <td><input className="si-input si-short" value={d.pos_dept_number || ''} placeholder="—"
                                    onChange={(e) => edit(d.id, 'pos_dept_number', e.target.value)} /></td>
                                <td className="num si-muted">{money(suggestPrice(1, d.margin_pct))}</td>
                                <td><button type="button" className="si-icon-btn danger" onClick={() => remove(d)} aria-label={`Delete ${d.name}`}><Trash2 size={16} /></button></td>
                            </tr>
                        ))}
                        <tr className="si-add-row">
                            <td><input className="si-input" placeholder="New department" value={adding.name}
                                onChange={(e) => setAdding({ ...adding, name: e.target.value })} /></td>
                            <td className="num"><span className="si-suffix"><input className="si-input si-num" type="number" value={adding.margin_pct}
                                onChange={(e) => setAdding({ ...adding, margin_pct: e.target.value })} />%</span></td>
                            <td><input className="si-input si-short" placeholder="—" value={adding.pos_dept_number}
                                onChange={(e) => setAdding({ ...adding, pos_dept_number: e.target.value })} /></td>
                            <td className="num si-muted">{money(suggestPrice(1, adding.margin_pct))}</td>
                            <td><Plus size={16} className="si-muted" /></td>
                        </tr>
                    </tbody>
                </table>
                <div className="si-modal-actions">
                    <button type="button" className="btn" onClick={onClose}>Cancel</button>
                    <button type="button" className="btnInv" onClick={save} disabled={busy}>{busy ? 'Saving…' : 'Save'}</button>
                </div>
            </div>
        </div>
    );
};

// ---------- Upload ----------

const UploadCard = ({ onFile, busy }) => {
    const [drag, setDrag] = useState(false);
    const fileRef = useRef(null);
    const camRef = useRef(null);
    const pick = (e) => {
        const f = e.target.files?.[0];
        e.target.value = '';
        if (f) onFile(f);
    };
    return (
        <div
            className={`si-drop ${drag ? 'drag' : ''} ${busy ? 'busy' : ''}`}
            onDragOver={(e) => { e.preventDefault(); setDrag(true); }}
            onDragLeave={() => setDrag(false)}
            onDrop={(e) => { e.preventDefault(); setDrag(false); const f = e.dataTransfer.files?.[0]; if (f) onFile(f); }}
        >
            {busy ? (
                <>
                    <div className="si-spinner" />
                    <h3>Reading the invoice…</h3>
                    <p className="si-muted">Finding UPCs, quantities and costs. A long invoice can take up to a minute.</p>
                </>
            ) : (
                <>
                    <div className="si-drop-icon"><FileUp size={26} /></div>
                    <h3>Drop a vendor invoice here</h3>
                    <p className="si-muted">PDF, photo (JPG, PNG) or the distributor's CSV export. Any vendor layout.</p>
                    <div className="si-drop-actions">
                        <button type="button" className="btnInv" onClick={() => fileRef.current?.click()}><FileText size={16} /> Choose file</button>
                        <button type="button" className="btn" onClick={() => camRef.current?.click()}><Camera size={16} /> Take photo</button>
                    </div>
                    <input ref={fileRef} type="file" hidden accept=".pdf,.csv,.txt,image/jpeg,image/png,image/webp,application/pdf,text/csv" onChange={pick} />
                    <input ref={camRef} type="file" hidden accept="image/*" capture="environment" onChange={pick} />
                </>
            )}
        </div>
    );
};

// ---------- Review ----------

const buildRow = (l, deptById, keepHigher) => {
    const dept = deptById.get(l.department_id);
    const suggested = dept ? suggestPrice(l.unit_cost, dept.margin_pct) : null;
    let price = suggested;
    if (l.current_price && (!suggested || (keepHigher && l.current_price > suggested))) price = l.current_price;
    const posPrice = l.pos?.price ?? null;
    return {
        ...l,
        key: l.idx,
        include: true,
        inventory_id: l.match?.inventory_id || null,
        suggested,
        sell_price: price ? price.toFixed(2) : '',
        priceTouched: false,
        sendTouched: false,
        send_to_pos: !!l.upc && !!price && (posPrice === null || Number(posPrice) !== Number(price)),
    };
};

const MatchBadge = ({ row, onUnlink }) => {
    if (!row.inventory_id) {
        return row.pos
            ? <span className="pill pill-info" title={`Already on the POS at ${money(row.pos.price)}`}>New to inventory · on POS</span>
            : <span className="pill pill-info">New item</span>;
    }
    if (row.match_type === 'name') {
        return (
            <span className="si-match">
                <span className="pill pill-warning" title={`Matched by name to "${row.match?.name}"`}>Check: {row.match?.name}</span>
                <button type="button" className="link-btn" onClick={onUnlink}>Not this</button>
            </span>
        );
    }
    return <span className="pill pill-success">In inventory</span>;
};

const Review = ({ scan, departments, storeId, onDone, onDiscard, onEditDepartments }) => {
    const deptById = useMemo(() => new Map(departments.map((d) => [d.id, d])), [departments]);
    const [keepHigher, setKeepHigher] = useState(true);
    const [rows, setRows] = useState(() => scan.lines.map((l) => buildRow(l, deptById, true)));
    const [header, setHeader] = useState({
        vendor: scan.vendor || '', invoice_number: scan.invoice_number || '',
        invoice_date: scan.invoice_date ? String(scan.invoice_date).slice(0, 10) : '', total: scan.total_amount ?? '',
    });
    const [addStock, setAddStock] = useState(true);
    const [asExpense, setAsExpense] = useState(false);
    const [expense, setExpense] = useState({ category: 'Merchandise', payment_method: 'EFT' });
    const [bulkDept, setBulkDept] = useState('');
    const [saving, setSaving] = useState(false);

    // Margins edited in the Departments window flow into rows whose price was not typed by hand
    useEffect(() => {
        setRows((rs) => rs.map((r) => {
            const dept = deptById.get(Number(r.department_id));
            const suggested = dept ? suggestPrice(r.unit_cost, dept.margin_pct) : null;
            return r.priceTouched ? { ...r, suggested } : withPrice({ ...r, suggested }, keepHigher);
        }));
    }, [deptById]); // eslint-disable-line react-hooks/exhaustive-deps

    const withPrice = (r, keep) => {
        let price = r.suggested;
        if (r.current_price && (!price || (keep && r.current_price > price))) price = r.current_price;
        const next = { ...r, sell_price: price ? price.toFixed(2) : r.sell_price };
        if (!r.sendTouched) next.send_to_pos = defaultSend(next);
        return next;
    };
    const defaultSend = (r) => {
        const posPrice = r.pos?.price ?? null;
        return !!r.upc && Number(r.sell_price) > 0 && (posPrice === null || Number(posPrice) !== Number(r.sell_price));
    };

    const update = (key, patch) => setRows((rs) => rs.map((r) => {
        if (r.key !== key) return r;
        let next = { ...r, ...patch };
        if ('department_id' in patch || 'unit_cost' in patch) {
            const dept = deptById.get(Number(next.department_id));
            next.suggested = dept ? suggestPrice(next.unit_cost, dept.margin_pct) : null;
            if (!next.priceTouched) next = withPrice(next, keepHigher);
        }
        if ('sell_price' in patch) {
            next.priceTouched = true;
            if (!next.sendTouched) next.send_to_pos = defaultSend(next);
        }
        if ('send_to_pos' in patch) next.sendTouched = true;
        if ('upc' in patch && !next.sendTouched) next.send_to_pos = defaultSend(next);
        return next;
    }));

    const toggleKeepHigher = (v) => {
        setKeepHigher(v);
        setRows((rs) => rs.map((r) => (r.priceTouched ? r : withPrice(r, v))));
    };
    const useAllSuggested = () => setRows((rs) => rs.map((r) => (r.suggested
        ? { ...r, sell_price: r.suggested.toFixed(2), priceTouched: true, send_to_pos: r.sendTouched ? r.send_to_pos : defaultSend({ ...r, sell_price: r.suggested }) }
        : r)));
    const applyBulkDept = (id) => {
        setBulkDept('');
        if (!id) return;
        rows.filter((r) => r.include).forEach((r) => update(r.key, { department_id: Number(id) }));
    };

    const chosen = rows.filter((r) => r.include);
    const stats = {
        items: chosen.length,
        fresh: chosen.filter((r) => !r.inventory_id).length,
        toPos: chosen.filter((r) => r.send_to_pos).length,
        costUp: chosen.filter((r) => r.old_cost && r.unit_cost > r.old_cost + 0.004).length,
        noDept: chosen.filter((r) => !r.department_id).length,
        units: chosen.reduce((s, r) => s + (Number(r.case_qty) || 0) * (Number(r.units_per_case) || 1), 0),
    };
    const allOn = rows.length > 0 && rows.every((r) => r.include);

    const submit = async () => {
        const missing = chosen.find((r) => !(Number(r.sell_price) > 0));
        if (missing) return handleError(`Set a selling price for ${missing.description}`);
        setSaving(true);
        try {
            const result = await api(`/invoice-scan/${storeId}/${scan.id}/apply`, {
                method: 'POST',
                body: {
                    lines: rows.map((r) => ({
                        include: r.include, inventory_id: r.inventory_id, upc: r.upc, description: r.description, size: r.size,
                        units_per_case: r.units_per_case, case_qty: r.case_qty, unit_cost: r.unit_cost, sell_price: r.sell_price,
                        department_id: r.department_id, send_to_pos: r.send_to_pos, vendor_code: r.vendor_code,
                    })),
                    add_stock: addStock,
                    header: { ...header, total: header.total === '' ? null : header.total },
                    expense: asExpense ? expense : null,
                },
            });
            onDone(result.data);
        } catch (err) {
            handleError(err.message);
        } finally {
            setSaving(false);
        }
    };

    return (
        <>
            <div className="card si-invoice-head">
                <div className="si-fields">
                    <label>Vendor<input className="si-input" value={header.vendor} onChange={(e) => setHeader({ ...header, vendor: e.target.value })} /></label>
                    <label>Invoice #<input className="si-input" value={header.invoice_number} onChange={(e) => setHeader({ ...header, invoice_number: e.target.value })} /></label>
                    <label>Date<input className="si-input" type="date" value={header.invoice_date} onChange={(e) => setHeader({ ...header, invoice_date: e.target.value })} /></label>
                    <label>Total<input className="si-input" type="number" step="0.01" value={header.total} onChange={(e) => setHeader({ ...header, total: e.target.value })} /></label>
                </div>
                <div className="si-stats">
                    <div><b>{stats.items}</b><span>items</span></div>
                    <div><b>{stats.fresh}</b><span>new</span></div>
                    <div className={stats.costUp ? 'warn' : ''}><b>{stats.costUp}</b><span>cost went up</span></div>
                    <div className="brand"><b>{stats.toPos}</b><span>prices to POS</span></div>
                </div>
                <p className="si-source si-muted">
                    <Sparkles size={13} /> Read from <b>{scan.file_name || 'upload'}</b>
                    {scan.source === 'mock' ? ' (sample data: INVOICE_PARSER=mock)' : scan.source === 'csv' ? ' (CSV)' : ''}. Check costs and UPCs before adding.
                </p>
            </div>

            <div className="si-toolbar">
                <label className="si-check"><input type="checkbox" checked={keepHigher} onChange={(e) => toggleKeepHigher(e.target.checked)} /> Don't lower current prices</label>
                <button type="button" className="btn" onClick={useAllSuggested}>Use all suggested prices</button>
                <select className="si-input si-select" value={bulkDept} onChange={(e) => applyBulkDept(e.target.value)}>
                    <option value="">Set department for checked…</option>
                    {departments.map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}
                </select>
                <button type="button" className="btn" onClick={onEditDepartments}><Settings2 size={16} /> Margins</button>
            </div>

            <div className="si-table-wrap">
                <table className="inventory-table si-table">
                    <thead>
                        <tr>
                            <th><input type="checkbox" checked={allOn} onChange={(e) => setRows((rs) => rs.map((r) => ({ ...r, include: e.target.checked })))} aria-label="Select all" /></th>
                            <th>Item</th>
                            <th className="num">Received</th>
                            <th className="num">Unit cost</th>
                            <th>Department</th>
                            <th className="num">Current</th>
                            <th className="num">New price</th>
                            <th className="num">Margin</th>
                            <th className="center">To POS</th>
                        </tr>
                    </thead>
                    <tbody>
                        {rows.map((r) => {
                            const m = marginOf(r.sell_price, r.unit_cost);
                            const dept = deptById.get(Number(r.department_id));
                            const costDelta = r.old_cost ? r.unit_cost - r.old_cost : 0;
                            const priceDelta = r.current_price ? Number(r.sell_price) - r.current_price : 0;
                            return (
                                <tr key={r.key} className={r.include ? '' : 'off'}>
                                    <td><input type="checkbox" checked={r.include} onChange={(e) => update(r.key, { include: e.target.checked })} aria-label={`Include ${r.description}`} /></td>
                                    <td className="si-item">
                                        <div className="si-item-name">{r.description}</div>
                                        <div className="si-item-meta">
                                            <input className={`si-upc ${r.upc ? '' : 'missing'}`} value={r.upc || ''} placeholder="Add UPC"
                                                onChange={(e) => update(r.key, { upc: e.target.value.replace(/\D/g, '') || null })} aria-label="UPC" />
                                            {r.size && <span>{r.size}</span>}
                                            <MatchBadge row={r} onUnlink={() => update(r.key, { inventory_id: null, match_type: null })} />
                                        </div>
                                    </td>
                                    <td className="num si-received">
                                        <b>{(Number(r.case_qty) || 0) * (Number(r.units_per_case) || 1)}</b>
                                        <span>{r.case_qty ?? '—'} × {r.units_per_case || 1}</span>
                                    </td>
                                    <td className="num">
                                        <div>{cost(r.unit_cost)}</div>
                                        {Math.abs(costDelta) >= 0.005 && (
                                            <span className={`si-delta ${costDelta > 0 ? 'up' : 'down'}`}>
                                                {costDelta > 0 ? <ArrowUp size={11} /> : <ArrowDown size={11} />}{cost(Math.abs(costDelta))}
                                            </span>
                                        )}
                                    </td>
                                    <td>
                                        <select className={`si-input si-select ${r.department_id ? '' : 'missing'}`} value={r.department_id || ''}
                                            onChange={(e) => update(r.key, { department_id: e.target.value ? Number(e.target.value) : null })}>
                                            <option value="">Pick…</option>
                                            {departments.map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}
                                        </select>
                                    </td>
                                    <td className="num si-muted">{money(r.current_price)}</td>
                                    <td className="num">
                                        <div className="si-price">
                                            <span>$</span>
                                            <input className="si-input si-num" type="number" step="0.01" min="0" value={r.sell_price}
                                                onChange={(e) => update(r.key, { sell_price: e.target.value })} aria-label="New price" />
                                        </div>
                                        <div className="si-hint">
                                            {r.suggested && Number(r.sell_price) !== r.suggested
                                                ? <button type="button" className="link-btn" onClick={() => update(r.key, { sell_price: r.suggested.toFixed(2) })}>Suggested {money(r.suggested)}</button>
                                                : r.suggested ? <span>Suggested{dept ? ` (${Number(dept.margin_pct)}%)` : ''}</span> : null}
                                            {Math.abs(priceDelta) >= 0.005 && (
                                                <span className={`si-delta ${priceDelta > 0 ? 'up-good' : 'down'}`}>{priceDelta > 0 ? '+' : '−'}{money(Math.abs(priceDelta))}</span>
                                            )}
                                        </div>
                                    </td>
                                    <td className={`num ${m !== null && dept && m < Number(dept.margin_pct) - 0.5 ? 'si-low' : ''}`}>{m === null ? '—' : `${m.toFixed(1)}%`}</td>
                                    <td className="center">
                                        <label className="si-switch" title={r.upc ? '' : 'Needs a UPC'}>
                                            <input type="checkbox" disabled={!r.upc} checked={!!r.send_to_pos && !!r.upc}
                                                onChange={(e) => update(r.key, { send_to_pos: e.target.checked })} />
                                            <span />
                                        </label>
                                    </td>
                                </tr>
                            );
                        })}
                    </tbody>
                </table>
            </div>

            <div className="si-footer">
                <div className="si-footer-opts">
                    <label className="si-check"><input type="checkbox" checked={addStock} onChange={(e) => setAddStock(e.target.checked)} /> Add {stats.units} units to stock</label>
                    <label className="si-check"><input type="checkbox" checked={asExpense} onChange={(e) => setAsExpense(e.target.checked)} /> Save as expense</label>
                    {asExpense && (
                        <>
                            <input className="si-input si-short-lg" value={expense.category} onChange={(e) => setExpense({ ...expense, category: e.target.value })} aria-label="Expense category" />
                            <select className="si-input si-select" value={expense.payment_method} onChange={(e) => setExpense({ ...expense, payment_method: e.target.value })}>
                                <option>EFT</option><option>Cash</option><option>Cheque</option>
                            </select>
                        </>
                    )}
                    {stats.noDept > 0 && <span className="si-warn-text">{stats.noDept} without a department</span>}
                </div>
                <div className="si-footer-btns">
                    <button type="button" className="btn" onClick={onDiscard}>Discard</button>
                    <button type="button" className="btnInv" onClick={submit} disabled={saving || !stats.items}>
                        <Check size={16} /> {saving ? 'Adding…' : `Add ${stats.items} items${stats.toPos ? ` · send ${stats.toPos} prices to POS` : ''}`}
                    </button>
                </div>
            </div>
        </>
    );
};

// ---------- POS price queue ----------

const PriceQueue = ({ storeId }) => {
    const [data, setData] = useState({ data: [], counts: {} });
    const [loading, setLoading] = useState(true);
    const load = useCallback(async () => {
        try {
            setData(await api(`/pos/${storeId}/price-changes`));
        } catch (err) {
            handleError(err.message);
        } finally {
            setLoading(false);
        }
    }, [storeId]);
    useEffect(() => { load(); const t = setInterval(load, 30000); return () => clearInterval(t); }, [load]);
    const act = async (c, how) => {
        try {
            await api(`/pos/${storeId}/price-changes/${c.id}${how === 'retry' ? '/retry' : ''}`, { method: how === 'retry' ? 'POST' : 'DELETE' });
            load();
        } catch (err) {
            handleError(err.message);
        }
    };
    const { counts } = data;
    return (
        <>
            <div className="si-note">
                <Send size={16} />
                <div>
                    The store agent picks up waiting prices every few minutes and writes them to the Verifone price book.
                    <b> Writing prices to the Commander is not confirmed yet</b> (it needs your Verifone dealer to enable and confirm the command),
                    so until then the agent marks them <i>Needs manual entry</i> and you key them in at the register.
                </div>
            </div>
            <div className="si-counts">
                {['pending', 'applied', 'failed'].map((s) => (
                    <span key={s} className={`pill ${STATUS[s][1]}`}>{STATUS[s][0]}: {counts[s] || 0}</span>
                ))}
            </div>
            {loading ? <p className="loading-text">Loading…</p> : !data.data.length ? (
                <div className="empty-state">No price changes yet. Add an invoice and switch on “Send to POS”.</div>
            ) : (
                <div className="si-table-wrap">
                    <table className="inventory-table si-table">
                        <thead><tr><th>Item</th><th>UPC</th><th>POS dept</th><th className="num">Old</th><th className="num">New</th><th>Status</th><th>Queued</th><th /></tr></thead>
                        <tbody>
                            {data.data.map((c) => (
                                <tr key={c.id}>
                                    <td className="si-item-name">{c.description}{c.is_new_item && <span className="pill pill-info si-ml">New on POS</span>}</td>
                                    <td className="si-mono">{c.upc}</td>
                                    <td>{c.dept_number || <span className="si-muted">—</span>}</td>
                                    <td className="num si-muted">{money(c.old_price)}</td>
                                    <td className="num"><b>{money(c.price)}</b></td>
                                    <td>
                                        <span className={`pill ${STATUS[c.status]?.[1] || ''}`} title={c.error || ''}>{STATUS[c.status]?.[0] || c.status}</span>
                                    </td>
                                    <td className="si-muted">{timeAgo(c.created_at)}</td>
                                    <td>
                                        {c.status === 'pending' && <button type="button" className="btn" onClick={() => act(c, 'cancel')}><X size={14} /> Cancel</button>}
                                        {(c.status === 'failed' || c.status === 'sent') && <button type="button" className="btn" onClick={() => act(c, 'retry')}><RotateCcw size={14} /> Retry</button>}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}
        </>
    );
};

// ---------- History ----------

const History = ({ storeId, onOpen }) => {
    const [rows, setRows] = useState(null);
    useEffect(() => {
        api(`/invoice-scan/${storeId}`).then((r) => setRows(r.data)).catch((err) => { handleError(err.message); setRows([]); });
    }, [storeId]);
    if (!rows) return <p className="loading-text">Loading…</p>;
    if (!rows.length) return <div className="empty-state">No invoices scanned yet.</div>;
    return (
        <div className="si-table-wrap">
            <table className="inventory-table si-table">
                <thead><tr><th>Vendor</th><th>Invoice #</th><th>Date</th><th className="num">Lines</th><th className="num">Total</th><th>Status</th><th /></tr></thead>
                <tbody>
                    {rows.map((s) => (
                        <tr key={s.id}>
                            <td className="si-item-name">{s.vendor || s.file_name || '—'}</td>
                            <td>{s.invoice_number || '—'}</td>
                            <td>{s.invoice_date ? String(s.invoice_date).slice(0, 10) : '—'}</td>
                            <td className="num">{s.line_count}</td>
                            <td className="num">{money(s.total_amount)}</td>
                            <td>{s.status === 'applied'
                                ? <span className="pill pill-success">Added · {s.result?.queued || 0} to POS</span>
                                : <span className="pill pill-warning">Waiting for review</span>}</td>
                            <td>{s.status === 'review' && <button type="button" className="btn" onClick={() => onOpen(s.id)}>Review</button>}</td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
};

// ---------- Page ----------

const ScanInvoice = () => {
    const storeId = localStorage.getItem('storeId');
    const [params, setParams] = useSearchParams();
    const tab = params.get('tab') || 'scan';
    const [departments, setDepartments] = useState([]);
    const [scan, setScan] = useState(null);
    const [busy, setBusy] = useState(false);
    const [done, setDone] = useState(null);
    const [showDepts, setShowDepts] = useState(false);

    const loadDepartments = useCallback(async () => {
        try {
            setDepartments((await api(`/invoice-scan/${storeId}/departments`)).data);
        } catch (err) {
            handleError(err.message);
        }
    }, [storeId]);
    useEffect(() => { if (storeId) loadDepartments(); }, [storeId, loadDepartments]);

    const upload = async (file) => {
        setBusy(true);
        setDone(null);
        const form = new FormData();
        form.append('file', file);
        try {
            const result = await api(`/invoice-scan/${storeId}`, { method: 'POST', form });
            setDepartments(result.departments);
            setScan(result.data);
        } catch (err) {
            handleError(err.message);
        } finally {
            setBusy(false);
        }
    };
    const open = async (id) => {
        try {
            const result = await api(`/invoice-scan/${storeId}/${id}`);
            setDepartments(result.departments);
            setScan(result.data);
            setParams({});
        } catch (err) {
            handleError(err.message);
        }
    };
    const discard = async () => {
        try {
            await api(`/invoice-scan/${storeId}/${scan.id}`, { method: 'DELETE' });
        } catch { /* already gone */ }
        setScan(null);
    };
    const setTab = (t) => setParams(t === 'scan' ? {} : { tab: t });

    return (
        <div className="main si-page">
            <div className="actionBar">
                <div className="si-title">
                    <h1>Scan Invoice</h1>
                    <p className="page-subtitle">Upload a vendor invoice. SmartStore reads the cost, suggests a price, and adds it to inventory and your POS.</p>
                </div>
                <button type="button" className="btn" onClick={() => setShowDepts(true)}><Settings2 size={16} /> Departments &amp; margins</button>
            </div>

            <div className="si-tabs" role="tablist">
                {[['scan', 'Scan'], ['queue', 'POS price queue'], ['history', 'History']].map(([k, label]) => (
                    <button type="button" key={k} role="tab" aria-selected={tab === k} className={tab === k ? 'active' : ''} onClick={() => setTab(k)}>{label}</button>
                ))}
            </div>

            {tab === 'scan' && (
                done ? (
                    <div className="si-done card">
                        <div className="si-done-icon"><Check size={26} /></div>
                        <h2>Invoice added</h2>
                        <p className="si-muted">
                            {done.updated} items updated, {done.added} new items added{done.stock_units ? `, ${done.stock_units} units added to stock` : ''}.
                            {' '}{done.queued} price{done.queued === 1 ? '' : 's'} waiting for the POS{done.unchanged_on_pos ? ` (${done.unchanged_on_pos} already had the right price)` : ''}.
                        </p>
                        <div className="si-drop-actions">
                            <button type="button" className="btnInv" onClick={() => setDone(null)}><FileUp size={16} /> Scan another</button>
                            <button type="button" className="btn" onClick={() => { setDone(null); setTab('queue'); }}><Send size={16} /> View POS queue</button>
                        </div>
                    </div>
                ) : scan ? (
                    <Review key={scan.id} scan={scan} departments={departments} storeId={storeId}
                        onDone={(r) => { setScan(null); setDone(r); handleSuccess('Invoice added to inventory'); }}
                        onDiscard={discard} onEditDepartments={() => setShowDepts(true)} />
                ) : (
                    <UploadCard onFile={upload} busy={busy} />
                )
            )}
            {tab === 'queue' && <PriceQueue storeId={storeId} />}
            {tab === 'history' && <History storeId={storeId} onOpen={open} />}

            {showDepts && <DepartmentsModal storeId={storeId} departments={departments} onClose={() => setShowDepts(false)} onChange={loadDepartments} />}
        </div>
    );
};

export default ScanInvoice;
