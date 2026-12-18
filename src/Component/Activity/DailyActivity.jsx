import React, { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
    ChevronLeft, ChevronRight, Mail, Printer, AlertTriangle, CheckCircle2, StickyNote, Trash2,
    BadgeDollarSign, Receipt, Ticket, CalendarClock, ListChecks, Users, ReceiptText, ScanLine, MonitorSmartphone,
} from 'lucide-react';
import { baseUrl, handleError, handleSuccess, apiError } from '../Common/utils';
import { money, ymd, shiftDate } from '../Reports/posApi';
import './DailyActivity.css';

const tz = Intl.DateTimeFormat().resolvedOptions().timeZone;

// Look of each kind of timeline entry
const KIND = {
    posReports: { icon: MonitorSmartphone, tone: 'brand', label: 'POS' },
    sales: { icon: BadgeDollarSign, tone: 'brand', label: 'Sales' },
    expenses: { icon: Receipt, tone: 'danger', label: 'Expense' },
    purchases: { icon: ReceiptText, tone: 'violet', label: 'Purchase' },
    scanInvoice: { icon: ScanLine, tone: 'violet', label: 'Scan' },
    lottery: { icon: Ticket, tone: 'amber', label: 'Lottery' },
    schedule: { icon: CalendarClock, tone: 'info', label: 'Shift' },
    tasks: { icon: ListChecks, tone: 'info', label: 'Task' },
    customers: { icon: Users, tone: 'brand', label: 'Customer' },
    notes: { icon: StickyNote, tone: 'muted', label: 'Note' },
};

const api = async (path, method = 'GET', body) => {
    const res = await fetch(`${baseUrl}/activity/${path}`, {
        method,
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${localStorage.getItem('token')}` },
        body: body ? JSON.stringify(body) : undefined,
    });
    const result = await res.json().catch(() => ({}));
    if (!res.ok || !result.success) throw new Error(apiError(result) || 'Request failed');
    return result;
};

const time12 = (t) => {
    if (!t) return '';
    const [h, m] = t.split(':').map(Number);
    return `${((h + 11) % 12) + 1}:${String(m).padStart(2, '0')} ${h < 12 ? 'AM' : 'PM'}`;
};

// Things worth a look, from the day's numbers
const attentionItems = (s, isToday) => {
    const out = [];
    if (s.lottery) {
        if (!s.lottery.has_counts) out.push({ tone: 'warning', text: 'No scratch-off count saved', to: '/lottery' });
        if (s.lottery.over_short !== null && Math.abs(s.lottery.over_short) >= 0.01)
            out.push({ tone: s.lottery.over_short < 0 ? 'danger' : 'warning', text: `Lottery ${s.lottery.over_short < 0 ? 'short' : 'over'} ${money(Math.abs(s.lottery.over_short))}`, to: '/lottery' });
    }
    if (s.pos === null) out.push({ tone: 'warning', text: 'No POS sales received for this day', to: '/Reports/daily' });
    else if (s.pos && s.pos.status !== 'closed' && !isToday) out.push({ tone: 'warning', text: 'POS day was not closed', to: '/Reports/daily' });
    if (s.tasks?.overdue) out.push({ tone: 'danger', text: `${s.tasks.overdue} overdue task${s.tasks.overdue > 1 ? 's' : ''}`, to: '/MyStore/Task' });
    if (s.tasks?.due_today) out.push({ tone: 'warning', text: `${s.tasks.due_today} task${s.tasks.due_today > 1 ? 's' : ''} still due`, to: '/MyStore/Task' });
    if (s.inventory?.low_stock) out.push({ tone: 'warning', text: `${s.inventory.low_stock} item${s.inventory.low_stock > 1 ? 's' : ''} low on stock`, to: '/MyStore/Inventory?filter=low-stock' });
    if (s.purchases?.unpaid) out.push({ tone: 'info', text: `${s.purchases.unpaid} invoice${s.purchases.unpaid > 1 ? 's' : ''} not paid`, to: '/Finance/expenses' });
    if (s.schedule && s.schedule.shifts === 0) out.push({ tone: 'info', text: 'Nobody scheduled', to: '/MyStore/Schedule' });
    return out;
};

const DailyActivity = () => {
    const navigate = useNavigate();
    const storeId = localStorage.getItem('storeId');
    const userId = Number(localStorage.getItem('UserId'));
    const isOwner = localStorage.getItem('role') === 'Owner';
    const today = ymd();
    const [date, setDate] = useState(today);
    const [data, setData] = useState(null);
    const [loading, setLoading] = useState(true);
    const [note, setNote] = useState('');
    const [busy, setBusy] = useState(false);

    const load = useCallback(async () => {
        if (!storeId) return;
        setLoading(true);
        try {
            const result = await api(`${storeId}?date=${date}&tz=${encodeURIComponent(tz)}`);
            setData(result.data);
        } catch (err) {
            handleError(err.message);
        } finally {
            setLoading(false);
        }
    }, [storeId, date]);
    useEffect(() => { load(); }, [load]);

    const addNote = async (e) => {
        e.preventDefault();
        if (!note.trim()) return;
        setBusy(true);
        try {
            await api(`${storeId}/notes`, 'POST', { date, note });
            setNote('');
            load();
        } catch (err) { handleError(err.message); } finally { setBusy(false); }
    };
    const deleteNote = async (id) => {
        try { await api(`${storeId}/notes/${id}`, 'DELETE'); load(); } catch (err) { handleError(err.message); }
    };
    const emailMe = async () => {
        setBusy(true);
        try {
            const result = await api(`${storeId}/email`, 'POST', { date, tz });
            handleSuccess(result.message);
        } catch (err) { handleError(err.message); } finally { setBusy(false); }
    };

    const s = data?.summary || {};
    const isToday = date === today;
    const nice = new Date(`${date}T12:00:00`).toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' });

    // Summary cards, only for modules the store uses
    const cards = [];
    if (s.pos !== undefined) cards.push({ label: 'POS net sales', value: s.pos ? money(s.pos.net_sales) : '—',
        hint: s.pos ? `${s.pos.transactions} sales · avg ${money(s.pos.avg_ticket)}` : 'No POS data', to: '/Reports/daily' });
    if (s.sales && (s.pos === undefined || s.sales.entries)) cards.push({ label: 'Sales recorded', value: money(s.sales.recorded),
        hint: s.sales.entries ? `${s.sales.entries} entr${s.sales.entries > 1 ? 'ies' : 'y'}` : 'None entered for this day', to: '/Finance/sales' });
    if (s.expenses) cards.push({ label: 'Expenses', value: money(s.expenses.total), hint: `${s.expenses.count} recorded`, to: '/Finance/expenses' });
    if (s.purchases) cards.push({ label: 'Purchases', value: money(s.purchases.total), hint: `${s.purchases.count} invoice${s.purchases.count === 1 ? '' : 's'}`, to: '/Finance/expenses' });
    if (s.lottery) cards.push({ label: 'Lottery sales', value: money(s.lottery.total_sales),
        hint: s.lottery.over_short === null || Math.abs(s.lottery.over_short) < 0.01 ? `Cashes ${money(s.lottery.cashes)}`
            : `${s.lottery.over_short < 0 ? 'Short' : 'Over'} ${money(Math.abs(s.lottery.over_short))}`,
        tone: s.lottery.over_short < 0 ? 'danger' : '', to: '/lottery' });
    if (s.schedule) cards.push({ label: 'Staff hours', value: `${s.schedule.hours}h`, hint: `${s.schedule.shifts} shift${s.schedule.shifts === 1 ? '' : 's'}`, to: '/MyStore/Schedule' });
    if (s.tasks) cards.push({ label: 'Tasks done', value: s.tasks.completed, hint: `${s.tasks.overdue} overdue`, tone: s.tasks.overdue ? 'danger' : '', to: '/MyStore/Task' });
    if (s.inventory) cards.push({ label: 'Low stock', value: s.inventory.low_stock, hint: 'Items at or below threshold', tone: s.inventory.low_stock ? 'warning' : '', to: '/MyStore/Inventory?filter=low-stock' });
    if (s.customers) cards.push({ label: 'New customers', value: s.customers.added, hint: 'Added this day', to: '/customer' });

    const attention = data ? attentionItems(s, isToday) : [];

    return (
        <div className="activity-page">
            <div className="page-header activity-header">
                <div>
                    <h1>Daily Activity</h1>
                    <p className="page-subtitle">{data?.store?.name ? `${data.store.name} · ` : ''}{nice}</p>
                </div>
                <div className="activity-tools no-print">
                    <div className="date-nav">
                        <button className="btn icon-btn" aria-label="Previous day" onClick={() => setDate(shiftDate(date, -1))}><ChevronLeft size={16} /></button>
                        <input type="date" className="date-input" value={date} max={today} onChange={(e) => e.target.value && setDate(e.target.value)} />
                        <button className="btn icon-btn" aria-label="Next day" disabled={isToday} onClick={() => setDate(shiftDate(date, 1))}><ChevronRight size={16} /></button>
                        {!isToday && <button className="btn" onClick={() => setDate(today)}>Today</button>}
                    </div>
                    <button className="btn" onClick={() => window.print()}><Printer size={15} /> Print</button>
                    <button className="btnInv" disabled={busy || !data} onClick={emailMe}><Mail size={15} /> Email me this summary</button>
                </div>
            </div>

            {loading && !data ? <p className="page-subtitle">Loading…</p> : null}

            {data && <>
                <div className="activity-cards">
                    {cards.map(c => (
                        <button key={c.label} type="button" className="kpi-card" onClick={() => navigate(c.to)}>
                            <span className="kpi-label">{c.label}</span>
                            <span className={`kpi-value ${c.tone ? `tone-${c.tone}` : ''}`}>{c.value}</span>
                            <span className="kpi-hint">{c.hint}</span>
                        </button>
                    ))}
                </div>

                <div className="activity-grid">
                    <section className="card activity-timeline-card">
                        <div className="card-header">
                            <div>
                                <h3>Timeline</h3>
                                <p className="card-subtitle">What happened {isToday ? 'today' : 'this day'}, as it was recorded in SmartStore.</p>
                            </div>
                            <span className="pill pill-info">{data.timeline.length} events</span>
                        </div>
                        {data.timeline.length === 0 ? (
                            <div className="empty-state">Nothing recorded {isToday ? 'yet today' : 'for this day'}.</div>
                        ) : (
                            <ol className="timeline">
                                {data.timeline.map((t, i) => {
                                    const k = KIND[t.module] || KIND.notes;
                                    const Icon = k.icon;
                                    return (
                                        <li key={i} className="timeline-item">
                                            <span className="timeline-time">{time12(t.time)}</span>
                                            <span className={`timeline-dot tone-${k.tone}`}><Icon size={14} /></span>
                                            <div className="timeline-body">
                                                <p className="timeline-title">{t.title}</p>
                                                <p className="timeline-meta">
                                                    <span className="timeline-kind">{k.label}</span>
                                                    {t.detail && <span>{t.detail}</span>}
                                                    {t.who && <span>by {t.who}</span>}
                                                </p>
                                            </div>
                                        </li>
                                    );
                                })}
                            </ol>
                        )}
                    </section>

                    <div className="activity-side">
                        <section className="card">
                            <h3>Needs attention</h3>
                            {attention.length === 0 ? (
                                <div className="attention-ok"><CheckCircle2 size={16} /> All clear</div>
                            ) : (
                                <ul className="attention-list">
                                    {attention.map((a, i) => (
                                        <li key={i}>
                                            <button type="button" className={`attention-item tone-${a.tone}`} onClick={() => navigate(a.to)}>
                                                <AlertTriangle size={14} /> {a.text}
                                            </button>
                                        </li>
                                    ))}
                                </ul>
                            )}
                        </section>

                        {s.schedule && (
                            <section className="card">
                                <h3>Who's working</h3>
                                {s.schedule.people.length === 0 ? <p className="card-subtitle">No shifts scheduled.</p> : (
                                    <ul className="people-list">
                                        {s.schedule.people.map((p, i) => (
                                            <li key={i}>
                                                <span className="avatar">{(p.name || '?').charAt(0)}</span>
                                                <span className="person-name">{p.name}{p.role ? <small>{p.role}</small> : null}</span>
                                                <span className="person-time">{time12(p.start)} – {time12(p.end)}</span>
                                            </li>
                                        ))}
                                    </ul>
                                )}
                            </section>
                        )}

                        {s.inventory && s.inventory.low_stock_items.length > 0 && (
                            <section className="card">
                                <h3>Low stock</h3>
                                <ul className="low-list">
                                    {s.inventory.low_stock_items.slice(0, 5).map((it, i) => (
                                        <li key={i}><span>{it.name}</span><span className="status low-stock">{it.quantity ?? 0}</span></li>
                                    ))}
                                </ul>
                            </section>
                        )}

                        <section className="card">
                            <h3>Notes for the day</h3>
                            <form onSubmit={addNote} className="note-form no-print">
                                <textarea rows={2} maxLength={500} placeholder="E.g. Cooler repaired, delivery came late…"
                                    value={note} onChange={(e) => setNote(e.target.value)} />
                                <button className="btnInv" disabled={busy || !note.trim()}>Add note</button>
                            </form>
                            {data.notes.length > 0 && (
                                <ul className="note-list">
                                    {data.notes.map(n => (
                                        <li key={n.id}>
                                            <p>{n.note}</p>
                                            <span className="note-meta">{n.by || 'Someone'} · {time12(n.time)}
                                                {(isOwner || n.created_by === userId) &&
                                                    <button type="button" className="note-delete no-print" aria-label="Delete note" onClick={() => deleteNote(n.id)}><Trash2 size={13} /></button>}
                                            </span>
                                        </li>
                                    ))}
                                </ul>
                            )}
                        </section>
                    </div>
                </div>
            </>}
        </div>
    );
};

export default DailyActivity;
