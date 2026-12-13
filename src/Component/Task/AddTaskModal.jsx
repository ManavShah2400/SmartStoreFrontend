import React, { useState, useEffect } from "react";
import { handleError, handleSuccess, baseUrl } from "../Common/utils";

function AddTaskModal({ onClose, storeId, onSuccess, item }) {
    const [, setLoading] = useState(false);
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
                // assignedTo: item.assignedTo._id || '',
                status: item.status || '',
                notes: item.note || '',
                dueDate: item.dueDate || ''
            });
            setSelectedStaffId(item.assignedTo._id || '');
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
    };

    useEffect(() => {
        if (storeId) {
            fetchStaffForStore(storeId);
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps -- intentionally runs only on the listed values
    }, [storeId]);

    const handleSubmit = async e => {
        e.preventDefault();
        setLoading(true);
        console.log(form.title);
        console.log(selectedStaffId);
        if (!form.title || !selectedStaffId) {
            return handleError("All fields are required")
        } try {
            console.log(userId);
            const token = localStorage.getItem('token');
            const url = isEdit ? `${baseUrl}/task/taskId/${item._id}`
                : `${baseUrl}/task/create-task`;
            console.log("DueDate", form.dueDate)
            const response = await fetch(url, {
                method: isEdit ? "PUT" : "POST",
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify({
                    storeId: storeId,
                    title: form.title,
                    description: form.description,
                    assignedTo: selectedStaffId === "Me" ? userId : selectedStaffId,
                    assignedBy: userId,
                    dueDate: form.dueDate,
                    status: 'Pending',
                    note: form.notes,
                    isPersonal: selectedStaffId === "Me" ? true : false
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
                handleError(message);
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
                            {(staffOptions || []).map((staff) => (
                                <option key={staff._id} value={staff._id}>
                                    {staff.name} — {staff.role}
                                </option>
                            ))}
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
                            onChange={handleChange} />
                    </div>
                </div>
                <button type="submit">{isEdit ? 'Update Task' : 'Add Task'}</button>
                <button onClick={onClose} type="button">Cancel</button>
            </form>
        </div>
    );
}

export default AddTaskModal;