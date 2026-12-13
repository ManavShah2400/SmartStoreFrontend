import React, { useState, useEffect } from "react";
import Modal from "react-modal";
import { handleError, handleSuccess, baseUrl } from "../Common/utils";

function EditStaffModal({ show, onClose, onSuccess, item, token }) {

    const [loading, setLoading] = useState(false);
    const [form, setForm] = useState({
        name: "",
        role: "",
        email: "",
        phone: "",
    });

    const handleChange = e => setForm({ ...form, [e.target.name]: e.target.value });

    useEffect(() => {
        if (item) {
            setForm({
                name: item.name || item.staffFullName || "",
                role: item.role || "",
                email: item.email || item.staffEmail || "",
                phone: item.phone || item.staffNumber || "",
            });
        }
    }, [item]);
    if (!show) {
        return null;
    }
    const handleSubmit = async e => {
        e.preventDefault();
        setLoading(true);
        // if (!selectedStaffId || !form.date || !form.startTime || !form.endTime) {
        //   return handleError("All fields are required")
        // }
        try {
            const url = `${baseUrl}/staff/staffId/${item._id}`;

            const response = await fetch(url, {
                method: "PUT",
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify({
                    name: form.name,
                    role: form.role,
                    email: form.email,
                    phone: form.phone
                })
            });
            const result = await response.json();
            const { message, success } = result;
            if (success) {
                handleSuccess(message);
                if (onSuccess) await onSuccess();
                setForm('');
                onClose();
            } else {
                handleError(message);
            }
        } catch (err) {
            handleError(err);
            console.error(err);
        } finally {
            setLoading(false);
        }
        // onClose();
    };

    return (
        <Modal isOpen={true} onRequestClose={onClose} ariaHideApp={false} className='demo'>
            <h3 >Edit Staff Details</h3>
            <form onSubmit={handleSubmit}>
                <input name="name" value={form.name} type="text" placeholder="Full Name" onChange={handleChange} required />
                <select value={form.role} onChange={handleChange}>
                    <option value="">Select Role</option>
                    <option value="Manager">Manager</option>
                    <option value="Employee">Employee</option>
                </select>
                <input name="email" value={form.email} type="text" placeholder="Email" onChange={handleChange} required />
                <input name="phone" value={form.phone} type="text" placeholder="Phone Number" onChange={handleChange} />
                <button type="submit">Edit</button>
                <button onClick={onClose} type="button">Cancel</button>
            </form>
        </Modal>
    );
}

export default EditStaffModal;
