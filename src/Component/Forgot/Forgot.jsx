import React, { useState } from "react";
import AuthLayout from "../Common/AuthLayout";
import TextButton from "../Common/TextButton";
import { useNavigate } from "react-router-dom";
import { handleError, handleSuccess, baseUrl, apiError } from "../Common/utils";

function Forgot() {
    const [loading, setLoading] = useState(false);
    const navigate = useNavigate();
    const [form, setForm] = useState({
        email: "",
    });
    const handleChange = e => setForm({ ...form, [e.target.name]: e.target.value });
    const handleSubmit = async (event) => {
        event.preventDefault();
        if (!form.email) {
            return handleError("Email is required");
        }
        setLoading(true);
        try {
            const url = `${baseUrl}/auth/forgot`;
            const response = await fetch(url, {
                method: "POST",
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ email: form.email })
            })
            const result = await response.json();
            if (result.success) {
                // The reset page only works from the link in the email
                handleSuccess(`${result.message}. Open the link in it to set a new password.`);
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
        <AuthLayout title="Forgot your password?" subtitle="Enter your email and we'll send you a reset link.">
            <form onSubmit={handleSubmit} className="auth-form">
                <label className="auth-field">
                    <span>Email</span>
                    <input name="email" className="inputField" type="email" placeholder="you@store.com"
                        onChange={handleChange} required />
                </label>
                <button type="submit" disabled={loading} className="submitButton auth-submit">
                    {loading ? (
                        <span>
                            <span className="loader mr-2 inline-block"></span> Loading...
                        </span>
                    ) : (
                        "Send reset link"
                    )}
                </button>
            </form>
            <p className="auth-footer">
                Remembered it?{' '}
                <TextButton className="auth-link" label="Back to sign in" onClick={() => navigate('/login')} />
            </p>
        </AuthLayout>
    )
}

export default Forgot;