import React, { useEffect, useState, useCallback } from "react";
import { handleError, baseUrl } from "../Common/utils";

function UserProfile() {
    const [form, setForm] = useState({
        email: '',
        fullName: '',
        contactNumber: '',
        availability: '',
        newPassword: '',
        confirmPassword: ''
    });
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
            const { success, data, error } = result;
            if (success) {
                setForm({
                    email: data.email || '',
                    fullName: data.name || '',
                    contactNumber: data.phone || '',
                });
                console.log(form.email);
            } else {
                handleError(error);
            }
        } catch (err) {
            handleError(err)
        } finally {
            setLoading(false);
        }
    }, [token]);
    useEffect(() => {
        if (userId) {
            fetchUserDetails(userId);
        }
    }, [userId, fetchUserDetails]);
    return (
        <div className="main">
            <h1>User's Profile</h1>
            <form>
                <div className="input-div">
                    <label>Email</label>
                    <input className="inputFieldProfile"
                        placeholder="Enter Email"
                        name="email"
                        value={form.email}
                        onChange={handleChange} />
                </div>
                <hr />
                <div className="input-div">
                    <label>Full Name</label>
                    <input className="inputFieldProfile"
                        placeholder="Enter Full Name"
                        name="fullName"
                        value={form.fullName}
                        onChange={handleChange} />
                </div>
                <hr />
                <div className="input-div">
                    <label>Contact Number</label>
                    <input className="inputFieldProfile"
                        placeholder="Contact Number"
                        name="contactNumber"
                        value={form.contactNumber}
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
                    <label>New Password</label>
                    <input className="inputFieldProfile"
                        placeholder="Enter New Password"
                        name="newPassword"
                        value={form.newPassword}
                        onChange={handleChange} />
                </div>
                <hr />
                <div className="input-div">
                    <label>Confirm Password</label>
                    <input className="inputFieldProfile"
                        placeholder="Confirm Password"
                        name="confirmPassword"
                        value={form.confirmPassword}
                        onChange={handleChange} />
                </div>
                <div className="button-container">
                    <button type="submit" className="submitButtonProfile" >Update</button>
                </div>
            </form>
        </div>
    )
}

export default UserProfile;