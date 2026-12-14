import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import PosStatus from './PosStatus';
import { posGet, money, money0, count, pct, hourLabel, CHART } from './posApi';
import './Reports.css';

const Change = ({ now, before, label }) => {
    const p = pct(now, before);
    if (p === null) return <div className="live-stat-hint">{label}</div>;
    return <div className={`live-stat-hint ${p >= 0 ? 'up' : 'down'}`}>{p >= 0 ? '▲' : '▼'} {Math.abs(p).toFixed(0)}% {label}</div>;
};

// Dashboard card: today's sales from the POS, refreshed every minute
const LivePosCard = ({ storeId }) => {
    const navigate = useNavigate();
    const [data, setData] = useState(null);
    const [failed, setFailed] = useState(false);

    const load = useCallback(async () => {
        try {
            setData(await posGet(`${storeId}/live`));
            setFailed(false);
        } catch {
            setFailed(true);
        }
    }, [storeId]);

    useEffect(() => {
        if (!storeId) return undefined;
        load();
        const t = setInterval(load, 60 * 1000);
        return () => clearInterval(t);
    }, [storeId, load]);

    const hourly = useMemo(() => {
        if (!data?.hourly) return [];
        const last = Math.max(...data.hourly.map((h) => h.hour), 0);
        const by = Object.fromEntries(data.hourly.map((h) => [h.hour, h.amount]));
        let run = 0;
        return Array.from({ length: last + 1 }, (_, h) => { run += by[h] || 0; return { hour: hourLabel(h), total: Math.round(run * 100) / 100 }; });
    }, [data]);

    if (failed && !data) return null;
    const s = data?.summary;
    const isToday = data?.date === new Date().toLocaleDateString('en-CA');

    return (
        <section className="card card-wide live-pos">
            <div className="card-header">
                <div>
                    <h3>{isToday || !data?.date ? 'Live sales today' : `Latest POS day (${data.date})`}</h3>
                    <p className="card-subtitle">From your Verifone POS, updates every few minutes</p>
                </div>
                <div className="header-actions">
                    <PosStatus agent={data?.agent} />
                    <button className="btn" onClick={() => navigate('/Reports/daily')}>Daily report</button>
                </div>
            </div>

            {!s ? (
                <div className="empty-state">
                    {data?.agent ? 'Waiting for the first sync from the store agent.' : <span>No POS connected yet. <button className="link-btn" onClick={() => navigate('/Sidebar/store-settings?tab=pos')}>Connect your POS →</button></span>}
                </div>
            ) : (
                <>
                    <div className="live-stats">
                        <div className="live-stat">
                            <div className="live-stat-label">{s.status === 'open' && <span className="live-dot" />} Net sales</div>
                            <div className="live-stat-value">{money(s.net_sales)}</div>
                            <Change now={s.net_sales} before={s.status === 'open' ? data.lastWeek?.same_time_sales : data.lastWeek?.net_sales} label={s.status === 'open' ? 'vs this time last week' : 'vs same day last week'} />
                        </div>
                        <div className="live-stat">
                            <div className="live-stat-label">Transactions</div>
                            <div className="live-stat-value">{count(s.transactions)}</div>
                            <div className="live-stat-hint">Avg ticket {money(s.transactions ? s.net_sales / s.transactions : 0)}</div>
                        </div>
                        <div className="live-stat">
                            <div className="live-stat-label">Fuel</div>
                            <div className="live-stat-value">{count(s.fuel_gallons)} gal</div>
                            <div className="live-stat-hint">{money(s.fuel_sales)}</div>
                        </div>
                        <div className="live-stat">
                            <div className="live-stat-label">Inside sales</div>
                            <div className="live-stat-value">{money(s.merch_sales)}</div>
                            <div className="live-stat-hint">{data.yesterday ? `Yesterday by now ${money0(data.yesterday.same_time_sales)} net, full day ${money0(data.yesterday.net_sales)}` : 'No data for yesterday'}</div>
                        </div>
                    </div>
                    <div className="live-bottom">
                        <ResponsiveContainer width="100%" height={200}>
                            <AreaChart data={hourly} margin={{ top: 8, right: 8, left: -4, bottom: 0 }}>
                                <defs>
                                    <linearGradient id="liveFill" x1="0" y1="0" x2="0" y2="1">
                                        <stop offset="0%" stopColor={CHART.brand} stopOpacity={0.25} />
                                        <stop offset="100%" stopColor={CHART.brand} stopOpacity={0} />
                                    </linearGradient>
                                </defs>
                                <CartesianGrid stroke={CHART.grid} vertical={false} />
                                <XAxis dataKey="hour" tickLine={false} axisLine={false} tick={CHART.tick} />
                                <YAxis tickLine={false} axisLine={false} tick={CHART.tick} tickFormatter={money0} />
                                <Tooltip contentStyle={CHART.tooltip} formatter={(v) => [money(v), 'Sales so far']} />
                                <Area type="monotone" dataKey="total" stroke={CHART.brand} strokeWidth={2.5} fill="url(#liveFill)" />
                            </AreaChart>
                        </ResponsiveContainer>
                        <div>
                            <p className="top-title">Top items today</p>
                            <ul className="top-list">
                                {(data.items || []).slice(0, 6).map((i) => (
                                    <li key={i.plu}><span>{i.description || i.plu}</span><span className="num">{money(i.amount)}</span></li>
                                ))}
                            </ul>
                        </div>
                    </div>
                </>
            )}
        </section>
    );
};

export default LivePosCard;
