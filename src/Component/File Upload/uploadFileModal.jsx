import React, { useState, useEffect } from "react";
import { handleError, handleSuccess, baseUrl } from "../Common/utils";
import { useNavigate } from "react-router-dom";
const UploadFileModal = ({ onClose, onSuccess, storeId, setInvoiceItems, expense, path }) => {
    const [selectedFile, setSelectedFile] = useState(null);
    const [loading, setLoading] = useState(false);
    const [isUploaded, setIsUploaded] = useState(false);
    const [invoiceItems, setExpenseInvoiceItems] = useState([]);
    const [token, setToken] = useState('');
    const navigate = useNavigate();
    const [form, setForm] = useState({
        invoiceNumber: '',
        category: '',
        invoiceDate: '',
        companyName: '',
        note: '',
        paymentMethod: '',
        status: '',
        // paymentDate: '',
        totalAmount: ''
    });
    const excludingField = ['_id', 'Quantity', 'Markup'];
    const isEditing = !!expense;
    const handleChange = e => setForm({ ...form, [e.target.name]: e.target.value });
    const handleFileChange = (event) => {
        setSelectedFile(event.target.files[0]);
    };
    const handleInvoiceDetail = () => {
        const invoice = {
            storeId: storeId,
            token: token,
            invoiceDetails: form,
            invoiceItems: invoiceItems,
        }
        navigate('/invoiceChecker', { state: { invoice: invoice } })
    }
    useEffect(() => {
        setToken(localStorage.getItem('token'));
        setIsUploaded(false);
        if (isEditing && expense) {
            setForm({
                invoiceNumber: expense.invoice_number || '',
                category: expense.category || '',
                invoiceDate: expense.invoice_date.split('T')[0] || '',
                companyName: expense.company_name || '',
                note: expense.note || '',
                paymentMethod: expense.payment_method || '',
                status: expense.status || '',
                totalAmount: expense.total_amount || ''
            });
        } else if (!expense) {
            setForm({
                invoiceNumber: '',
                category: '',
                invoiceDate: '',
                companyName: '',
                note: '',
                paymentMethod: '',
                status: '',
                totalAmount: ''
            });
        }
    }, [expense, isEditing]);

    // const columns = Object.keys(items[0] || {}).filter(
    //     (key) => !excludingField.includes(key)
    //   );

    const handleUpload = async (e) => {
        e.preventDefault();
        setLoading(true);
        console.log('just uploading invoice');
        if (isEditing) {
            return;
        }
        if (!selectedFile) {
            handleError("Please select a file first!");
            setLoading(false);
            setIsUploaded(false);
            return;
        }
        const formData = new FormData();
        formData.append("file", selectedFile);
        try {
            const response = await fetch("${baseUrl}/invoice/upload", {
                method: "POST",
                body: formData,
            });
            const result = await response.json();
            console.log(result);
            if (path === 'priceCheck') {
                if (result && result.invoice && Array.isArray(result.invoice.invoice_items)) {
                    if (onSuccess) await onSuccess(result.invoice.invoice_items);
                    // setInvoiceItems(result.invoice.invoice_items);
                } else {
                    setInvoiceItems([]);
                    handleError("Invalid data received from server.");
                }
            } else {
                // For from expense
                if (result && result.invoice && Array.isArray(result.invoice.invoice_items)) {
                    setIsUploaded(true);
                    setExpenseInvoiceItems(result.invoice.invoice_items);
                } else {
                    // setInvoiceItems([]);
                    setExpenseInvoiceItems([]);
                    handleError("Invalid data received from server.");
                }
            }
            // onClose(); // close modal after upload
            setSelectedFile(null); // reset file input
        } catch (error) {
            handleError("Failed to upload invoice.");
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    const handleSubmit = async (e) => {
        setLoading(true);
        e.preventDefault();
        console.log('Tried to add an invoice.')
        if (!form) {
            return handleError("All fields are required")
        } try {
            //Change url before hosting
            console.log("date", form.invoiceDate);
            const url = isEditing ? `${baseUrl}/invoice/edit/${expense._id}`
                : `${baseUrl}/invoice/save/${storeId}`;

            const response = await fetch(url, {
                method: isEditing ? "PUT" : "POST",
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify({
                    invoice_number: form.invoiceNumber,
                    category: form.category,
                    invoice_date: form.invoiceDate,
                    company_name: form.companyName,
                    note: form.note,
                    payment_method: form.paymentMethod,
                    status: isEditing ? form.status : form.paymentMethod === 'Cash' ? 'Paid' : "Pending",
                    total_amount: form.totalAmount
                })
            });
            const result = await response.json();
            const { message, success } = result;
            if (success) {
                if (selectedFile) await handleUpload(e);
                else {
                    handleSuccess(message);
                    if (onSuccess) await onSuccess();
                    if (!selectedFile) onClose();
                }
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

    return (
        <div>
            <h2>Upload New Invoice</h2>
            {(path === 'Expense' ?
                <form onSubmit={selectedFile ? handleUpload : handleSubmit}>
                    {(isUploaded === false ? <div className="invoice-modal">
                        {!isEditing ? <div className="form-group">
                            <input type="file" onChange={handleFileChange} className="mb-4" />
                            {selectedFile && (
                                <div className="mb-2">
                                    <p><strong>Selected File:</strong> {selectedFile.name}</p>
                                    <p><strong>Size:</strong> {(selectedFile.size / 1024).toFixed(2)} KB</p>
                                </div>
                            )}
                        </div> : null}
                        <div className="modalField">
                            <label>Invoice Number: </label>
                            <input
                                type="text"
                                placeholder="Invoice Number"
                                name="invoiceNumber"
                                value={form.invoiceNumber}
                                onChange={handleChange}
                            />
                        </div>
                        <div className="modalField">
                            <label>Invoice Category</label>
                            <input
                                type="text"
                                placeholder="Invoice Category"
                                name="category"
                                value={form.category}
                                onChange={handleChange}
                            />
                        </div>
                        <div className="modalField">
                            <label>Invoice Date: </label>
                            <input
                                type="date"
                                placeholder="Invoice Date"
                                name="invoiceDate"
                                value={form.invoiceDate}
                                onChange={handleChange}
                            />
                        </div>
                        <div className="modalField">
                            <label>Company Name: </label>
                            <input
                                type="text"
                                placeholder="Company's Name"
                                name="companyName"
                                value={form.companyName}
                                onChange={handleChange}
                            />
                        </div>
                        <div className="modalField">
                            <label>Note: </label>
                            <input
                                type="text"
                                placeholder="Notes (Optional)"
                                name="note"
                                value={form.note}
                                onChange={handleChange}
                            />
                        </div>
                        <div className="modalField">
                            <label>Payment Method: </label>
                            <select
                                className="paymentMethod"
                                name="paymentMethod"
                                value={form.paymentMethod}
                                onChange={handleChange}>
                                <option value="">Select Payment Method</option>
                                <option value="Cash">Cash</option>
                                <option value="EFT">EFT</option>
                                <option value="Cheque">Cheque</option>
                            </select>
                        </div>
                        {isEditing ? <div className="modalField">
                            <label>Status: </label>
                            <select
                                // className="paymentMethod"
                                name="status"
                                value={form.status}
                                onChange={handleChange}>
                                <option value="Pending">Pending</option>
                                <option value="Paid">Paid</option>
                            </select>
                        </div> : null}
                        <div className="modalField">
                            <label>Total Amount: </label>
                            <input
                                type="text"
                                placeholder="Total Invoice Amount"
                                name="totalAmount"
                                value={form.totalAmount}
                                onChange={handleChange}
                            />
                        </div>
                    </div> : <div>
                        <table className="inventory-table">
                            <thead>
                                <tr>
                                    {/* {invoiceItems.length > 0 &&
                                    Object.keys(invoiceItems[0]).map((key, index) => (
                                        <th key={index}>{key}</th>
                                    ))} */}
                                    <th>Item Name</th>
                                    <th>Unit Price</th>
                                    {/* <th>Quantity</th> */}
                                    {/* <th>Suggested Price (+{markup}%)</th> */}
                                </tr>
                            </thead>
                            <tbody>
                                {invoiceItems.slice(0, 4).map((item) => {
                                    const unitPrice = parseFloat(item["Unit Price"].replace('$', ''));
                                    // const suggestedPrice = (unitPrice * (1 + markup / 100)).toFixed(2);
                                    return (
                                        <tr key={item._id}>
                                            {/* {Object.values(item).map((value, colIdx) => (
                                            <td key={colIdx}>{value}</td>
                                        ))} */}
                                            {/* Add other fields too */}
                                            <td>{item['Item Name']}</td>
                                            <td>{item['Unit Price']}</td>
                                            {/* <td>${suggestedPrice}</td> */}
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    </div>)}
                    {(invoiceItems.length > 0 ? <div>
                        <button type="button"
                            onClick={handleInvoiceDetail} style={{ margin: '1rem 0' }}>Check All</button>
                        <button type="submit" onClick={handleSubmit}>
                            Upload Without Checking
                        </button>
                    </div>
                        : <div>
                            <button type="Submit" style={{ margin: '1rem 0' }}>
                                {loading ? (
                                    <span>
                                        <span className="loader mr-2 inline-block"></span> Loading...
                                    </span>
                                ) : (
                                    isEditing ? "Edit" : "Upload"
                                )}
                            </button>
                            <button type="button" onClick={onClose} >cancel</button>
                        </div>)}
                </form>
                : path === 'priceCheck' ?
                    <form onSubmit={handleUpload}>
                        <div className="form-group">
                            <input type="file" onChange={handleFileChange} className="mb-4" />
                            {selectedFile && (
                                <div className="mb-2">
                                    <p><strong>Selected File:</strong> {selectedFile.name}</p>
                                    <p><strong>Size:</strong> {(selectedFile.size / 1024).toFixed(2)} KB</p>
                                </div>
                            )}
                        </div>
                        <button type="Submit">
                            {loading ? (
                                <span>
                                    <span className="loader mr-2 inline-block"></span> Loading...
                                </span>
                            ) : (
                                isEditing ? "Edit" : "Check Price"
                            )}
                        </button>
                        <button type="button" onClick={onClose} >cancel</button>
                    </form> : null)}
        </div>
    );
}

export default UploadFileModal;