import React, { useEffect, useState, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { handleError, handleSuccess, baseUrl, apiError } from "../Common/utils";

function UserProfile() {
    const [form, setForm] = useState({
        email: '',
        fullName: '',
        contactNumber: ''
    });
    const navigate = useNavigate();
    const storeId = localStorage.getItem('storeId');
    // Everyone in a store can edit their own name and phone
    const canEdit = !!storeId;
    const [userId, setUserId] = useState('');
    const [token, setToken] = useState('');
    const [loading, setLoading] = useState(false);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setForm({ ...form, [name]: value });
    };

    useEffect(() => {
        setToken(localStorage.getItem('token'));
        setUserId(localStorage.getItem('UserId'));
    }, []);

    const fetchUserDetails = useCallback(async (userId) => {
        if (!userId) return null;
        try {
            setLoading(true);
            const response = await fetch(`${baseUrl}/auth/getUser/${userId}`, {
                method: 'GET',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                }
            });
            const result = await response.json();
            const { success, data } = result;
            if (success) {
                setForm({
                    email: data.email || '',
                    fullName: data.name || '',
                    contactNumber: data.phone || '',
                });
            } else {
                handleError(apiError(result));
            }
        } catch (err) {
            handleError(err)
        } finally {
            setLoading(false);
        }
    }, [token]);
    useEffect(() => {
        if (userId && token) {
            fetchUserDetails(userId);
        }
    }, [userId, token, fetchUserDetails]);

    const handleSubmit = async (e) => {
        // Without this the browser reloads the page and puts the form in the address bar
        e.preventDefault();
        if (!form.fullName) return handleError('Full name is required');
        if (!/^\d{10}$/.test(String(form.contactNumber).trim())) return handleError('Phone number must be exactly 10 digits');
        setLoading(true);
        try {
            const response = await fetch(`${baseUrl}/staff/${storeId}/staffId/${userId}`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify({ name: form.fullName, phone: form.contactNumber })
            });
            const result = await response.json();
            if (result.success) handleSuccess('Profile updated successfully');
            else handleError(apiError(result));
        } catch (err) {
            handleError(err);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="main profile-card">
            <h1>My profile</h1>
            <p className="page-subtitle">Your personal details for this store.</p>
            <form onSubmit={handleSubmit}>
                <div className="input-div">
                    <label>Email</label>
                    <input className="inputFieldProfile"
                        placeholder="Enter Email"
                        name="email"
                        value={form.email}
                        readOnly />
                </div>
                <hr />
                <div className="input-div">
                    <label>Full Name</label>
                    <input className="inputFieldProfile"
                        placeholder="Enter Full Name"
                        name="fullName"
                        value={form.fullName}
                        readOnly={!canEdit}
                        onChange={handleChange} />
                </div>
                <hr />
                <div className="input-div">
                    <label>Contact Number</label>
                    <input className="inputFieldProfile"
                        placeholder="Contact Number"
                        name="contactNumber"
                        value={form.contactNumber}
                        readOnly={!canEdit}
                        onChange={handleChange} />
                </div>
                {/* <hr />
                <div className="input-div">
                    <label>Availability</label>
                    <input className="inputFieldProfile"
                        placeholder="Enter Availability"
                        name="availability"
                        value={form.availability}
                        onChange={handleChange} />
                </div> */}
                <hr />
                <div className="input-div">
                    <label>Password</label>
                    <button type="button" className="btn edit" onClick={() => navigate('/forgot')}>Reset by email</button>
                </div>
                {canEdit ? <div className="button-container">
                    <button type="submit" className="submitButtonProfile" disabled={loading}>Update</button>
                </div> : null}
            </form>
        </div>
    )
}

export default UserProfile;