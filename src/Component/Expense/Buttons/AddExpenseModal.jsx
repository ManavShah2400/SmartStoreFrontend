import React, { useState, useEffect } from "react";
import { handleError, handleSuccess, baseUrl, toDateInput, apiError } from "../../Common/utils";

const AddExpenseModal = ({ onClose, onSuccess, storeId, token, cost }) => {
    const [loading, setLoading] = useState(false);
    const [staffOptions, setStaffOptions] = useState([]);
    const [selectedStaffId, setSelectedStaffId] = useState("");
    const isEditing = !!cost;
    const [form, setForm] = useState({
        category: '',
        date: '',
        description: '',
        totalAmount: ''
    });
    const handleChange = e => setForm({ ...form, [e.target.name]: e.target.value });

    const fetchStaffForStore = async (storeId) => {
        try {
            const token = localStorage.getItem("token");
            const response = await fetch(`${baseUrl}/staff/${storeId}`, {
                headers: {
                    Authorization: `Bearer ${token}`,
                },
            });
            const result = await response.json();
            if (result.success) {
                setStaffOptions(result.data);
            } else {
                setStaffOptions([]);
            }
        } catch (error) {
            console.error("Error fetching staff:", error);
            setStaffOptions([]);
        }
    };
    useEffect(() => {
        if (isEditing && cost) {
            setForm({
                category: cost.category || '',
                date: toDateInput(cost.date),
                description: cost.description || '',
                totalAmount: cost.amount || '',
            });
            setSelectedStaffId(cost.staff_id != null ? String(cost.staff_id) : '');
        } else if (!cost) {
            setForm({
                category: '',
                date: '',
                description: '',
                totalAmount: '',
            });
            setSelectedStaffId('');
        }
    }, [cost, isEditing]);
    useEffect(() => {
        if (storeId) {
            fetchStaffForStore(storeId);
        }
    }, [storeId]);
    const handleSubmit = async (e) => {
        e.preventDefault();
        const amount = Number(form.totalAmount);
        if (!form.category || !form.date || !(amount > 0)) {
            return handleError('Category, date and an amount above 0 are required');
        }
        setLoading(true);
        try {
            //Change url before hosting
            const url = isEditing ? `${baseUrl}/operatingCost/${storeId}/edit/${cost.id}`
                : `${baseUrl}/operatingCost/add/${storeId}`;

            const response = await fetch(url, {
                method: isEditing ? "PUT" : "POST",
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify({
                    date: form.date,
                    category: form.category,
                    amount,
                    description: form.description,
                    staff_id: form.category === "Payroll" && selectedStaffId ? Number(selectedStaffId) : null
                })
            });
            const result = await response.json();
            const { message, success } = result;
            if (success) {
                handleSuccess(message);
                if (onSuccess) await onSuccess();   // ✅ await here
                // clearFields();
                onClose();
            } else {
                handleError(apiError(result));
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
            <h2>{isEditing ? 'Edit cost' : 'Add Operating Cost'}</h2>
            <form onSubmit={handleSubmit}>
                <div className="invoice-modal">
                    <div className="modalField">
                        <label>Category</label>
                        {/* <input
                            type="text"
                            placeholder="Invoice Category"
                            name="category"
                            onChange={handleChange}
                        /> */}
                        <select name="category" value={form.category} onChange={handleChange}>
                            <option value="">Select Invoice category</option>
                            <option value="Rent">Rent</option>
                            <option value="Utility">Utility</option>
                            <option value="Payroll">Payroll</option>
                            <option value="Other">Other</option>
                        </select>
                    </div>
                    {form.category === "Payroll" ? <div className="modalField">
                        <label>Associate</label>
                        <select
                            className="inputFieldProfile"
                            value={selectedStaffId}
                            onChange={(e) => setSelectedStaffId(e.target.value)}
                        >
                            <option value="">Select Staff</option>
                            {(staffOptions || []).map((staff) => (
                                <option key={staff.id} value={staff.id}>
                                    {staff.name} — {staff.role_in_store || staff.role}
                                </option>
                            ))}
                        </select>
                    </div> : null}
                    <div className="modalField">
                        <label>Description: </label>
                        <input
                            type="text"
                            placeholder="Description (Optional)"
                            name="description"
                            maxLength={100}
                            value={form.description}
                            onChange={handleChange}
                        />
                    </div>
                    <div className="modalField">
                        <label>Date: </label>
                        <input
                            type="date"
                            placeholder="Invoice Date"
                            name="date"
                            value={form.date}
                            onChange={handleChange}
                        />
                    </div>
                    {/* <div className="modalField">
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
                    </div> */}
                    <div className="modalField">
                        <label>Total Amount: </label>
                        <input
                            type="number" min="0" step="0.01"
                            placeholder="Total Amount"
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
                        isEditing ? "Save" : "Add"
                    )}
                </button>
                <button type="button" className="btn-secondary" onClick={onClose}>Cancel</button>
            </form>
        </div>
    )
}

export default AddExpenseModal;