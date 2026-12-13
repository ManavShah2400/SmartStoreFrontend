import React, { useState, useEffect, useRef } from "react";
import { useLocation, useNavigate } from 'react-router-dom';
import { handleError, handleSuccess, baseUrl, apiError } from "../Common/utils";
import Modal from "react-modal";
import AddItem from "./addItem";
import { useInvoiceRows, InvoiceItemsTable } from "./invoiceItems";

function InvoiceChecker() {
    const location = useLocation();
    const navigate = useNavigate();
    const invoice = location.state?.invoice;
    const [saving, setSaving] = useState(false);
    const [addItem, setAddItem] = useState(false);
    const didRun = useRef(false);
    const { rows, loading, matchItems, changeRow, toggleAll } = useInvoiceRows();

    useEffect(() => {
        if (didRun.current || !invoice?.invoiceItems?.length) return;
        didRun.current = true;
        matchItems(invoice.storeId, invoice.invoiceItems, { replace: true });
    }, [invoice, matchItems]);

    const handleAddItem = async (item) => {
        if (await matchItems(invoice.storeId, [item])) setAddItem(false);
    };

    const send = async (url, body) => {
        const response = await fetch(url, {
            method: "POST",
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${localStorage.getItem('token')}`
            },
            body: JSON.stringify(body)
        });
        const result = await response.json();
        if (!result.success) throw new Error(apiError(result));
        handleSuccess(result.message);
    };

    const saveInvoice = () => {
        const details = invoice.invoiceDetails;
        return send(`${baseUrl}/invoice/save/${invoice.storeId}`, {
            invoice_number: details.invoiceNumber,
            category: details.category,
            invoice_date: details.invoiceDate,
            company_name: details.companyName,
            note: details.note,
            payment_method: details.paymentMethod,
            status: details.paymentMethod === 'Cash' ? 'Paid' : "Pending",
            total_amount: details.totalAmount
        });
    };

    // Updating the same items twice changes nothing, so it is safe to retry when the invoice fails
    const saveItems = (approved) => send(`${baseUrl}/inventory/${invoice.storeId}/bulk-items`, {
        matchedItems: approved.map(row => ({
            invoice_item: {
                item_name: row.itemName,
                vendor_item_id: row.vendorItemId || null,
                unit_price: row.unitPrice || null,
                sell_price: row.suggestedPrice,
                size: row.size || null,
                quantity: row.quantity
            },
            matched_item: row.posItemId ? { id: Number(row.posItemId) } : null
        }))
    });

    const handleSave = async (withItems) => {
        const approved = rows.filter(row => row.approved);
        if (withItems && approved.length === 0) {
            return handleError('Approve at least one item, or save only the invoice.');
        }
        if (withItems && approved.some(row => !row.itemName.trim())) {
            return handleError('Every approved item needs a name.');
        }
        setSaving(true);
        try {
            if (withItems) await saveItems(approved);
            await saveInvoice();
            navigate('/Finance/expenses');
        } catch (err) {
            handleError(err);
        } finally {
            setSaving(false);
        }
    };

    if (!invoice) {
        return (
            <div className="main">
                <p>There is no invoice to check. Upload one from the Expenses page.</p>
                <button type="button" className="btnInv" onClick={() => navigate('/Finance/expenses')}>Go to Expenses</button>
            </div>
        );
    }

    const busy = loading || saving;
    return (
        <div className="main">
            {busy && <p>Loading...</p>}
            <InvoiceItemsTable rows={rows} onChange={changeRow} showApprove />
            <Modal
                isOpen={addItem}
                onRequestClose={() => setAddItem(false)}
                ariaHideApp={false}
                id="item-modal"
                className="demo">
                <AddItem onClose={() => setAddItem(false)} onSuccess={handleAddItem} />
            </Modal>
            <div className="invoice-btn">
                <button type="button" className="btnInv" onClick={() => setAddItem(true)} disabled={busy}>Add Non-scanned Item</button>
                <button type="button" className="btnInv" onClick={toggleAll} disabled={busy}>
                    Approve All
                </button>
                <button type="button" className="btnInv" onClick={() => handleSave(true)} disabled={busy}>
                    Save to Database
                </button>
                <button type="button" className="btnInv" onClick={() => handleSave(false)} disabled={busy}>
                    Save Invoice Without Items
                </button>
            </div>
        </div>
    )
}

export default InvoiceChecker;
