import React, { useState, useEffect, useRef, useCallback } from "react";
import { useLocation, useNavigate } from 'react-router-dom';
import { handleError, handleSuccess, baseUrl } from "../Common/utils";
import Modal from "react-modal";
import AddItem from "./addItem";

function InvoiceChecker() {
    const location = useLocation();
    const [loading, setLoading] = useState(false);
    const [addItem, setAddItem] = useState(false);
    const invoice = location.state?.invoice || {};
    const didRun = useRef(false);
    // console.log("invoice", invoice);
    const [form, setForm] = useState({
        matchedItems: []
    });

    const [items, setItems] = useState(invoice?.invoiceItems || []);
    if (!invoice.invoiceItems) {
        console.warn("No invoice data received, skipping fetch.");
    }
    const [approvedItems, setApprovedItems] = useState({});
    const navigate = useNavigate();
    const handleAddItem = (item) => {
        const newItem = {
            ...item,
            _id: crypto.randomUUID()
        };
        const updated = [...items, newItem];
        didRun.current = false;
        setItems(updated);
        setAddItem(false);
        console.log('updated', updated);
    };
    const matchItems = useCallback(async (storeId, invoiceItems, token) => {
        setLoading(true);
        console.log('trying to match items');
        if (!invoiceItems) {
            handleError("Invoice items are not visible. Referesh the page or try again");
            setLoading(false);
        } try {
            const url = `${baseUrl}/invoice/match-item`;
            console.log('new Items', invoiceItems);
            const response = await fetch(url, {
                method: "POST",
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify({
                    storeId: storeId,
                    invoiceItems: invoiceItems,
                })
            });
            const result = await response.json();
            // console.log('result:', result);
            const { message, success, error, data } = result;
            if (success) {
                handleSuccess(message);
                console.log('data', data);
                // setfuzzyItems(data.fuzzyOptions);
                const matchedItems = data.map(entry => {
                    const unitPrice = parseFloat(entry['Unit Price'].replace("$", "") || 0);
                    const markup = entry.defaultMarkup || 25;

                    const suggestedPrice = (unitPrice * (1 + markup / 100)).toFixed(2);

                    return {
                        vendorItemId: entry["Vendor Item Id"],
                        vendorItemName: entry["Item Name"],
                        markup: markup,
                        posUnitPrice: unitPrice,
                        threshold: entry.matchedItem?.threshold || 0,
                        suggestedPrice: suggestedPrice,
                        matchType: entry.matchType || "",
                        posItemId: entry.matchedItem?._id || "",
                        posItemName: entry.matchedItem?.pos_item_name || "",
                        posSize: entry.matchedItem?.package_size || "",
                        unit_price: entry.matchedItem?.unit_price || "",
                        fuzzyOptions: entry.fuzzyOptions || [],
                        pluCode: entry.matchedItem?.plu_code || '',
                    };
                });

                setForm(prev => ({
                    ...prev,
                    matchedItems: [...matchedItems],
                }));
                // console.log(form);
            } else {
                handleError(error);
            }
        } catch (err) {
            handleError(err);
            console.log('Error:', err)
        } finally {
            setLoading(false);
        }
    }, []);

    const handleSubmit = async () => {
        setLoading(true);
        console.log('Tried to add an invoice.')
        try {
            //Change url before hosting
            const url = `${baseUrl}/invoice/save/${invoice?.storeId}`;

            const response = await fetch(url, {
                method: "POST",
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${invoice?.token}`
                },
                body: JSON.stringify({
                    invoice_number: invoice?.invoiceDetails.invoiceNumber,
                    category: invoice?.invoiceDetails.category,
                    invoice_date: invoice?.invoiceDetails.invoiceDate,
                    company_name: invoice?.invoiceDetails.companyName,
                    note: invoice?.invoiceDetails.note,
                    payment_method: invoice?.invoiceDetails.paymentMethod,
                    status: invoice?.invoiceDetails.paymentMethod === 'Cash' ? 'Paid' : "Pending",
                    total_amount: invoice?.invoiceDetails.totalAmount
                })
            });
            const result = await response.json();
            const { message, success } = result;
            if (success) {
                handleSuccess(message);
                navigate('/Finance/expenses');
            } else {
                handleError(message);
            }
        } catch (err) {
            handleError(err);
            console.log(err);
        } finally {
            setLoading(false);
        }
    }

    const handleSave = async () => {
        console.log(approvedItems);
        // const selected = items.filter((item) => approvedItems[item._id]);
        const selected = items
            .filter(item => approvedItems[item._id])
            .map(item => {
                const match = form.matchedItems.find(m => m.vendorItemId === item["Vendor Item Id"]);
                return {
                    vendorItemId: match?.pluCode || item["Vendor Item Id"],
                    posItemId: match?.posItemId || null,
                    posItemName: match?.posItemName || item["Item Name"],
                    size: match?.posSize || item['Size'],
                    threshold: match?.threshold || 0,
                    suggestedPrice: match?.suggestedPrice || match?.unit_price || 0,
                    markup: match?.markup || 0,
                    quantity: item.quantity || 0,
                    unit_price: match?.unit_price || 0
                };
            });

        console.log("Saving items:", selected);
        // call API or update DB here
        setLoading(true);
        if (!invoice?.storeId) {
            return handleError('Store Id is not available. Try again!');
        }
        try {
            const url = `${baseUrl}/inventory/${invoice?.storeId}/bulk-items`;
            const response = await fetch(url, {
                method: "POST",
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${invoice?.token}`
                },
                body: JSON.stringify({
                    items: selected
                })
            });
            const result = await response.json();
            const { message, success } = result;
            if (success) {
                handleSuccess(message);
                await handleSubmit();
                navigate('/Finance/expenses');
            } else {
                handleError(message);
            }
        } catch (err) {
            handleError(err);
            console.log('Error:', err)
        } finally {
            setLoading(false);
        }
    };
    // handle changes to any field (name, cost, quantity, markup)
    const handleFieldChange = (vendorItemId, field, value) => {
        setForm(prev => ({
            ...prev,
            matchedItems: prev.matchedItems.map(m => {
                if (m.vendorItemId !== vendorItemId) return m;

                let updatedItem = { ...m };

                // --- POS item selected (fuzzy or exact) ---
                if (field === "posItemId") {
                    const selectedOption = (m.fuzzyOptions || []).find(f => f.itemId === value);

                    updatedItem.posItemId = value;
                    updatedItem.posItemName = selectedOption?.name || m.posItemName;
                    updatedItem.posSize = selectedOption?.size || m.size;
                    updatedItem.unit_price = selectedOption?.unit_price ?? m.unit_price;

                    // recalc suggested price using markup
                    if (updatedItem.unit_price != null && updatedItem.markup != null) {
                        updatedItem.suggestedPrice = (updatedItem.unit_price * (1 + updatedItem.markup / 100)).toFixed(2);
                    }

                    return updatedItem;
                }

                // --- Markup updated ---
                if (field === "markup") {
                    const newMarkup = Number(value);

                    const unitPrice = updatedItem.posUnitPrice != null
                        ? Number(updatedItem.posUnitPrice)
                        : 0;

                    updatedItem.markup = newMarkup;
                    updatedItem.suggestedPrice = (unitPrice * (1 + newMarkup / 100)).toFixed(2);

                    return updatedItem;
                }

                // --- Suggested Price updated manually ---
                if (field === "suggestedPrice") {
                    const newSuggested = Number(value) || 0;
                    const unitPrice = updatedItem.posUnitPrice != null
                        ? Number(updatedItem.posUnitPrice)
                        : 0;

                    updatedItem.suggestedPrice = newSuggested;
                    updatedItem.markup = unitPrice > 0
                        ? Number((((newSuggested / unitPrice) - 1) * 100).toFixed(2))
                        : 0;

                    return updatedItem;
                }

                // --- Fallback for other fields (name, quantity, etc.) ---
                updatedItem[field] = value;
                return updatedItem;
            })
        }));

        // --- Also update the items list if the field is a direct invoice property ---
        if (field !== "posItemId" && field !== "markup" && field !== "suggestedPrice") {
            setItems(prev =>
                prev.map(item =>
                    item["Vendor Item Id"] === vendorItemId
                        ? { ...item, [field]: value }
                        : item
                )
            );
        }
    };

    useEffect(() => {
        if (items.length > 0) {
            const initialApprovals = {};
            items.forEach(item => initialApprovals[item._id] = false);
            setApprovedItems(initialApprovals);
        }
    }, [items]);

    useEffect(() => {
        if (didRun.current) return;
        if (items.length === 0) return;
        matchItems(invoice.storeId, items, invoice.token);
        didRun.current = true;
        // eslint-disable-next-line react-hooks/exhaustive-deps -- intentionally runs only on the listed values
    }, [items]);


    const toggleApproval = (id) => {
        setApprovedItems(prev => {
            if (id === "ALL") {
                const allApproved = Object.values(prev).every(Boolean);
                const newState = {};
                Object.keys(prev).forEach(key => {
                    newState[key] = !allApproved;
                });
                return newState;
            } else {
                return { ...prev, [id]: !prev[id] };
            }
        });
    };

    return (
        <div className="main">
            {(
                loading === true
                    ? <></>
                    :
                    <table className="inventory-table">
                        <thead>
                            <tr>
                                <th>Approve</th>
                                <th style={{ minWidth: '100px' }}>Vendor Item Id</th>
                                <th style={{ minWidth: '200px' }}>Matched Item</th>
                                <th style={{ minWidth: '200px' }}>Item Name</th>
                                <th style={{ minWidth: '50px' }}>Size</th>
                                <th>Quantity</th>
                                <th>Threshold</th>
                                <th>Invoice Price ($)</th>
                                <th>Markup</th>
                                <th>Suggested Price ($)</th>
                                <th style={{ minWidth: '50px' }}>POS Price ($)</th>
                            </tr>
                        </thead>
                        <tbody>
                            {items.map((item) => {
                                // const unitPrice = parseFloat(item['Unit Price'].replace("$", "") || 0);
                                const match = form.matchedItems.find(m => m.vendorItemId === item['Vendor Item Id']);
                                // const Markup = match ? match.markup : defaultMarkup;
                                // const SuggestedPrice = `$${(unitPrice * (1 + (item.Markup || 0) / 100)).toFixed(2)}`;
                                return (
                                    <tr key={item._id}>
                                        <td key={`${item._id}-approve`}>
                                            <input type="checkbox"
                                                style={{ width: '90%' }}
                                                checked={approvedItems[item._id] || false}
                                                onChange={() => toggleApproval(item._id)} />
                                        </td>
                                        <td key={`${item._id}-vendorItemId`}>
                                            <input type="text"
                                                value={match?.vendorItemId}
                                                onChange={(e) =>
                                                    handleFieldChange(item["Vendor Item Id"], 'Vendor Item Id', e.target.value)} />
                                        </td>
                                        <td key={`${item._id}-matchedItem`}>
                                            {(match?.matchType === 'None'
                                                ? <input text='text'
                                                    style={{ textAlign: 'center' }}
                                                    value={match?.posItemName || '-'}
                                                    onChange={(e) =>
                                                        handleFieldChange(item["Vendor Item Id"], 'posItemId', e.target.value)}
                                                />
                                                : <select
                                                    className="inputFieldProfile"
                                                    value={match?.posItemId || ""}
                                                    onChange={(e) =>
                                                        handleFieldChange(item["Vendor Item Id"], 'posItemId', e.target.value)}
                                                >
                                                    {(match?.matchType !== 'Fuzzy'
                                                        ? <option value={match?.posItemId}>
                                                            {match?.posItemName}</option>
                                                        : <option value="">Select Item</option>
                                                    )}
                                                    {(match?.fuzzyOptions || []).map((matchItem) => (
                                                        <option key={matchItem.itemId}
                                                            value={matchItem.itemId}>
                                                            {matchItem.name} — {matchItem.size}
                                                        </option>
                                                    ))}
                                                </select>
                                            )}
                                        </td>
                                        <td key={`${item._id}-itemName`}>
                                            <input type="text"
                                                value={match?.vendorItemName}
                                                onChange={(e) =>
                                                    handleFieldChange(item["Vendor Item Id"], 'itemName', e.target.value)
                                                } />
                                        </td>
                                        <td key={`${item._id}-size`}>
                                            <input type="text"
                                                value={match?.posSize}
                                                onChange={(e) =>
                                                    handleFieldChange(item["Vendor Item Id"], 'posSize', e.target.value)
                                                } />
                                        </td>
                                        <td key={`${item._id}-quantity`}>
                                            <input type="number"
                                                value={match?.Quantity}
                                                onChange={(e) =>
                                                    handleFieldChange(item["Vendor Item Id"], 'quantity', e.target.value)
                                                } />
                                        </td>
                                        <td key={`${item._id}-threshold`}>
                                            <input type="number"
                                                value={match?.threshold}
                                                onChange={(e) =>
                                                    handleFieldChange(item["Vendor Item Id"], 'threshold', e.target.value)}
                                            />
                                        </td>
                                        <td key={`${item._id}-invoicePrice`}>
                                            {match?.posUnitPrice || '-'}
                                        </td>
                                        <td key={`${item._id}-markup`}>
                                            <input
                                                type="number"
                                                className="text-center"
                                                value={match?.markup}
                                                onChange={(e) =>
                                                    handleFieldChange(item["Vendor Item Id"], "markup", Number(e.target.value))
                                                }
                                            />
                                        </td>
                                        <td key={`${item._id}-suggestedPrice`}>
                                            <input
                                                type="number"
                                                prefix="$"
                                                className="text-center"
                                                value={match?.suggestedPrice}
                                                onChange={(e) =>
                                                    handleFieldChange(item["Vendor Item Id"], "suggestedPrice", Number(e.target.value))
                                                }
                                            />
                                        </td>
                                        <td key={`${item._id}-unitPrice`}>
                                            {match?.unit_price || '-'}
                                        </td>
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>
            )}
            <Modal
                isOpen={addItem}
                onRequestClose={() => setAddItem(false)}
                ariaHideApp={false}
                id="item-modal"
                className="demo">
                <AddItem onClose={() => setAddItem(false)} onSuccess={handleAddItem} />
            </Modal>
            <div className="invoice-btn">
                <button type="button" className="btnInv" onClick={() => setAddItem(true)}>Add Non-scanned Item</button>
                <button type="button" className="btnInv" onClick={() => toggleApproval('ALL')}>
                    Approve All
                </button>
                <button type="button" className="btnInv" onClick={handleSave}>
                    Save to Database
                </button>
                <button type="button" className="btnInv" onClick={handleSubmit}>
                    Return without saving
                </button>
            </div>
        </div>
    )
}

export default InvoiceChecker;