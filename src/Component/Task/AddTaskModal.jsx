import React, { useState, useEffect } from "react";
import { handleError, handleSuccess, baseUrl, toDateInput, apiError } from "../Common/utils";

function AddTaskModal({ onClose, storeId, onSuccess, item }) {
    const [loading, setLoading] = useState(false);
    const [staffOptions, setStaffOptions] = useState([]);
    const [selectedStaffId, setSelectedStaffId] = useState('');
    const userId = localStorage.getItem('UserId');
    const [form, setForm] = useState({
        title: "",
        description: "",
        status: "",
        notes: "",
        dueDate: ""
    });

    const isEdit = !!item;
    useEffect(() => {
        if (item) {
            setForm({
                title: item.title || '',
                description: item.description || '',
                status: item.status || '',
                notes: item.note || '',
                dueDate: toDateInput(item.dueDate)
            });
            setSelectedStaffId(item.assignedTo ? String(item.assignedTo) : '');
        } else {
            setForm({
                title: "",
                description: "",
                status: "",
                notes: "",
                dueDate: ""
            });
            setSelectedStaffId('');
        }
    }, [item]);
    const handleChange = (e) => {
        const { name, value } = e.target;
        setForm({ ...form, [name]: value });
    };

    const fetchStaffForStore = async (storeId) => {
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
    };

    useEffect(() => {
        if (storeId) {
            fetchStaffForStore(storeId);
        }
    }, [storeId]);

    const handleSubmit = async e => {
        e.preventDefault();
        if (!form.title || !selectedStaffId || !form.dueDate) {
            return handleError("All fields are required")
        }
        setLoading(true);
        try {
            const token = localStorage.getItem('token');
            const url = isEdit ? `${baseUrl}/task/${storeId}/taskId/${item.id}`
                : `${baseUrl}/task/create-task/${storeId}`;
            const response = await fetch(url, {
                method: isEdit ? "PUT" : "POST",
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify({
                    title: form.title,
                    description: form.description,
                    assignedTo: Number(selectedStaffId === "Me" ? userId : selectedStaffId),
                    dueDate: form.dueDate,
                    note: form.notes,
                    // The API starts new tasks as Pending
                    ...(isEdit ? { status: form.status } : { assignedBy: Number(userId) })
                })
            });
            const result = await response.json();
            const { message, success } = result;
            if (success) {
                handleSuccess(message);
                if (onSuccess) await onSuccess();
                setSelectedStaffId('');
                setForm({
                    title: "",
                    description: "",
                    status: "",
                    notes: "",
                    dueDate: ""
                });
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
        // onClose();
    };

    return (
        <div>
            <h3>{isEdit ? 'Edit Task' : 'Add New Task'}</h3>
            <form onSubmit={handleSubmit}>
                <div className="invoice-modal">
                    <div className="modalField">
                        <label>Title</label>
                        <input name="title" placeholder="Title" value={form.title} onChange={handleChange} required />
                    </div>
                    <div className="modalField">
                        <label>Description</label>
                        <input name="description"
                            placeholder="Description"
                            value={form.description}
                            onChange={handleChange} required />
                    </div>
                    <div className="modalField">
                        <label>Assigned To</label>
                        <select
                            placeholder="Assigned To"
                            className="inputFieldProfile"
                            value={selectedStaffId === userId ? "Me" : selectedStaffId}
                            onChange={(e) => setSelectedStaffId(e.target.value)}
                        >
                            <option value="">Select Staff</option>
                            <option value="Me">Personal</option>
                            {staffOptions.filter((staff) => String(staff.id) !== userId).map((staff) => (
                                <option key={staff.id} value={staff.id}>
                                    {staff.name} — {staff.role_in_store || staff.role}
                                </option>
                            ))}
                            {/* Employees cannot load the staff list, so keep the current person selectable */}
                            {item && String(item.assignedTo) !== userId
                                && !staffOptions.some((staff) => staff.id === item.assignedTo) ?
                                <option value={item.assignedTo}>{item.assigned_to_name || 'Former staff'}</option> : null}
                        </select>
                    </div>
                    <div className="modalField">
                        <label>Note</label>
                        <input name="notes" placeholder="Notes" value={form.notes} onChange={handleChange} />
                    </div>
                    <div className="modalField">
                        <label>Due Date</label>
                        <input name="dueDate"
                            placeholder="Due Date"
                            type="date"
                            value={form.dueDate}
                            onChange={handleChange} required />
                    </div>
                    {isEdit ? <div className="modalField">
                        <label>Status</label>
                        <select name="status" value={form.status} onChange={handleChange}>
                            <option value="Pending">Pending</option>
                            <option value="In Progress">In Progress</option>
                            <option value="Completed">Completed</option>
                        </select>
                    </div> : null}
                </div>
                <button type="submit" disabled={loading}>{isEdit ? 'Update Task' : 'Add Task'}</button>
                <button onClick={onClose} type="button" className="btn-secondary">Cancel</button>
            </form>
        </div>
    );
}

export default AddTaskModal;