import React, { useState, useEffect } from "react";
import { handleError, handleSuccess, baseUrl } from "../../Common/utils";

const AddExpenseModal = ({ onClose, onSuccess, storeId, token, cost }) => {
    const [loading, setLoading] = useState(false);
    const [staffOptions, setStaffOptions] = useState([]);
    const [selectedStaffId, setSelectedStaffId] = useState("");
    const isEditing = !!cost;
    const [form, setForm] = useState({
        category: '',
        date: '',
        note: '',
        description: '',
        // paymentMethod: '',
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
        // console.log(cost);
        if (isEditing && cost) {
            setForm({
                category: cost.category || '',
                date: cost.date.split('T')[0] || '',
                note: cost.note || '',
                description: cost.description || '',
                totalAmount: cost.amount || '',
            });
            setSelectedStaffId(cost.staffId != null ? cost.staffId._id : '');
        } else if (!cost) {
            setForm({
                category: '',
                date: '',
                note: '',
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
        setLoading(true);
        e.preventDefault();
        console.log("StoreId: ", storeId);
        try {
            //Change url before hosting
            const url = `${baseUrl}/operatingCost/add/${storeId}`;

            const response = await fetch(url, {
                method: "POST",
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify({
                    date: form.date,
                    category: form.category,
                    notes: form.note,
                    amount: form.totalAmount,
                    description: form.description,
                    staffId: selectedStaffId === "" ? null : selectedStaffId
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
                                <option key={staff._id} value={staff._id}>
                                    {staff.name} — {staff.role}
                                </option>
                            ))}
                        </select>
                    </div> : null}
                    {form.category === "Utility" || form.category === "Payroll" ? <div className="modalField">
                        <label>description: </label>
                        <input
                            type="text"
                            placeholder="Description"
                            name="description"
                            value={form.description}
                            onChange={handleChange}
                        />
                    </div> : null}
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
                            type="text"
                            placeholder="Total Invoice Amount"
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
                        "Add"
                    )}
                </button>
                <button type="button" onClick={onClose} >cancel</button>
            </form>
        </div>
    )
}

export default AddExpenseModal;