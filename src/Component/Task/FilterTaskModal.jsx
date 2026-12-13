import React, { useState, useCallback, useEffect } from "react";
import { baseUrl } from "../Common/utils";

function FilterTaskModal({ show, onClose, onSuccess, storeId }) {
    // eslint-disable-next-line no-unused-vars -- used by an unfinished feature
    const [staffOptions, setStaffOptions] = useState([]);
    // eslint-disable-next-line no-unused-vars -- used by an unfinished feature
    const [selectedStaffId, setSelectedStaffId] = useState('');
    const userId = localStorage.getItem('UserId');
    const [form, setForm] = useState({
        title: "",
        description: "",
        assignedTo: "",
        status: "",
    });
    const handleChange = e => setForm({ ...form, [e.target.name]: e.target.value });

    const fetchStaffForStore = useCallback(async (storeId) => {
        console.log(userId);
        try {
            const token = localStorage.getItem('token');
            const response = await fetch(`${baseUrl}/staff/${storeId}`, {
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            });
            const result = await response.json();
            if (result.success) {
                setStaffOptions(result.data);
            } else {
                setStaffOptions([]); // ← important fallback
            }
        } catch (error) {
            console.error('Error fetching staff:', error);
            setStaffOptions([]); // ← important fallback on network failure too
        }
    }, [userId]);

    useEffect(() => {
        if (storeId) {
            fetchStaffForStore(storeId);
        }
    }, [storeId, fetchStaffForStore]);

    const handleSubmit = (e) => {
        e.preventDefault();
        const filters = {
            title: form.title,
            description: form.description,
            status: form.status
        }

        onSuccess(filters);
        onClose();
    }

    if (!show) return null;
    return (
        <div>
            <h3 >Filter Task</h3>
            <form onSubmit={handleSubmit}>
                <div className="invoice-modal">
                    <div className="modalField">
                        <label>Title</label>
                        <input name="title" placeholder="Title" onChange={handleChange} />
                    </div>
                    <div className="modalField">
                        <label>Description</label>
                        <input name="description" placeholder="Description" onChange={handleChange} />
                    </div>
                    {/* <div className="modalField">
                        <label>Assigned To</label>
                        <select
                            placeholder="Assigned To"
                            className="inputFieldProfile"
                            value={selectedStaffId}
                            onChange={(e) => setSelectedStaffId(e.target.value)}
                        >
                            <option value="">Select Staff</option>
                            <option value="Me">Personal</option>
                            {(staffOptions || []).map((staff) => (
                                <option key={staff._id} value={staff._id}>
                                    {staff.name} — {staff.role}
                                </option>
                            ))}
                        </select>
                    </div> */}
                    <div className="modalField">
                        <label>Status</label>
                        <select
                            placeholder="Status"
                            className="inputFieldProfile"
                            name="status"
                            onChange={handleChange}>
                            <option value="">Select Status</option>
                            <option value="pending">Pending</option>
                            <option value="In Progress">In Progress</option>
                            <option value="Completed">Completed</option>
                        </select>
                    </div>
                </div>
                <button type="submit">Apply</button>
                <button onClick={onClose} type="button">Cancel</button>
            </form>
        </div>
    )
}

export default FilterTaskModal;