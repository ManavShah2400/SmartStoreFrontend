import React, { useState, useEffect } from "react";
import { handleError, handleSuccess } from "../Common/utils";
import Modal from "react-modal";

const UploadFileModal = ({ show, onClose, onSuccess, storeId, setInvoiceItems }) => {
    const [selectedFile, setSelectedFile] = useState(null);
    const [loading, setLoading] = useState(false);
    const [form, setForm] = useState({
        invoiceNumber: '',
        category: '',
        invoiceDate: '',
        companyName: '',
        note: '',
        paymentMethod: '',
        // paymentDate: '',
        totalAmount: ''
    });
    const handleChange = e => setForm({ ...form, [e.target.name]: e.target.value });
    if (!show) {
        return null;
    }
    const handleFileChange = (event) => {
        setSelectedFile(event.target.files[0]);
    };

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
            const response = await fetch("http://localhost:8080/invoice/upload", {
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
            onClose(); // close modal after upload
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
            const token = localStorage.getItem('token');
            const url = `http://localhost:8080/invoice/save/${storeId}`;

            const response = await fetch(url, {
                method: "POST",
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
                    status: "Pending",
                    total_amount: form.totalAmount
                })
            });
            const result = await response.json();
            const { message, success } = result;
            if (success) {
                handleUpload();
                handleSuccess(message);
                if (onSuccess) await onSuccess();   // ✅ await here
                onClose();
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
        <Modal isOpen={true} onRequestClose={onClose} ariaHideApp={false} className="demo">
            <h2>Upload New Invoice</h2>
            <form onSubmit={handleSubmit}>
                <div className="invoice-modal">
                    <div className="form-group">
                        <input type="file" onChange={handleFileChange} className="mb-4" />
                        {selectedFile && (
                            <div className="mb-2">
                                <p><strong>Selected File:</strong> {selectedFile.name}</p>
                                <p><strong>Size:</strong> {(selectedFile.size / 1024).toFixed(2)} KB</p>
                            </div>
                        )}
                    </div>
                    <div className="modalField">
                        <label>Invoice Number: </label>
                        <input
                            type="text"
                            placeholder="Invoice Number"
                            name="invoiceNumber"
                            onChange={handleChange}
                        />
                    </div>
                    <div className="modalField">
                        <lable>Invoice Category</lable>
                        <input
                            type="text"
                            placeholder="Invoice Category"
                            name="category"
                            onChange={handleChange}
                        />
                    </div>
                    <div className="modalField">
                        <label>Invoice Date: </label>
                        <input
                            type="date"
                            placeholder="Invoice Date"
                            name="invoiceDate"
                            onChange={handleChange}
                        />
                    </div>
                    <div className="modalField">
                        <label>Company Name: </label>
                        <input
                            type="text"
                            placeholder="Company's Name"
                            name="companyName"
                            onChange={handleChange}
                        />
                    </div>
                    <div className="modalField">
                        <label>Note: </label>
                        <input
                            type="text"
                            placeholder="Notes (Optional)"
                            name="note"
                            onChange={handleChange}
                        />
                    </div>
                    <div className="modalField">
                        <label>Payment Method: </label>
                        <select
                            className="paymentMethod"
                            name="paymentMethod"
                            onChange={handleChange}>
                            <option value="">Select Payment Method</option>
                            <option value="Cash">Cash</option>
                            <option value="EFT">EFT</option>
                            <option value="Cheque">Cheque</option>
                        </select>
                    </div>
                    {/* <div className="modalField">
                        <label>Payment Date: </label>
                        <input
                            type="date"
                            placeholder="Payment Date"
                            name="paymentDate"
                            onChange={handleChange}
                        />
                    </div> */}
                    <div className="modalField">
                        <label>Total Amount: </label>
                        <input
                            type="text"
                            placeholder="Total Invoice Amount"
                            name="totalAmount"
                            onChange={handleChange}
                        />
                    </div>
                </div>
                <button type="Submit">
                    {loading ? (
                        <span>
                            <span className="loader mr-2 inline-block"></span> Loading...
                        </span>
                    ) : (
                        "Upload"
                    )}
                </button>
                <button type="button" onClick={onClose} >cancel</button>
            </form>
        </Modal>
    );
}

export default UploadFileModal;