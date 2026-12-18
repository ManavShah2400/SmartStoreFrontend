import React, { useState } from "react";
import AuthLayout from "../Common/AuthLayout";
import { handleError, handleSuccess, baseUrl, apiError } from "../Common/utils";
import { useNavigate } from "react-router-dom";

function Reset() {
    const urlParams = new URLSearchParams(window.location.search);
    const token = urlParams.get('token');
    const navigate = useNavigate();
    const [loading, setLoading] = useState(false);
    const [form, setForm] = useState({
        newPassword: "",
        confirmPassword: "",
    });
    const handleChange = e => setForm({ ...form, [e.target.name]: e.target.value });
    const handleSubmit = async (event) => {
        event.preventDefault();
        if (!form.newPassword || !form.confirmPassword) {
            return handleError("Password is required");
        }
        if (form.newPassword !== form.confirmPassword) {
            return handleError("Passwords do not match");
        }
        if (form.newPassword.length < 8) {
            return handleError("Password must be at least 8 characters");
        }
        if (!token) {
            return handleError("This reset link is not valid. Please request a new one.");
        }
        setLoading(true);
        try {
            const url = `${baseUrl}/auth/reset-password`;
            const response = await fetch(url, {
                method: "POST",
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ token: token, newPassword: form.newPassword })
            })
            const result = await response.json();
            if (result.success) {
                handleSuccess(result.message);
                navigate('/login');
            } else {
                handleError(apiError(result));
            }
        } catch (err) {
            console.log("err: ", err);
            handleError(err);
        } finally {
            setLoading(false);
        }
    }
    return (
        <AuthLayout title="Set a new password" subtitle="Choose a strong password you haven't used before.">
            <form onSubmit={handleSubmit} className="auth-form">
                <label className="auth-field">
                    <span>New password</span>
                    <input name="newPassword" className="inputField" type="password" placeholder="New password"
                        onChange={handleChange} required />
                </label>
                <label className="auth-field">
                    <span>Confirm password</span>
                    <input name="confirmPassword" className="inputField" type="password" placeholder="Repeat the password"
                        onChange={handleChange} required />
                </label>
                <button type="submit" disabled={loading} className="submitButton auth-submit">
                    {loading ? (
                        <span>
                            <span className="loader mr-2 inline-block"></span> Loading...
                        </span>
                    ) : (
                        "Update password"
                    )}
                </button>
            </form>
        </AuthLayout>
    )
}

export default Reset;