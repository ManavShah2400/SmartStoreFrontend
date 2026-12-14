import React, { useCallback, useEffect, useState } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { lotteryApi, money, overShort, todayISO } from './api';
import { handleError } from '../Common/utils';

const shortDay = (iso) => new Date(`${iso}T00:00:00`).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });

function MonthlyReport() {
    const [month, setMonth] = useState(todayISO().slice(0, 7));
    const [data, setData] = useState(null);
    const [loading, setLoading] = useState(false);

    const load = useCallback(async () => {
        setLoading(true);
        try { setData(await lotteryApi(`/monthly?month=${month}`)); }
        catch (err) { handleError(err.message); }
        finally { setLoading(false); }
    }, [month]);

    useEffect(() => { load(); }, [load]);

    const t = data?.totals;
    const os = overShort(t?.over_short);
    const chart = (data?.days || []).map((d) => ({ day: shortDay(d.business_date), instant: d.instant_sales, online: d.online_net_sales }));

    return (
        <>
            <div className="actionBar">
                <div className="lottery-title">
                    <h2>Monthly lottery report</h2>
                    <p className="card-subtitle">{t ? `${t.days_reported} days with lottery activity` : ' '}
                        {t?.days_missing_terminal ? ` · ${t.days_missing_terminal} without a terminal report` : ''}</p>
                </div>
                <input type="month" className="lottery-select" value={month} max={todayISO().slice(0, 7)}
                    onChange={(e) => e.target.value && setMonth(e.target.value)} aria-label="Month" />
                <button type="button" className="btn" onClick={() => window.print()}>Print</button>
            </div>

            <div className="kpi-row">
                <div className="kpi-card static">
                    <span className="kpi-label">Lottery sales</span>
                    <span className="kpi-value">{money(t?.total_sales)}</span>
                    <span className="kpi-hint">Instant {money(t?.instant_sales)} · Online {money(t?.online_net_sales)}</span>
                </div>
                <div className="kpi-card static">
                    <span className="kpi-label">Cashes paid</span>
                    <span className="kpi-value">{money(t?.total_cashes)}</span>
                    <span className="kpi-hint">Draw {money(t?.online_cashes)} · Instant {money(t?.instant_cashes)}</span>
                </div>
                <div className="kpi-card static">
                    <span className="kpi-label">Commission earned</span>
                    <span className="kpi-value tone-success">{money(t?.commission)}</span>
                    <span className="kpi-hint">Owed to lottery {money(t?.net_due)}</span>
                </div>
                <div className="kpi-card static">
                    <span className="kpi-label">Over / short vs POS</span>
                    <span className={`kpi-value ${os.tone}`}>{t?.over_short === null || t?.over_short === undefined ? '—' : money(t.over_short)}</span>
                    <span className="kpi-hint">{os.text}</span>
                </div>
            </div>

            {loading ? <p className="loading-text">Loading…</p> : !data?.days.length ? (
                <div className="empty-state">No lottery activity in this month yet.</div>
            ) : (
                <>
                    <div className="lottery-grid wide-left">
                        <section className="card">
                            <div className="card-header">
                                <div>
                                    <h3>Daily lottery sales</h3>
                                    <p className="card-subtitle">Instant scratch-off and online (draw) sales, in dollars</p>
                                </div>
                            </div>
                            <div className="chart-wrap">
                                <ResponsiveContainer width="100%" height={240}>
                                    <BarChart data={chart} margin={{ top: 8, right: 8, left: -8, bottom: 0 }} barCategoryGap="25%">
                                        <CartesianGrid stroke="#eef0f3" vertical={false} />
                                        <XAxis dataKey="day" tickLine={false} axisLine={false} tick={{ fill: '#6b7280', fontSize: 12 }} />
                                        <YAxis tickLine={false} axisLine={false} tick={{ fill: '#6b7280', fontSize: 12 }} />
                                        <Tooltip formatter={(v) => money(v)} cursor={{ fill: 'rgba(16,24,40,0.04)' }}
                                            contentStyle={{ borderRadius: 10, border: '1px solid #e6e8ec', boxShadow: '0 12px 32px -8px rgba(16,24,40,.18)' }} />
                                        <Legend iconType="circle" wrapperStyle={{ fontSize: 12 }} />
                                        <Bar dataKey="instant" name="Instant" stackId="s" fill="#0e9f78" stroke="#fff" strokeWidth={1} />
                                        <Bar dataKey="online" name="Online" stackId="s" fill="#6366f1" stroke="#fff" strokeWidth={1} radius={[4, 4, 0, 0]} />
                                    </BarChart>
                                </ResponsiveContainer>
                            </div>
                        </section>
                        <section className="card">
                            <div className="card-header"><h3>Instant sales by game</h3></div>
                            <table className="compare-table">
                                <thead><tr><th>Game</th><th className="num">Tickets</th><th className="num">Sales</th></tr></thead>
                                <tbody>
                                    {data.games.map((g) => (
                                        <tr key={g.game_number}>
                                            <td><strong>{g.game_number}</strong> <span className="muted">{g.name} · {money(g.ticket_price)}</span></td>
                                            <td className="num">{g.tickets}</td>
                                            <td className="num">{money(g.amount)}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                            <p className="card-subtitle">
                                Packs this month: {data.packs.received} received · {data.packs.activated} activated · {data.packs.sold_out_or_settled} sold out/settled · {data.packs.returned} returned
                            </p>
                        </section>
                    </div>

                    <section className="main">
                        <h3 className="table-title">Day by day</h3>
                        <table className="Expense-table lottery-table">
                            <thead>
                                <tr>
                                    <th>Date</th><th className="num">Tickets</th><th className="num">Instant</th><th className="num">Online</th>
                                    <th className="num">Total sales</th><th className="num">Cashes</th><th className="num">Commission</th>
                                    <th className="num">Owed</th><th className="num">Over / short</th>
                                </tr>
                            </thead>
                            <tbody>
                                {data.days.map((d) => (
                                    <tr key={d.business_date}>
                                        <td>{shortDay(d.business_date)}{!d.has_terminal_report && <span className="status low-stock tiny">No terminal</span>}</td>
                                        <td className="num">{d.tickets_sold}</td>
                                        <td className="num">{money(d.instant_sales)}</td>
                                        <td className="num">{money(d.online_net_sales)}</td>
                                        <td className="num"><strong>{money(d.total_sales)}</strong></td>
                                        <td className="num">{money(d.total_cashes)}</td>
                                        <td className="num">{money(d.commission)}</td>
                                        <td className="num">{money(d.net_due)}</td>
                                        <td className={`num ${d.over_short ? 'text-danger' : d.over_short === 0 ? 'text-success' : 'muted'}`}>
                                            {d.over_short === null ? '—' : money(d.over_short)}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                            <tfoot>
                                <tr>
                                    <td>Month</td>
                                    <td className="num">{t.tickets_sold}</td>
                                    <td className="num">{money(t.instant_sales)}</td>
                                    <td className="num">{money(t.online_net_sales)}</td>
                                    <td className="num">{money(t.total_sales)}</td>
                                    <td className="num">{money(t.total_cashes)}</td>
                                    <td className="num">{money(t.commission)}</td>
                                    <td className="num">{money(t.net_due)}</td>
                                    <td className="num">{t.over_short === null ? '—' : money(t.over_short)}</td>
                                </tr>
                            </tfoot>
                        </table>
                    </section>
                </>
            )}
        </>
    );
}

export default MonthlyReport;
