import React, { useState, useEffect, useCallback } from "react";
import { baseUrl } from "../Common/utils";

export const emptyTaskFilters = {
    title: "",
    description: "",
    status: "",
    assignedTo: "",   // staff _id, "Me" for the logged-in user, or ""
    dueFrom: "",
    dueTo: "",
};

export const countActiveTaskFilters = (filters) =>
    Object.values(filters || {}).filter((v) => v !== "" && v !== null && v !== undefined).length;

// Due dates are stored as YYYY-MM-DD (or an ISO string); compare on the date part.
const toDay = (value) => (value ? String(value).split("T")[0] : "");

export const matchesTaskFilters = (task, filters, userId) => {
    if (!filters) return true;
    const { title, description, status, assignedTo, dueFrom, dueTo } = filters;
    const assigneeId = task.assignedTo?._id ?? task.assignedTo;
    const due = toDay(task.dueDate);

    if (title && !(task.title || "").toLowerCase().includes(title.toLowerCase())) return false;
    if (description && !(task.description || "").toLowerCase().includes(description.toLowerCase())) return false;
    if (status && (task.status || "").toLowerCase() !== status.toLowerCase()) return false;
    const isPersonal = task.isPersonal ?? task.is_personal; // Mongo vs PostgreSQL field name
    if (assignedTo === "Me" && !(isPersonal || String(assigneeId) === String(userId))) return false;
    if (assignedTo && assignedTo !== "Me" && String(assigneeId) !== String(assignedTo)) return false;
    if (dueFrom && (!due || due < dueFrom)) return false;
    if (dueTo && (!due || due > dueTo)) return false;
    return true;
};

function FilterTaskModal({ show, onClose, onSuccess, storeId, filters }) {
    const [staffOptions, setStaffOptions] = useState([]);
    const [form, setForm] = useState(emptyTaskFilters);
    const handleChange = e => setForm({ ...form, [e.target.name]: e.target.value });

    const fetchStaffForStore = useCallback(async (storeId) => {
        try {
            const token = localStorage.getItem('token');
            const response = await fetch(`${baseUrl}/staff/${storeId}`, {
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            });
            const result = await response.json();
            setStaffOptions(result.success ? result.data : []);
        } catch (error) {
            console.error('Error fetching staff:', error);
            setStaffOptions([]);
        }
    }, []);

    useEffect(() => {
        if (show && storeId) {
            fetchStaffForStore(storeId);
        }
    }, [show, storeId, fetchStaffForStore]);

    // Re-open the popup with the filters that are currently applied.
    useEffect(() => {
        if (show) setForm({ ...emptyTaskFilters, ...(filters || {}) });
    }, [show, filters]);

    const handleSubmit = (e) => {
        e.preventDefault();
        onSuccess(form);
        onClose();
    }

    const handleClear = () => {
        setForm(emptyTaskFilters);
        onSuccess(emptyTaskFilters);
        onClose();
    }

    if (!show) return null;
    return (
        <div>
            <h3>Filter Task</h3>
            <form onSubmit={handleSubmit}>
                <div className="invoice-modal">
                    <div className="modalField">
                        <label>Title</label>
                        <input name="title" placeholder="Title" value={form.title} onChange={handleChange} />
                    </div>
                    <div className="modalField">
                        <label>Description</label>
                        <input name="description" placeholder="Description" value={form.description} onChange={handleChange} />
                    </div>
                    <div className="modalField">
                        <label>Assigned To</label>
                        <select
                            className="inputFieldProfile"
                            name="assignedTo"
                            value={form.assignedTo}
                            onChange={handleChange}
                        >
                            <option value="">Anyone</option>
                            <option value="Me">Me / Personal</option>
                            {(staffOptions || []).map((staff) => (
                                <option key={staff._id ?? staff.id} value={staff._id ?? staff.id}>
                                    {staff.name} — {staff.role}
                                </option>
                            ))}
                        </select>
                    </div>
                    <div className="modalField">
                        <label>Status</label>
                        <select
                            className="inputFieldProfile"
                            name="status"
                            value={form.status}
                            onChange={handleChange}>
                            <option value="">Any status</option>
                            <option value="Pending">Pending</option>
                            <option value="In Progress">In Progress</option>
                            <option value="Completed">Completed</option>
                        </select>
                    </div>
                    <div className="modalField">
                        <label>Due From</label>
                        <input name="dueFrom" type="date" value={form.dueFrom} onChange={handleChange} />
                    </div>
                    <div className="modalField">
                        <label>Due To</label>
                        <input name="dueTo" type="date" value={form.dueTo} onChange={handleChange} />
                    </div>
                </div>
                <button type="submit">Apply</button>
                <button type="button" onClick={handleClear}>Clear</button>
                <button onClick={onClose} type="button">Cancel</button>
            </form>
        </div>
    )
}

export default FilterTaskModal;
