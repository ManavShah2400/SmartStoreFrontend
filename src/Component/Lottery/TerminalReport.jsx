import React, { useCallback, useEffect, useState } from 'react';
import { lotteryApi, money, overShort } from './api';
import { handleError, handleSuccess } from '../Common/utils';

const TERMINAL = [
    { key: 'online_sales', label: 'Draw / online sales', hint: 'Powerball, Mega Millions, Daily 3/4, Keno…' },
    { key: 'online_cancels', label: 'Cancels', hint: 'Cancelled draw tickets' },
    { key: 'online_cashes', label: 'Draw cashes (payouts)', hint: 'Draw winners paid in store' },
    { key: 'instant_cashes', label: 'Instant cashes (payouts)', hint: 'Scratch-off winners paid in store' },
    { key: 'commission', label: 'Commission', hint: 'From the terminal daily report' },
    { key: 'adjustments', label: 'Adjustments (+/−)', hint: 'Credits or charges, optional' },
];

const POS = [
    { key: 'pos_instant_sales', label: 'POS instant (scratch) sales' },
    { key: 'pos_online_sales', label: 'POS online / draw sales' },
    { key: 'pos_payouts', label: 'POS lottery payouts' },
];

const blank = Object.fromEntries([...TERMINAL, ...POS].map((f) => [f.key, '']));

function TerminalReport({ date }) {
    const [form, setForm] = useState(blank);
    const [notes, setNotes] = useState('');
    const [day, setDay] = useState(null);
    const [saving, setSaving] = useState(false);

    const fill = (data) => {
        setDay(data);
        const next = {};
        TERMINAL.forEach(({ key }) => { next[key] = data.has_terminal_report ? String(data[key] ?? '') : ''; });
        POS.forEach(({ key }) => { next[key] = data[key] === null || data[key] === undefined ? '' : String(data[key]); });
        setForm(next);
        setNotes(data.notes || '');
    };

    const load = useCallback(async () => {
        try {
            fill(await lotteryApi(`/daily/${date}`));
        } catch (err) {
            handleError(err.message);
        }
    }, [date]);

    useEffect(() => { load(); }, [load]);

    const set = (key, value) => setForm((f) => ({ ...f, [key]: value.replace(/[^\d.-]/g, '') }));

    const save = async (e) => {
        e.preventDefault();
        setSaving(true);
        try {
            const body = { notes };
            TERMINAL.forEach(({ key }) => { body[key] = form[key] === '' ? 0 : Number(form[key]); });
            POS.forEach(({ key }) => { body[key] = form[key] === '' ? null : Number(form[key]); });
            fill(await lotteryApi(`/daily/${date}`, { method: 'PUT', body }));
            handleSuccess('Day close saved');
        } catch (err) {
            handleError(err.message);
        } finally {
            setSaving(false);
        }
    };

    const os = overShort(day?.over_short);
    const field = ({ key, label, hint }) => (
        <label key={key} className="lottery-field">
            <span>{label}</span>
            <div className="money-input">
                <span>$</span>
                <input inputMode="decimal" value={form[key]} placeholder="0.00" onChange={(e) => set(key, e.target.value)} />
            </div>
            {hint && <small>{hint}</small>}
        </label>
    );

    return (
        <form onSubmit={save}>
            <div className="kpi-row">
                <div className="kpi-card static">
                    <span className="kpi-label">Total lottery sales</span>
                    <span className="kpi-value">{money(day?.total_sales)}</span>
                    <span className="kpi-hint">Instant {money(day?.instant_sales)} · Online {money(day?.online_net_sales)}</span>
                </div>
                <div className="kpi-card static">
                    <span className="kpi-label">Cashes paid</span>
                    <span className="kpi-value">{money(day?.total_cashes)}</span>
                    <span className="kpi-hint">Net cash from lottery {money(day?.net_cash)}</span>
                </div>
                <div className="kpi-card static">
                    <span className="kpi-label">Owed to lottery</span>
                    <span className="kpi-value">{money(day?.net_due)}</span>
                    <span className="kpi-hint">After commission {money(day?.commission)}</span>
                </div>
                <div className="kpi-card static">
                    <span className="kpi-label">Over / short vs POS</span>
                    <span className={`kpi-value ${os.tone}`}>{day?.over_short === null || day?.over_short === undefined ? '—' : money(day.over_short)}</span>
                    <span className="kpi-hint">{os.text}</span>
                </div>
            </div>

            <div className="lottery-grid">
                <section className="card">
                    <div className="card-header">
                        <div>
                            <h3>Lottery terminal report</h3>
                            <p className="card-subtitle">Copy these from the terminal's daily sales report.</p>
                        </div>
                        {day && !day.has_terminal_report && <span className="pill pill-warning">Not entered</span>}
                    </div>
                    <div className="lottery-fields">{TERMINAL.map(field)}</div>
                </section>

                <section className="card">
                    <div className="card-header">
                        <div>
                            <h3>Register (POS) lottery totals</h3>
                            <p className="card-subtitle">From the Verifone lottery departments. Filled in automatically once POS sync is on.</p>
                        </div>
                        {day?.pos_source === 'pos_sync' && <span className="pill pill-info">From POS</span>}
                    </div>
                    <div className="lottery-fields">{POS.map(field)}</div>

                    <table className="compare-table">
                        <thead><tr><th /><th className="num">Lottery</th><th className="num">POS</th><th className="num">Diff</th></tr></thead>
                        <tbody>
                            {[
                                ['Instant sales', day?.instant_sales, day?.pos_instant_sales, day?.instant_over_short],
                                ['Online sales', day?.online_net_sales, day?.pos_online_sales, day?.online_over_short],
                                ['Payouts', day?.total_cashes, day?.pos_payouts, day?.payout_over_short],
                            ].map(([label, lot, pos, diff]) => (
                                <tr key={label}>
                                    <td>{label}</td>
                                    <td className="num">{money(lot)}</td>
                                    <td className="num">{money(pos)}</td>
                                    <td className={`num ${diff ? 'text-danger' : diff === 0 ? 'text-success' : ''}`}>{money(diff)}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </section>
            </div>

            <section className="card lottery-notes">
                <label className="lottery-field">
                    <span>Notes</span>
                    <textarea rows={2} value={notes} maxLength={300} onChange={(e) => setNotes(e.target.value)}
                        placeholder="Anything off today? e.g. voided ticket, terminal down" />
                </label>
                <div className="modal-actions">
                    <button type="submit" className="btnInv" disabled={saving}>{saving ? 'Saving…' : 'Save day close'}</button>
                </div>
            </section>
        </form>
    );
}

export default TerminalReport;
