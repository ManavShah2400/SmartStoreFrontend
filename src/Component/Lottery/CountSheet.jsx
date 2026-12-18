import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { lotteryApi, money } from './api';
import { handleError, handleSuccess } from '../Common/utils';

const SHIFTS = ['Day', 'Morning', 'Evening', 'Night'];

const calc = (r) => {
    if (r.end === '') return null;
    const sold = Number(r.end) - Number(r.start);
    const bad = sold < 0 || Number(r.end) > r.tickets_per_pack;
    return { sold, amount: sold * Number(r.ticket_price), bad };
};

// Ticket numbers are the NEXT ticket to sell. Sold = end - start. A sold-out pack ends at
// tickets per pack (for a 60-ticket pack that is 60).
function CountSheet({ date }) {
    const [shift, setShift] = useState('Day');
    const [rows, setRows] = useState([]);
    const [loading, setLoading] = useState(false);
    const [saving, setSaving] = useState(false);
    const [dirty, setDirty] = useState(false);

    const load = useCallback(async () => {
        setLoading(true);
        try {
            const data = await lotteryApi(`/counts?date=${date}&shift=${encodeURIComponent(shift)}`);
            setRows(data.packs.map((p) => ({
                ...p,
                start: String(p.start_ticket),
                end: p.end_ticket === null || p.end_ticket === undefined ? '' : String(p.end_ticket),
            })));
            setDirty(false);
        } catch (err) {
            handleError(err.message);
        } finally {
            setLoading(false);
        }
    }, [date, shift]);

    useEffect(() => { load(); }, [load]);

    const update = (packId, field, value) => {
        setRows((prev) => prev.map((r) => (r.pack_id === packId ? { ...r, [field]: value.replace(/\D/g, '') } : r)));
        setDirty(true);
    };

    const totals = useMemo(() => rows.reduce((t, r) => {
        const c = calc(r);
        if (!c || c.bad) return t;
        return { tickets: t.tickets + c.sold, amount: t.amount + c.amount, counted: t.counted + 1 };
    }, { tickets: 0, amount: 0, counted: 0 }), [rows]);

    const save = async () => {
        const bad = rows.find((r) => calc(r)?.bad);
        if (bad) return handleError(`Bin ${bad.bin_number ?? '-'}: end ticket must be between ${bad.start} and ${bad.tickets_per_pack}`);
        setSaving(true);
        try {
            await lotteryApi('/counts', {
                method: 'PUT',
                body: {
                    date, shift,
                    counts: rows.map((r) => ({ pack_id: r.pack_id, start_ticket: Number(r.start), end_ticket: r.end === '' ? null : Number(r.end) })),
                },
            });
            handleSuccess('Ticket counts saved');
            load();
        } catch (err) {
            handleError(err.message);
        } finally {
            setSaving(false);
        }
    };

    return (
        <section className="main">
            <div className="actionBar">
                <div className="lottery-title">
                    <h2>Instant ticket count</h2>
                    <p className="card-subtitle">Type the next ticket number on each pack at close. Start numbers carry over from the last count.</p>
                </div>
                <select className="lottery-select" value={shift} onChange={(e) => setShift(e.target.value)} aria-label="Shift">
                    {SHIFTS.map((s) => <option key={s} value={s}>{s === 'Day' ? 'Full day' : `${s} shift`}</option>)}
                </select>
                <button type="button" className="btnInv" disabled={saving || !rows.length} onClick={save}>
                    {saving ? 'Saving…' : dirty ? 'Save counts' : 'Saved'}
                </button>
            </div>

            <div className="kpi-row three">
                <div className="kpi-card static">
                    <span className="kpi-label">Instant sales</span>
                    <span className="kpi-value">{money(totals.amount)}</span>
                    <span className="kpi-hint">{totals.tickets} tickets sold</span>
                </div>
                <div className="kpi-card static">
                    <span className="kpi-label">Packs counted</span>
                    <span className="kpi-value">{totals.counted} / {rows.length}</span>
                    <span className="kpi-hint">{rows.length - totals.counted ? `${rows.length - totals.counted} still to count` : 'All packs counted'}</span>
                </div>
                <div className="kpi-card static">
                    <span className="kpi-label">Sold out today</span>
                    <span className="kpi-value">{rows.filter((r) => r.end !== '' && Number(r.end) === r.tickets_per_pack).length}</span>
                    <span className="kpi-hint">Settle these in Packs & games</span>
                </div>
            </div>

            {loading ? <p className="loading-text">Loading…</p> : rows.length === 0 ? (
                <div className="empty-state">No active packs on this day. Activate packs in “Packs & games”.</div>
            ) : (
                <table className="Expense-table lottery-table">
                    <thead>
                        <tr>
                            <th>Bin</th>
                            <th>Game</th>
                            <th>Pack</th>
                            <th className="num">Price</th>
                            <th className="num">Start #</th>
                            <th className="num">End #</th>
                            <th className="num">Sold</th>
                            <th className="num">Amount</th>
                            <th />
                        </tr>
                    </thead>
                    <tbody>
                        {rows.map((r) => {
                            const c = calc(r);
                            return (
                                <tr key={r.pack_id} className={c?.bad ? 'row-error' : ''}>
                                    <td><span className="bin-badge">{r.bin_number ?? '–'}</span></td>
                                    <td><strong>{r.game_number}</strong> <span className="muted">{r.game_name}</span></td>
                                    <td>{r.pack_number}</td>
                                    <td className="num">{money(r.ticket_price)}</td>
                                    <td className="num">
                                        <input className="ticket-input" inputMode="numeric" value={r.start}
                                            onChange={(e) => update(r.pack_id, 'start', e.target.value)} aria-label="Start ticket" />
                                    </td>
                                    <td className="num">
                                        <input className="ticket-input" inputMode="numeric" value={r.end} placeholder={`0–${r.tickets_per_pack}`}
                                            onChange={(e) => update(r.pack_id, 'end', e.target.value)} aria-label="End ticket" />
                                    </td>
                                    <td className="num">{c ? (c.bad ? '!' : c.sold) : '–'}</td>
                                    <td className="num">{c && !c.bad ? money(c.amount) : '–'}</td>
                                    <td>
                                        <button type="button" className="btn" onClick={() => update(r.pack_id, 'end', String(r.tickets_per_pack))}>
                                            Sold out
                                        </button>
                                    </td>
                                </tr>
                            );
                        })}
                    </tbody>
                    <tfoot>
                        <tr>
                            <td colSpan={6}>Total</td>
                            <td className="num">{totals.tickets}</td>
                            <td className="num">{money(totals.amount)}</td>
                            <td />
                        </tr>
                    </tfoot>
                </table>
            )}
        </section>
    );
}

export default CountSheet;
