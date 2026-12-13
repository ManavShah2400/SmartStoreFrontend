import React, { useState, useCallback } from "react";
import { handleError, handleSuccess, baseUrl, apiError } from "../Common/utils";

const DEFAULT_MARKUP = 25;
const withMarkup = (price, markup) => (price * (1 + markup / 100)).toFixed(2);

// One table row per scanned item, built from the match API's answer
const toRow = ({ invoice_item, matched_item, match_type, fuzzy_options }) => {
    const unitPrice = Number(invoice_item.unit_price) || 0;
    // A fuzzy match is only a suggestion, so the user has to pick it
    const exact = match_type === 'Fuzzy' ? null : matched_item;
    const markup = Number(exact?.markup) || DEFAULT_MARKUP;
    return {
        id: invoice_item.id,
        vendorItemId: invoice_item.vendor_item_id || '',
        itemName: invoice_item.item_name,
        size: invoice_item.size || '',
        quantity: invoice_item.quantity ?? '',
        unitPrice,
        markup,
        suggestedPrice: withMarkup(unitPrice, markup),
        threshold: exact?.threshold,
        posPrice: exact?.sell_price,
        posItemId: exact ? String(exact.id) : '',
        options: exact
            ? [{ id: String(exact.id), label: exact.store_item_name }]
            : (fuzzy_options || []).map(option => ({
                id: String(option.itemId),
                label: option.size ? `${option.name} — ${option.size}` : option.name
            })),
        approved: false
    };
};

// Shared by "Check Price" and by the invoice check in Expenses
export function useInvoiceRows() {
    const [rows, setRows] = useState([]);
    const [loading, setLoading] = useState(false);

    // Matches the items against the store's inventory and adds them to the table.
    // replace: start a new list instead of adding to the current one.
    const matchItems = useCallback(async (storeId, items, { replace = false } = {}) => {
        if (!items?.length) {
            handleError("No items were found on this invoice.");
            return false;
        }
        setLoading(true);
        try {
            const response = await fetch(`${baseUrl}/invoice/match-item`, {
                method: "POST",
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${localStorage.getItem('token')}`
                },
                body: JSON.stringify({
                    storeId,
                    // Rows need an id of their own, vendor codes can be missing or repeated
                    invoiceItems: items.map((item, index) => ({ ...item, id: `${Date.now()}-${index}` }))
                })
            });
            const result = await response.json();
            if (!result.success) {
                handleError(apiError(result));
                return false;
            }
            const matched = result.data.map(toRow);
            setRows(prev => replace ? matched : [...prev, ...matched]);
            handleSuccess(result.message);
            return true;
        } catch (err) {
            handleError(err);
            return false;
        } finally {
            setLoading(false);
        }
    }, []);

    const changeRow = (id, field, value) => {
        setRows(prev => prev.map(row => {
            if (row.id !== id) return row;
            const updated = { ...row, [field]: value };
            if (field === 'markup') {
                updated.suggestedPrice = withMarkup(row.unitPrice, Number(value) || 0);
            }
            if (field === 'suggestedPrice') {
                updated.markup = row.unitPrice > 0
                    ? Number((((Number(value) || 0) / row.unitPrice - 1) * 100).toFixed(2))
                    : 0;
            }
            return updated;
        }));
    };

    const toggleAll = () => {
        setRows(prev => {
            const allApproved = prev.every(row => row.approved);
            return prev.map(row => ({ ...row, approved: !allApproved }));
        });
    };

    return { rows, loading, matchItems, changeRow, toggleAll };
}

export function InvoiceItemsTable({ rows, onChange, showApprove = false }) {
    return (
        <table className="inventory-table">
            <thead>
                <tr>
                    {showApprove && <th>Approve</th>}
                    <th style={{ minWidth: '100px' }}>Vendor Item Id</th>
                    <th style={{ minWidth: '200px' }}>Matched Item</th>
                    <th style={{ minWidth: '200px' }}>Item Name</th>
                    <th style={{ minWidth: '50px' }}>Size</th>
                    <th>Quantity</th>
                    <th>Threshold</th>
                    <th>Invoice Price ($)</th>
                    <th>Markup (%)</th>
                    <th>Suggested Price ($)</th>
                    <th style={{ minWidth: '50px' }}>POS Price ($)</th>
                </tr>
            </thead>
            <tbody>
                {rows.map((row) => {
                    const input = (field, props) => (
                        <input value={row[field]} onChange={(e) => onChange(row.id, field, e.target.value)} {...props} />
                    );
                    return (
                        <tr key={row.id}>
                            {showApprove && <td>
                                <input type="checkbox"
                                    style={{ width: '90%' }}
                                    checked={row.approved}
                                    onChange={() => onChange(row.id, 'approved', !row.approved)} />
                            </td>}
                            <td>{input('vendorItemId', { type: 'text' })}</td>
                            <td>
                                <select
                                    className="inputFieldProfile"
                                    value={row.posItemId}
                                    onChange={(e) => onChange(row.id, 'posItemId', e.target.value)}
                                >
                                    <option value="">
                                        {row.options.length ? 'New item (or pick a match)' : 'New item'}
                                    </option>
                                    {row.options.map((option) => (
                                        <option key={option.id} value={option.id}>{option.label}</option>
                                    ))}
                                </select>
                            </td>
                            <td>{input('itemName', { type: 'text' })}</td>
                            <td>{input('size', { type: 'text' })}</td>
                            <td>{input('quantity', { type: 'number', min: 0 })}</td>
                            <td>{row.threshold ?? '-'}</td>
                            <td>{row.unitPrice || '-'}</td>
                            <td>{input('markup', { type: 'number', className: 'text-center' })}</td>
                            <td>{input('suggestedPrice', { type: 'number', step: '0.01', className: 'text-center' })}</td>
                            <td>{row.posPrice ?? '-'}</td>
                        </tr>
                    );
                })}
            </tbody>
        </table>
    );
}
