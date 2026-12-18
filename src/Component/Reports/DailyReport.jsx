import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { ChevronLeft, ChevronRight, Printer, Search } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import PosStatus from './PosStatus';
import { posGet, money, money0, count, ymd, shiftDate, longDate, hourLabel, CHART } from './posApi';
import { handleError } from '../Common/utils';
import './Reports.css';

const ShareTable = ({ rows, label, total, extra }) => (
    <table className="inventory-table compact report-table">
        <thead>
            <tr><th>{label}</th>{extra && <th className="num">{extra.label}</th>}<th className="num">Sales</th><th className="share-col">Share</th></tr>
        </thead>
        <tbody>
            {rows.map((r) => (
                <tr key={r.key}>
                    <td>{r.name}</td>
                    {extra && <td className="num">{extra.value(r)}</td>}
                    <td className="num">{money(r.amount)}</td>
                    <td className="share-col">
                        <div className="share-bar"><span style={{ width: `${total ? (r.amount / total) * 100 : 0}%` }} /></div>
                        <span className="share-pct">{total ? Math.round((r.amount / total) * 100) : 0}%</span>
                    </td>
                </tr>
            ))}
        </tbody>
    </table>
);

const DailyReport = () => {
    const navigate = useNavigate();
    const [params, setParams] = useSearchParams();
    const today = ymd();
    const date = params.get('date') || today;
    const storeId = localStorage.getItem('storeId');
    const [data, setData] = useState(null);
    const [loading, setLoading] = useState(true);
    const [itemSearch, setItemSearch] = useState('');

    const load = useCallback(async (quiet) => {
        if (!storeId) return;
        if (!quiet) setLoading(true);
        try {
            setData(await posGet(`${storeId}/daily?date=${date}`));
        } catch (err) {
            handleError(err.message);
        } finally {
            setLoading(false);
        }
    }, [storeId, date]);

    useEffect(() => { load(); }, [load]);

    // Today keeps updating while the day is open
    useEffect(() => {
        if (date !== today) return undefined;
        const t = setInterval(() => load(true), 60 * 1000);
        return () => clearInterval(t);
    }, [date, today, load]);

    const goTo = (d) => setParams(d === today ? {} : { date: d });
    const s = data?.summary;
    const deptTotal = useMemo(() => (data?.departments || []).reduce((a, d) => a + d.amount, 0), [data]);
    const fuelTotal = useMemo(() => (data?.fuel || []).reduce((a, d) => a + d.amount, 0), [data]);
    const tenderTotal = useMemo(() => (data?.tenders || []).reduce((a, d) => a + d.amount, 0), [data]);
    const hourly = useMemo(() => {
        const byHour = Object.fromEntries((data?.hourly || []).map((h) => [h.hour, h]));
        return Array.from({ length: 24 }, (_, h) => ({ hour: hourLabel(h), amount: byHour[h]?.amount || 0, transactions: byHour[h]?.transactions || 0 }));
    }, [data]);
    const items = useMemo(() => {
        const q = itemSearch.trim().toLowerCase();
        return (data?.items || []).filter((i) => !q || i.plu.includes(q) || (i.description || '').toLowerCase().includes(q));
    }, [data, itemSearch]);

    return (
        <div className="page report-page">
            <div className="page-header">
                <div>
                    <h1>Daily sales report</h1>
                    <p className="page-subtitle">{longDate(date)} · from your Verifone POS</p>
                </div>
                <div className="report-actions">
                    <PosStatus agent={data?.agent} />
                    <div className="date-stepper">
                        <button className="btn step-btn" aria-label="Previous day" onClick={() => goTo(shiftDate(date, -1))}><ChevronLeft size={16} /></button>
                        <input type="date" value={date} max={today} onChange={(e) => e.target.value && goTo(e.target.value)} />
                        <button className="btn step-btn" aria-label="Next day" disabled={date >= today} onClick={() => goTo(shiftDate(date, 1))}><ChevronRight size={16} /></button>
                    </div>
                    {date !== today && <button className="btn" onClick={() => goTo(today)}>Today</button>}
                    <button className="btn" onClick={() => window.print()}><Printer size={15} /> Print</button>
                </div>
            </div>

            {loading && !data ? <p className="loading-text">Loading…</p> : !s ? (
                <div className="card">
                    <div className="empty-state tall">
                        <div>
                            <p><strong>No POS data for {longDate(date)}.</strong></p>
                            <p className="card-subtitle">
                                {data?.agent ? 'The store agent has not sent this day yet.' : 'Connect your POS in Store Settings > POS Connection to start syncing.'}
                            </p>
                        </div>
                    </div>
                </div>
            ) : (
                <>
                    <div className="kpi-row">
                        <div className="kpi-card static">
                            <span className="kpi-label">Net sales {s.status === 'open' && <span className="live-dot" title="Day still open, updating" />}</span>
                            <span className="kpi-value">{money(s.net_sales)}</span>
                            <span className="kpi-hint">{s.status === 'open' ? 'Day open, updating live' : 'Day closed'}</span>
                        </div>
                        <div className="kpi-card static">
                            <span className="kpi-label">Transactions</span>
                            <span className="kpi-value">{count(s.transactions)}</span>
                            <span className="kpi-hint">Avg ticket {money(s.transactions ? s.net_sales / s.transactions : 0)}</span>
                        </div>
                        <div className="kpi-card static">
                            <span className="kpi-label">Fuel</span>
                            <span className="kpi-value">{count(s.fuel_gallons)} gal</span>
                            <span className="kpi-hint">{money(s.fuel_sales)}</span>
                        </div>
                        <div className="kpi-card static">
                            <span className="kpi-label">Inside sales</span>
                            <span className="kpi-value">{money(s.merch_sales)}</span>
                            <span className="kpi-hint">{count(s.items_sold)} items sold</span>
                        </div>
                    </div>

                    <div className="dash-grid">
                        <section className="card card-wide">
                            <div className="card-header">
                                <div>
                                    <h3>Sales by hour</h3>
                                    <p className="card-subtitle">Net sales rung up each hour</p>
                                </div>
                            </div>
                            <ResponsiveContainer width="100%" height={240}>
                                <BarChart data={hourly} margin={{ top: 8, right: 8, left: -4, bottom: 0 }}>
                                    <CartesianGrid stroke={CHART.grid} vertical={false} />
                                    <XAxis dataKey="hour" tickLine={false} axisLine={false} tick={CHART.tick} interval={1} />
                                    <YAxis tickLine={false} axisLine={false} tick={CHART.tick} tickFormatter={money0} />
                                    <Tooltip contentStyle={CHART.tooltip} formatter={(v, n) => (n === 'Sales' ? money(v) : v)} cursor={{ fill: '#f3f4f6' }} />
                                    <Bar dataKey="amount" name="Sales" fill={CHART.brand} radius={[4, 4, 0, 0]} maxBarSize={28} />
                                </BarChart>
                            </ResponsiveContainer>
                        </section>

                        <section className="card">
                            <div className="card-header"><h3>Day summary</h3><span className={`pill ${s.status === 'open' ? 'pill-info' : 'pill-success'}`}>{s.status === 'open' ? 'Open' : 'Closed'}</span></div>
                            <table className="summary-list">
                                <tbody>
                                    <tr><td>Gross sales</td><td className="num">{money(s.gross_sales)}</td></tr>
                                    <tr><td>Discounts</td><td className="num neg">−{money(s.discounts)}</td></tr>
                                    <tr><td>Refunds</td><td className="num neg">−{money(s.refunds)}</td></tr>
                                    <tr className="strong"><td>Net sales</td><td className="num">{money(s.net_sales)}</td></tr>
                                    <tr><td>Sales tax</td><td className="num">{money(s.tax)}</td></tr>
                                    <tr className="strong"><td>Total collected</td><td className="num">{money(s.net_sales + s.tax)}</td></tr>
                                    <tr className="muted"><td>Voids</td><td className="num">{s.voids_count} · {money(s.voids_amount)}</td></tr>
                                </tbody>
                            </table>
                        </section>

                        <section className="card">
                            <div className="card-header"><h3>Payments</h3><span className="card-subtitle">{money(tenderTotal)}</span></div>
                            <ShareTable label="Method" total={tenderTotal}
                                extra={{ label: 'Count', value: (r) => count(r.count) }}
                                rows={(data.tenders || []).map((t) => ({ key: t.tender, name: t.tender, amount: t.amount, count: t.count }))} />
                        </section>

                        <section className="card">
                            <div className="card-header"><h3>Departments</h3><span className="card-subtitle">{money(deptTotal)}</span></div>
                            <ShareTable label="Department" total={deptTotal}
                                extra={{ label: 'Items', value: (r) => count(r.items) }}
                                rows={(data.departments || []).map((d) => ({ key: d.dept_number, name: d.dept_name, amount: d.amount, items: d.items }))} />
                        </section>

                        <section className="card">
                            <div className="card-header"><h3>Fuel by grade</h3><span className="card-subtitle">{count(s.fuel_gallons)} gal · {money(fuelTotal)}</span></div>
                            {(data.fuel || []).length ? (
                                <ShareTable label="Grade" total={fuelTotal}
                                    extra={{ label: 'Gallons', value: (r) => count(r.gallons, 1) }}
                                    rows={data.fuel.map((f) => ({ key: f.grade, name: f.grade, amount: f.amount, gallons: f.gallons }))} />
                            ) : <div className="empty-state">No fuel sales</div>}
                        </section>

                        <section className="card card-wide">
                            <div className="card-header">
                                <div>
                                    <h3>Items sold</h3>
                                    <p className="card-subtitle">{count(items.length)} items by sales. Stock on hand still comes from Inventory.</p>
                                </div>
                                <label className="report-search">
                                    <Search size={15} />
                                    <input placeholder="Search item or UPC" value={itemSearch} onChange={(e) => setItemSearch(e.target.value)} />
                                </label>
                            </div>
                            <div className="table-scroll">
                                <table className="inventory-table compact report-table">
                                    <thead><tr><th>UPC / PLU</th><th>Item</th><th className="num">Qty</th><th className="num">Sales</th></tr></thead>
                                    <tbody>
                                        {items.map((i) => (
                                            <tr key={i.plu}><td className="mono">{i.plu}</td><td>{i.description || '—'}</td><td className="num">{count(i.quantity, 2)}</td><td className="num">{money(i.amount)}</td></tr>
                                        ))}
                                        {!items.length && <tr><td colSpan={4} className="muted">No items</td></tr>}
                                    </tbody>
                                </table>
                            </div>
                        </section>
                    </div>
                    <p className="report-footnote">
                        Last synced {data.summary.synced_at ? new Date(data.summary.synced_at).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' }) : '—'}.{' '}
                        <button className="link-btn" onClick={() => navigate(`/Reports/monthly?month=${date.slice(0, 7)}`)}>See the month →</button>
                    </p>
                </>
            )}
        </div>
    );
};

export default DailyReport;
