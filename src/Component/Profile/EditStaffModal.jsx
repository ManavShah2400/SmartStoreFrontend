import React, { useState, useEffect } from "react";
import Modal from "react-modal";
import { handleError, handleSuccess, baseUrl, apiError } from "../Common/utils";

function EditStaffModal({ show, onClose, onSuccess, item, token, storeId }) {

    const [loading, setLoading] = useState(false);
    // The email is the person's login, so only they may change it
    const isSelf = String(item?.id) === localStorage.getItem('UserId');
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
        try {
            const url = `${baseUrl}/staff/${storeId}/staffId/${item.id}`;

            const response = await fetch(url, {
                method: "PUT",
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify({
                    name: form.name,
                    role: form.role,
                    role_in_store: form.role,
                    email: form.email,
                    phone: form.phone
                })
            });
            const result = await response.json();
            const { message, success } = result;
            if (success) {
                handleSuccess(message);
                if (onSuccess) await onSuccess();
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
        <Modal isOpen={true} onRequestClose={onClose} ariaHideApp={false} className='demo'>
            <h3 >Edit Staff Details</h3>
            <form onSubmit={handleSubmit}>
                <input name="name" value={form.name} type="text" placeholder="Full Name" onChange={handleChange} required />
                <select name="role" value={form.role} onChange={handleChange} required disabled={form.role === 'Owner'}>
                    <option value="">Select Role</option>
                    {form.role === 'Owner' ? <option value="Owner">Owner</option> : null}
                    <option value="Manager">Manager</option>
                    <option value="Employee">Employee</option>
                </select>
                <input name="email" value={form.email} type="text" placeholder="Email" onChange={handleChange} required
                    readOnly={!isSelf} title={isSelf ? undefined : 'Only the staff member can change their own email'} />
                <input name="phone" value={form.phone} type="text" placeholder="Phone Number" onChange={handleChange} />
                <button type="submit" disabled={loading}>Edit</button>
                <button onClick={onClose} type="button" className="btn-secondary">Cancel</button>
            </form>
        </Modal>
    );
}

export default EditStaffModal;
