import React, { useState } from "react";
import { Images } from "../Assest/images";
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
        <>
            <div className="login-container">
                <div className="form">
                    <form onSubmit={handleSubmit}>
                        <h1 style={{ marginBottom: '7% 0' }}>SmartStore Systems</h1>
                        <h2>Reset Password</h2>
                        <div className="input">
                            <input
                                name="newPassword"
                                className="inputField"
                                type="password"
                                placeholder="New Password"
                                onChange={handleChange}
                                required
                            />
                            <input
                                name="confirmPassword"
                                className="inputField"
                                type="password"
                                placeholder="Confirm Password"
                                onChange={handleChange}
                                required
                            />
                        </div>
                        <button
                            type="submit"
                            disabled={loading}
                            className="submitButton">
                            {loading ? (
                                <span>
                                    <span className="loader mr-2 inline-block"></span> Loading...
                                </span>
                            ) : (
                                "Update Password"
                            )}
                        </button>
                    </form>
                </div>
                <div>
                    <img src={Images.loginImage} alt="Website Logo" width="200" className="login-Image" style={{ margin: 'auto' }} />
                </div>
            </div>
        </>
    )
}

export default Reset;