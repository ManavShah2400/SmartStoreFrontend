import React, { useState } from "react";
import { handleError, handleSuccess, baseUrl, apiError } from "../Common/utils";

const UploadSales = ({ onClose, storeId, onSuccess, token }) => {
    const [loading, setLoading] = useState(false);
    const [form, setForm] = useState({
        from: '',
        to: '',
        note: '',
        totalAmount: ''
    });
    const handleChange = e => setForm({ ...form, [e.target.name]: e.target.value });

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!form.from || !form.to || !(Number(form.totalAmount) > 0)) {
            return handleError('Both dates and a sales amount above 0 are required');
        }
        if (form.to < form.from) {
            return handleError('The end date cannot be before the start date');
        }
        setLoading(true);
        try {
            const url = `${baseUrl}/salesAndProfile/upload/${storeId}`;
            const response = await fetch(url, {
                method: "POST",
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify({
                    from: form.from,
                    to: form.to,
                    note: form.note,
                    sale_amount: Number(form.totalAmount)
                })
            });
            const result = await response.json();
            const { message, success } = result;
            if (success) {
                handleSuccess(message);
                if (onSuccess) onSuccess();
                setForm({
                    from: '',
                    to: '',
                    note: '',
                    totalAmount: ''
                  });
                  
                onClose();
            } else {
                handleError(apiError(result));
            }
        } catch (err) {
            console.log(err);
            handleError(err);
        } finally {
            setLoading(false);
        }
    }
    return (
        <div>
            <h2>Upload Sales Report</h2>
            <form onSubmit={handleSubmit}>
                <div className="invoice-modal">
                    <div className="modalField">
                        <label>Sale From: </label>
                        <input
                            type="date"
                            placeholder="From"
                            name="from"
                            value={form.from}
                            onChange={handleChange}
                        />
                    </div>
                    <div className="modalField">
                        <label>Sale To: </label>
                        <input
                            type="date"
                            placeholder="To"
                            name="to"
                            value={form.to}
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
                        <label>Sale's Amount: </label>
                        <input
                            type="number" min="0" step="0.01"
                            placeholder="Total Sales"
                            name="totalAmount"
                            value={form.totalAmount}
                            onChange={handleChange}
                        />
                    </div>
                </div>
                <button type="submit" disabled={loading}>
                    {loading ? (
                        <span>
                            <span className="loader mr-2 inline-block"></span> Loading...
                        </span>
                    ) : (
                        "Upload"
                    )}
                </button>
                <button type="button" className="btn-secondary" onClick={onClose}>Cancel</button>
            </form>
        </div>
    );
}

export default UploadSales;