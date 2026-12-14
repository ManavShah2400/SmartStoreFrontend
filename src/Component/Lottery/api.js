import { baseUrl, apiError } from '../Common/utils';

// Small fetch wrapper for /lottery/:storeId/... Throws with the API's message on failure.
export const lotteryApi = async (path, { method = 'GET', body } = {}) => {
    const storeId = localStorage.getItem('storeId');
    const response = await fetch(`${baseUrl}/lottery/${storeId}${path}`, {
        method,
        headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${localStorage.getItem('token')}`,
        },
        body: body ? JSON.stringify(body) : undefined,
    });
    const result = await response.json().catch(() => ({}));
    if (!response.ok || result.success === false) {
        throw new Error(apiError(result) || `Request failed (${response.status})`);
    }
    return result.data;
};

export const money = (v) =>
    v === null || v === undefined
        ? '—'
        : Number(v).toLocaleString('en-US', { style: 'currency', currency: 'USD' });

// Positive = register shows more than the lottery records, negative = short
export const overShort = (v) => {
    if (v === null || v === undefined) return { text: 'No POS totals', tone: '' };
    if (Math.abs(v) < 0.005) return { text: 'Balanced', tone: 'tone-success' };
    return { text: `${v > 0 ? 'Over' : 'Short'} ${money(Math.abs(v))}`, tone: 'tone-danger' };
};

export const todayISO = () => {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};

export const STATUS_LABEL = {
    received: 'In stock',
    active: 'Active',
    sold_out: 'Sold out',
    settled: 'Settled',
    returned: 'Returned',
};
