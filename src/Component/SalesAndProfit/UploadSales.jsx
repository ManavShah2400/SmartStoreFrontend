import React, { useState } from "react";
import { handleError, handleSuccess, baseUrl } from "../Common/utils";

const UploadSales = ({ onClose, storeId, onSuccess, token }) => {
    const [loading, setLoading] = useState(false);
    // eslint-disable-next-line no-unused-vars -- used by an unfinished feature
    const [selectedFile, setSelectedFile] = useState(null);
    const [form, setForm] = useState({
        from: '',
        to: '',
        note: '',
        totalAmount: 0
    });
    const handleChange = e => setForm({ ...form, [e.target.name]: e.target.value });
    // eslint-disable-next-line no-unused-vars -- used by an unfinished feature
    const handleFileChange = (event) => {
        setSelectedFile(event.target.files[0]);
    };

    const handleSubmit = async (e) => {
        setLoading(true);
        e.preventDefault();
        try {
            console.log(form.from);
            console.log(form.to);
            console.log(form.note);
            console.log(form.totalAmount);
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
                    sale: form.totalAmount
                })
            });
            const result = await response.json();
            const { message, success, error } = result;
            if (success) {
                handleSuccess(message);
                if (onSuccess) onSuccess();
                setForm({
                    from: '',
                    to: '',
                    note: '',
                    totalAmount: 0
                  });
                  
                onClose();
            } else {
                handleError(error);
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
                    {/* <div className="form-group">
                        <input type="file" onChange={handleFileChange} className="mb-4" />
                        {selectedFile && (
                            <div className="mb-2">
                                <p><strong>Selected File:</strong> {selectedFile.name}</p>
                                <p><strong>Size:</strong> {(selectedFile.size / 1024).toFixed(2)} KB</p>
                            </div>
                        )}
                    </div> */}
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
                            type="text"
                            placeholder="Total Sales"
                            name="totalAmount"
                            value={form.totalAmount}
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
        </div>
    );
}

export default UploadSales;