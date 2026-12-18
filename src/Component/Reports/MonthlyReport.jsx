import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { ChevronLeft, ChevronRight, Download, Printer, TrendingUp, TrendingDown } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import { posGet, money, money0, count, ym, shiftMonth, monthName, pct, CHART } from './posApi';
import { handleError } from '../Common/utils';
import './Reports.css';

// Change against last month, compared per day so a month in progress is fair
const Delta = ({ now, before }) => {
    const p = pct(now, before);
    if (p === null) return <span className="kpi-hint">No data last month</span>;
    const up = p >= 0;
    return (
        <span className={`kpi-hint delta ${up ? 'up' : 'down'}`}>
            {up ? <TrendingUp size={13} /> : <TrendingDown size={13} />} {Math.abs(p).toFixed(1)}% per day vs last month
        </span>
    );
};

const MonthlyReport = () => {
    const navigate = useNavigate();
    const [params, setParams] = useSearchParams();
    const thisMonth = ym();
    const month = params.get('month') || thisMonth;
    const storeId = localStorage.getItem('storeId');
    const [data, setData] = useState(null);
    const [loading, setLoading] = useState(true);

    const load = useCallback(async () => {
        if (!storeId) return;
        setLoading(true);
        try {
            setData(await posGet(`${storeId}/monthly?month=${month}`));
        } catch (err) {
            handleError(err.message);
        } finally {
            setLoading(false);
        }
    }, [storeId, month]);
    useEffect(() => { load(); }, [load]);

    const goTo = (m) => setParams(m === thisMonth ? {} : { month: m });
    const t = data?.totals;
    const prev = data?.previous;
    const perDay = (v, days) => (days ? v / days : 0);
    const chart = useMemo(() => (data?.days || []).map((d) => ({
        day: Number(d.business_date.slice(8)),
        Inside: d.merch_sales,
        Fuel: d.fuel_sales,
    })), [data]);
    const deptTotal = useMemo(() => (data?.departments || []).reduce((a, d) => a + d.amount, 0), [data]);
    const tenderTotal = useMemo(() => (data?.tenders || []).reduce((a, d) => a + d.amount, 0), [data]);
    const best = useMemo(() => [...(data?.days || [])].sort((a, b) => b.net_sales - a.net_sales)[0], [data]);

    const exportCsv = () => {
        const head = ['Date', 'Status', 'Gross sales', 'Discounts', 'Refunds', 'Net sales', 'Tax', 'Inside sales', 'Fuel sales', 'Fuel gallons', 'Transactions'];
        const rows = data.days.map((d) => [d.business_date, d.status, d.gross_sales, d.discounts, d.refunds, d.net_sales, d.tax, d.merch_sales, d.fuel_sales, d.fuel_gallons, d.transactions]);
        const csv = [head, ...rows].map((r) => r.join(',')).join('\n');
        const a = document.createElement('a');
        a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv' }));
        a.download = `sales-${month}.csv`;
        a.click();
        URL.revokeObjectURL(a.href);
    };

    return (
        <div className="page report-page">
            <div className="page-header">
                <div>
                    <h1>Monthly sales report</h1>
                    <p className="page-subtitle">{monthName(month)} · {t?.days || 0} day{t?.days === 1 ? '' : 's'} of POS data</p>
                </div>
                <div className="report-actions">
                    <div className="date-stepper">
                        <button className="btn step-btn" aria-label="Previous month" onClick={() => goTo(shiftMonth(month, -1))}><ChevronLeft size={16} /></button>
                        <input type="month" value={month} max={thisMonth} onChange={(e) => e.target.value && goTo(e.target.value)} />
                        <button className="btn step-btn" aria-label="Next month" disabled={month >= thisMonth} onClick={() => goTo(shiftMonth(month, 1))}><ChevronRight size={16} /></button>
                    </div>
                    <button className="btn" disabled={!data?.days?.length} onClick={exportCsv}><Download size={15} /> CSV</button>
                    <button className="btn" onClick={() => window.print()}><Printer size={15} /> Print</button>
                </div>
            </div>

            {loading && !data ? <p className="loading-text">Loading…</p> : !t?.days ? (
                <div className="card"><div className="empty-state tall">No POS data for {monthName(month)}.</div></div>
            ) : (
                <>
                    <div className="kpi-row">
                        <div className="kpi-card static">
                            <span className="kpi-label">Net sales</span>
                            <span className="kpi-value">{money0(t.net_sales)}</span>
                            <Delta now={perDay(t.net_sales, t.days)} before={perDay(prev.net_sales, prev.days)} />
                        </div>
                        <div className="kpi-card static">
                            <span className="kpi-label">Inside sales</span>
                            <span className="kpi-value">{money0(t.merch_sales)}</span>
                            <span className="kpi-hint">{money0(perDay(t.merch_sales, t.days))} a day</span>
                        </div>
                        <div className="kpi-card static">
                            <span className="kpi-label">Fuel</span>
                            <span className="kpi-value">{count(t.fuel_gallons)} gal</span>
                            <Delta now={perDay(t.fuel_gallons, t.days)} before={perDay(prev.fuel_gallons, prev.days)} />
                        </div>
                        <div className="kpi-card static">
                            <span className="kpi-label">Transactions</span>
                            <span className="kpi-value">{count(t.transactions)}</span>
                            <span className="kpi-hint">Avg ticket {money(t.transactions ? t.net_sales / t.transactions : 0)}</span>
                        </div>
                    </div>

                    <div className="dash-grid">
                        <section className="card card-wide">
                            <div className="card-header">
                                <div>
                                    <h3>Sales by day</h3>
                                    <p className="card-subtitle">
                                        Inside and fuel sales. {best && <>Best day: {new Date(`${best.business_date}T12:00:00`).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })}, {money0(best.net_sales)}.</>}
                                    </p>
                                </div>
                            </div>
                            <ResponsiveContainer width="100%" height={260}>
                                <BarChart data={chart} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}
                                    onClick={(e) => e?.activeLabel && navigate(`/Reports/daily?date=${month}-${String(e.activeLabel).padStart(2, '0')}`)}>
                                    <CartesianGrid stroke={CHART.grid} vertical={false} />
                                    <XAxis dataKey="day" tickLine={false} axisLine={false} tick={CHART.tick} />
                                    <YAxis tickLine={false} axisLine={false} tick={CHART.tick} tickFormatter={(v) => `$${Math.round(v / 1000)}k`} />
                                    <Tooltip contentStyle={CHART.tooltip} formatter={(v) => money(v)} labelFormatter={(d) => `${monthName(month).split(' ')[0]} ${d}`} cursor={{ fill: '#f3f4f6' }} />
                                    <Legend iconType="circle" wrapperStyle={{ fontSize: 12 }} />
                                    <Bar dataKey="Inside" stackId="s" fill={CHART.brand} maxBarSize={22} />
                                    <Bar dataKey="Fuel" stackId="s" fill={CHART.indigo} radius={[4, 4, 0, 0]} maxBarSize={22} />
                                </BarChart>
                            </ResponsiveContainer>
                        </section>

                        <section className="card">
                            <div className="card-header"><h3>Month summary</h3></div>
                            <table className="summary-list">
                                <tbody>
                                    <tr><td>Gross sales</td><td className="num">{money(t.gross_sales)}</td></tr>
                                    <tr><td>Discounts</td><td className="num neg">−{money(t.discounts)}</td></tr>
                                    <tr><td>Refunds</td><td className="num neg">−{money(t.refunds)}</td></tr>
                                    <tr className="strong"><td>Net sales</td><td className="num">{money(t.net_sales)}</td></tr>
                                    <tr><td>Sales tax collected</td><td className="num">{money(t.tax)}</td></tr>
                                    <tr><td>Fuel sales</td><td className="num">{money(t.fuel_sales)}</td></tr>
                                    <tr><td>Inside sales</td><td className="num">{money(t.merch_sales)}</td></tr>
                                    <tr className="muted"><td>Last month net sales</td><td className="num">{money(prev.net_sales)} ({prev.days} days)</td></tr>
                                </tbody>
                            </table>
                        </section>

                        <section className="card">
                            <div className="card-header"><h3>Payments</h3><span className="card-subtitle">{money(tenderTotal)}</span></div>
                            <table className="inventory-table compact report-table">
                                <thead><tr><th>Method</th><th className="num">Count</th><th className="num">Amount</th><th className="share-col">Share</th></tr></thead>
                                <tbody>
                                    {data.tenders.map((r) => (
                                        <tr key={r.tender}><td>{r.tender}</td><td className="num">{count(r.count)}</td><td className="num">{money(r.amount)}</td>
                                            <td className="share-col"><div className="share-bar"><span style={{ width: `${(r.amount / tenderTotal) * 100}%` }} /></div><span className="share-pct">{Math.round((r.amount / tenderTotal) * 100)}%</span></td></tr>
                                    ))}
                                </tbody>
                            </table>
                        </section>

                        <section className="card">
                            <div className="card-header"><h3>Departments</h3><span className="card-subtitle">{money(deptTotal)}</span></div>
                            <table className="inventory-table compact report-table">
                                <thead><tr><th>Department</th><th className="num">Items</th><th className="num">Sales</th><th className="share-col">Share</th></tr></thead>
                                <tbody>
                                    {data.departments.map((r) => (
                                        <tr key={r.dept_number}><td>{r.dept_name}</td><td className="num">{count(r.items)}</td><td className="num">{money(r.amount)}</td>
                                            <td className="share-col"><div className="share-bar"><span style={{ width: `${(r.amount / deptTotal) * 100}%` }} /></div><span className="share-pct">{Math.round((r.amount / deptTotal) * 100)}%</span></td></tr>
                                    ))}
                                </tbody>
                            </table>
                        </section>

                        <section className="card">
                            <div className="card-header"><h3>Top items</h3><span className="card-subtitle">By sales</span></div>
                            <table className="inventory-table compact report-table">
                                <thead><tr><th>#</th><th>Item</th><th className="num">Qty</th><th className="num">Sales</th></tr></thead>
                                <tbody>
                                    {data.items.map((r, i) => (
                                        <tr key={r.plu}><td className="muted">{i + 1}</td><td>{r.description || r.plu}</td><td className="num">{count(r.quantity)}</td><td className="num">{money(r.amount)}</td></tr>
                                    ))}
                                </tbody>
                            </table>
                            {data.fuel.length > 0 && (
                                <>
                                    <h3 className="sub-heading">Fuel by grade</h3>
                                    <table className="inventory-table compact report-table">
                                        <thead><tr><th>Grade</th><th className="num">Gallons</th><th className="num">Sales</th><th className="num">Avg price</th></tr></thead>
                                        <tbody>
                                            {data.fuel.map((f) => (
                                                <tr key={f.grade}><td>{f.grade}</td><td className="num">{count(f.gallons)}</td><td className="num">{money(f.amount)}</td><td className="num">{money(f.gallons ? f.amount / f.gallons : 0, 3)}</td></tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </>
                            )}
                        </section>

                        <section className="card card-wide">
                            <div className="card-header">
                                <div><h3>Day by day</h3><p className="card-subtitle">Click a day to open its daily report</p></div>
                            </div>
                            <div className="table-scroll">
                                <table className="inventory-table compact report-table clickable">
                                    <thead><tr><th>Date</th><th className="num">Net sales</th><th className="num">Inside</th><th className="num">Fuel $</th><th className="num">Gallons</th><th className="num">Tax</th><th className="num">Transactions</th><th></th></tr></thead>
                                    <tbody>
                                        {[...data.days].reverse().map((d) => (
                                            <tr key={d.business_date} onClick={() => navigate(`/Reports/daily?date=${d.business_date}`)}>
                                                <td>{new Date(`${d.business_date}T12:00:00`).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })}</td>
                                                <td className="num strong">{money(d.net_sales)}</td>
                                                <td className="num">{money(d.merch_sales)}</td>
                                                <td className="num">{money(d.fuel_sales)}</td>
                                                <td className="num">{count(d.fuel_gallons)}</td>
                                                <td className="num">{money(d.tax)}</td>
                                                <td className="num">{count(d.transactions)}</td>
                                                <td>{d.status === 'open' && <span className="pill pill-info">Open</span>}</td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </section>
                    </div>
                </>
            )}
        </div>
    );
};

export default MonthlyReport;
