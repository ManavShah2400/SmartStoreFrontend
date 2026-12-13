import React, { useState } from "react";
import { Images } from "../Assest/images";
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
        <>
            <div className="login-container">
                <div className="form">
                    <form onSubmit={handleSubmit}>
                        <h1 style={{ marginBottom: '7% 0' }}>SmartStore Systems</h1>
                        <h2>Reset Password</h2>
                        <div className="input">
                            <input
                                name="email"
                                className="inputField"
                                type="email"
                                placeholder="Email Id"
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
                            "Send Email"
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

export default Forgot;