import React, { useState, useEffect } from "react";
import Modal from "react-modal";
import { handleError, handleSuccess } from "../Common/utils";

function AddTaskModal({ onClose, storeId, onSuccess }) {
    const [loading, setLoading] = useState(false);
    const [staffOptions, setStaffOptions] = useState([]);
    const [selectedStaffId, setSelectedStaffId] = useState('');
    const userId = localStorage.getItem('UserId');
    const [form, setForm] = useState({
        title: "",
        description: "",
        assignedTo: "",
        status: "",
        notes: "",
    });
    const handleChange = e => setForm({ ...form, [e.target.name]: e.target.value });

    const fetchStaffForStore = async (storeId) => {
        console.log(userId);
        try {
            const token = localStorage.getItem('token');
            const response = await fetch(`http://localhost:8080/staff/${storeId}`, {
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
        setLoading(true);
        console.log(form.title);
        console.log(selectedStaffId);
        if (!form.title || !selectedStaffId) {
            return handleError("All fields are required")
        } try {
            console.log(userId);
            const token = localStorage.getItem('token');
            const url = `http://localhost:8080/task/create-task`;

            const response = await fetch(url, {
                method: "POST",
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
                setForm('');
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
        <Modal isOpen={true} onRequestClose={onClose} ariaHideApp={false} className='demo'>
            <h3 >Add New Task</h3>
            <form onSubmit={handleSubmit}>
                <input name="title" placeholder="Title" onChange={handleChange} required />
                <input name="description" placeholder="Description" onChange={handleChange} required />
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
                <input name="notes" placeholder="Notes" onChange={handleChange} />
                <button type="submit">Add Task</button>
                <button onClick={onClose} type="button">Cancel</button>
            </form>
        </Modal>
    );
}

export default AddTaskModal;