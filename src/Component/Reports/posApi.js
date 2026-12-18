import { baseUrl } from '../Common/utils';

// GET from the /pos API with the signed-in user's token. Throws with the server's message.
export const posGet = async (path) => {
    const response = await fetch(`${baseUrl}/pos/${path}`, {
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${localStorage.getItem('token')}` },
    });
    const result = await response.json().catch(() => ({}));
    if (!response.ok || !result.success) throw new Error(result.message || 'Could not load POS data');
    return result.data;
};

export const posSend = async (path, method, body) => {
    const response = await fetch(`${baseUrl}/pos/${path}`, {
        method,
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${localStorage.getItem('token')}` },
        body: body ? JSON.stringify(body) : undefined,
    });
    const result = await response.json().catch(() => ({}));
    if (!response.ok || !result.success) throw new Error(result.message || 'Request failed');
    return result.data;
};

export const money = (n, digits = 2) => `$${Number(n || 0).toLocaleString('en-US', { minimumFractionDigits: digits, maximumFractionDigits: digits })}`;
export const money0 = (n) => money(n, 0);
export const count = (n, digits = 0) => Number(n || 0).toLocaleString('en-US', { maximumFractionDigits: digits });
export const pct = (now, before) => (before ? ((now - before) / before) * 100 : null);

// Local YYYY-MM-DD (not UTC, so late evening stays "today")
export const ymd = (d = new Date()) =>
    `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
export const ym = (d = new Date()) => ymd(d).slice(0, 7);
export const shiftDate = (s, days) => {
    const d = new Date(`${s}T12:00:00`);
    d.setDate(d.getDate() + days);
    return ymd(d);
};
export const shiftMonth = (s, months) => {
    const d = new Date(`${s}-01T12:00:00`);
    d.setMonth(d.getMonth() + months);
    return ym(d);
};
export const longDate = (s) => new Date(`${s}T12:00:00`).toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' });
export const monthName = (s) => new Date(`${s}-01T12:00:00`).toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
export const hourLabel = (h) => (h === 0 ? '12a' : h < 12 ? `${h}a` : h === 12 ? '12p' : `${h - 12}p`);

export const ago = (ts) => {
    if (!ts) return 'never';
    const mins = Math.round((Date.now() - new Date(ts).getTime()) / 60000);
    if (mins < 1) return 'just now';
    if (mins < 60) return `${mins} min ago`;
    const h = Math.round(mins / 60);
    if (h < 24) return `${h} hr ago`;
    return `${Math.round(h / 24)} days ago`;
};

// Chart colours from theme.css
export const CHART = {
    brand: '#0e9f78', brandSoft: '#a7f3da', indigo: '#6366f1', amber: '#f59e0b', sky: '#0ea5e9', rose: '#f43f5e', slate: '#94a3b8',
    grid: '#eef0f3', tick: { fill: '#6b7280', fontSize: 12 },
    tooltip: { borderRadius: 10, border: '1px solid #e6e8ec', boxShadow: '0 12px 32px -8px rgba(16,24,40,.18)' },
};
