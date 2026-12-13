import React, { useState, useEffect, useCallback } from "react";
import { Icons } from "../Assest/icons";
import { handleError, handleSuccess, baseUrl } from "../Common/utils";
import './uploadFile.css';
import UploadFileModal from "./uploadFileModal";
import Modal from "react-modal";

const { Upload } = Icons;
function Invoice() {
    const [, setLoading] = useState(false);
    const [showBox, setShowBox] = useState(false);

    const toogleBox = () => setShowBox(true);
    const [selectedFile, setSelectedFile] = useState(null);
    // eslint-disable-next-line no-unused-vars -- used by an unfinished feature
    const [invoiceItems, setInvoiceItems] = useState([]);
    const [storeId, setStoreId] = useState(null);
    const [token, setToken] = useState(null);
    // eslint-disable-next-line no-unused-vars -- used by an unfinished feature
    const [markup, setMarkup] = useState(20);
    // eslint-disable-next-line no-unused-vars -- used by an unfinished feature
    const [form, setForm] = useState({
        matchedItems: []
    });

    const handleClose = () => {
        setShowBox(false);
    };

    useEffect(() => {
        const savedStoreId = localStorage.getItem('storeId');
        const savedToken = localStorage.getItem('token');
        setToken(savedToken);
        setStoreId(savedStoreId);
    }, []);

    // eslint-disable-next-line no-unused-vars -- used by an unfinished feature
    const handleUpload = async (e) => {
        e.preventDefault();
        setLoading(true);
        if (!selectedFile) {
            handleError("Please select a file first!");
            setLoading(false);
            return;
        }
        const formData = new FormData();
        formData.append("file", selectedFile);
        try {
            const response = await fetch(`${baseUrl}/invoice/upload`, {
                method: "POST",
                body: formData,
            });
            const result = await response.json();
            console.log(result);
            if (result && result.invoice && Array.isArray(result.invoice.invoice_items)) {
                setInvoiceItems(result.invoice.invoice_items);
            } else {
                setInvoiceItems([]);
                handleError("Invalid data received from server.");
            }
            setShowBox(false); // close modal after upload
            setSelectedFile(null); // reset file input
        } catch (error) {
            handleError("Failed to upload invoice.");
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    const matchItems = useCallback(async (invoiceItems) => {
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
        // eslint-disable-next-line react-hooks/exhaustive-deps -- intentionally runs only on the listed values
    }, []);

    return (
        <>
            {/* Upload Modal */}
            <Modal
                isOpen={showBox}
                onRequestClose={handleClose}
                ariaHideApp={false}
                id="expense-modal"
                className="demo">
                <UploadFileModal
                    path='priceCheck'
                    onClose={handleClose}
                    storeId={storeId}
                    onSuccess={matchItems}
                // setInvoiceItems={setInvoiceItems}
                />
            </Modal>
            <div className="main">
                <div className="actionBar">
                    <h1>Check Invoice Price</h1>
                    <div>
                        <button type="button" className="btnUpl" onClick={toogleBox}>
                            Upload Invoice  <Upload className="iconAction" />
                        </button>
                    </div>
                </div>

                {/* <table className="inventory-table">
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
                        {invoiceItems.map((item) => {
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
                </table> */}
            </div>
        </>
    )
}

export default Invoice;