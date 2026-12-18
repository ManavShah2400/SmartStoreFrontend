import { baseUrl } from '../Common/utils';

const auth = () => ({ Authorization: `Bearer ${localStorage.getItem('token')}` });

// Calls the API and returns the whole JSON body. Throws with the server's message.
export const api = async (path, { method = 'GET', body, form } = {}) => {
    const response = await fetch(`${baseUrl}${path}`, {
        method,
        headers: form ? auth() : { 'Content-Type': 'application/json', ...auth() },
        body: form || (body ? JSON.stringify(body) : undefined),
    });
    const result = await response.json().catch(() => ({}));
    if (!response.ok || result.success === false) throw new Error(result.message || 'Request failed');
    return result;
};

export const money = (n) => (n === null || n === undefined || n === '' || Number.isNaN(Number(n))
    ? '—' : `$${Number(n).toFixed(2)}`);
// Costs keep a third decimal only when it matters ($0.333 vs $1.14)
export const cost = (n) => {
    if (n === null || n === undefined || n === '') return '—';
    const v = Number(n);
    return `$${Math.abs(v * 100 - Math.round(v * 100)) > 0.05 ? v.toFixed(3) : v.toFixed(2)}`;
};

// Same rule as the backend: cost / (1 - margin), rounded up to the next price ending in 9 cents
export const suggestPrice = (unitCost, marginPct) => {
    const c = Number(unitCost);
    if (!(c > 0)) return null;
    const m = Math.min(Math.max(Number(marginPct) || 0, 0), 95) / 100;
    const cents = Math.round((c / (1 - m)) * 100);
    return (Math.ceil((cents + 1) / 10) * 10 - 1) / 100;
};
export const marginOf = (price, unitCost) => {
    const p = Number(price);
    const c = Number(unitCost);
    if (!(p > 0) || !(c >= 0)) return null;
    return ((p - c) / p) * 100;
};
