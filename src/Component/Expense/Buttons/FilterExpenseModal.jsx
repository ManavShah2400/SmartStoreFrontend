import React, { useState, useEffect } from "react";
import Modal from "react-modal";

export const emptyExpenseFilters = {
    category: '',
    vendor: '',
    status: '',
    paymentMethod: '',
    minAmount: '',
    maxAmount: '',
    fromDate: '',
    toDate: '',
};

// Number of filters that are set, used for the "Filter (2)" badge.
export const countActiveFilters = (filters) =>
    Object.values(filters || {}).filter((v) => v !== '' && v !== null && v !== undefined).length;

// Returns true when an invoice/expense row matches every filter that is set.
export const matchesExpenseFilters = (item, filters) => {
    if (!filters) return true;
    const { category, vendor, status, paymentMethod, minAmount, maxAmount, fromDate, toDate } = filters;
    const amount = Number(item.total_amount) || 0;
    // invoice_date comes back as an ISO string; compare on the YYYY-MM-DD part.
    const day = item.invoice_date ? String(item.invoice_date).split('T')[0] : '';

    if (category && item.category !== category) return false;
    if (vendor && !(item.company_name || '').toLowerCase().includes(vendor.toLowerCase())) return false;
    if (status && item.status !== status) return false;
    if (paymentMethod && item.payment_method !== paymentMethod) return false;
    if (minAmount !== '' && amount < Number(minAmount)) return false;
    if (maxAmount !== '' && amount > Number(maxAmount)) return false;
    if (fromDate && (!day || day < fromDate)) return false;
    if (toDate && (!day || day > toDate)) return false;
    return true;
};

const uniqueValues = (items, key) =>
    [...new Set((items || []).map((i) => i[key]).filter(Boolean))].sort();

const FilterExpenseModal = ({ show, onClose, onSuccess, filters, expenses }) => {
    const [form, setForm] = useState(emptyExpenseFilters);

    // Re-open the popup with whatever filters are currently applied.
    useEffect(() => {
        if (show) setForm({ ...emptyExpenseFilters, ...(filters || {}) });
    }, [show, filters]);

    if (!show) return null;

    const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

    // Options come from the expenses already loaded for the month, plus the
    // fixed values the backend allows.
    const categories = uniqueValues(expenses, 'category');
    const paymentMethods = [...new Set(['Cash', 'EFT', 'Cheque', ...uniqueValues(expenses, 'payment_method')])];

    const handleSubmit = (e) => {
        e.preventDefault();
        if (form.minAmount !== '' && form.maxAmount !== '' && Number(form.minAmount) > Number(form.maxAmount)) {
            return;
        }
        onSuccess(form);
        onClose();
    };

    const handleClear = () => {
        setForm(emptyExpenseFilters);
        onSuccess(emptyExpenseFilters);
        onClose();
    };

    const amountError = form.minAmount !== '' && form.maxAmount !== ''
        && Number(form.minAmount) > Number(form.maxAmount);

    return (
        <Modal isOpen={true} onRequestClose={onClose} ariaHideApp={false} className="demo" id="filter-expense-modal">
            <h3>Filter Expense</h3>
            <form onSubmit={handleSubmit}>
                <div className="invoice-modal">
                    <div className="modalField">
                        <label>Category</label>
                        <select name="category" value={form.category} onChange={handleChange}>
                            <option value="">All categories</option>
                            {categories.map((c) => <option key={c} value={c}>{c}</option>)}
                        </select>
                    </div>
                    <div className="modalField">
                        <label>Vendor's Name</label>
                        <input name="vendor" placeholder="Vendor name" value={form.vendor} onChange={handleChange} />
                    </div>
                    <div className="modalField">
                        <label>Status</label>
                        <select name="status" value={form.status} onChange={handleChange}>
                            <option value="">All statuses</option>
                            <option value="Paid">Paid</option>
                            <option value="Pending">Pending</option>
                            <option value="Blocked">Blocked</option>
                        </select>
                    </div>
                    <div className="modalField">
                        <label>Payment Method</label>
                        <select name="paymentMethod" value={form.paymentMethod} onChange={handleChange}>
                            <option value="">All methods</option>
                            {paymentMethods.map((m) => <option key={m} value={m}>{m}</option>)}
                        </select>
                    </div>
                    <div className="modalField">
                        <label>Min Amount ($)</label>
                        <input name="minAmount" type="number" min="0" step="0.01" placeholder="0"
                            value={form.minAmount} onChange={handleChange} />
                    </div>
                    <div className="modalField">
                        <label>Max Amount ($)</label>
                        <input name="maxAmount" type="number" min="0" step="0.01" placeholder="Any"
                            value={form.maxAmount} onChange={handleChange} />
                    </div>
                    <div className="modalField">
                        <label>From Date</label>
                        <input name="fromDate" type="date" value={form.fromDate} onChange={handleChange} />
                    </div>
                    <div className="modalField">
                        <label>To Date</label>
                        <input name="toDate" type="date" value={form.toDate} onChange={handleChange} />
                    </div>
                </div>
                {amountError && <p style={{ color: '#721c24' }}>Min amount can't be more than max amount.</p>}
                <button type="submit" disabled={amountError}>Apply</button>
                <button type="button" onClick={handleClear}>Clear</button>
                <button type="button" onClick={onClose}>Cancel</button>
            </form>
        </Modal>
    );
}

export default FilterExpenseModal;
