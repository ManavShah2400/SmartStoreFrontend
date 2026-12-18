import React, { useState } from "react";
import TextButton from "../Common/TextButton";
import { useNavigate } from "react-router-dom";
import PasswordField, { handleError, handleSuccess, baseUrl, apiError } from "../Common/utils";
import AuthLayout from "../Common/AuthLayout";


function Signup() {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [name, setName] = useState('');
    const [role, setRole] = useState('');
    const [phone, setPhone] = useState('');
    const [loading, setLoading] = useState(false);
    // const [showPassword, setShowPassword] = useState(false);

    // const togglePasswordVisibility = () => {
    //     setShowPassword(!showPassword);
    // };

    const navigate = useNavigate();

    const handleSubmit = async (event) => {
        event.preventDefault();
        if (!name || !email || !password || !role || !phone) {
            return handleError('All fields are required!');
        }
        if (!/^\d{10}$/.test(phone)) {
            return handleError('Phone number must be exactly 10 digits');
        }
        if (password.length < 8) {
            return handleError('Password must be at least 8 characters');
        }
        setLoading(true);
        try {
            if (password !== confirmPassword) {
                handleError("Password didn't matched");
                setPassword('');
                setConfirmPassword('');
            } else {
                //Change it in last with actual email.
                //const url = "https://smartstorebackend-7y5w.onrender.com/auth/signup";
                const url = `${baseUrl}/auth/signup`
                const response = await fetch(url, {
                    method: "POST",
                    headers: {
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify({ name, email, password, role, phone })
                })
                const result = await response.json();
                const { success, message, jwtToken, userId } = result;
                if (success) {
                    handleSuccess(message);

                    if (role === "Owner") {
                        // Start clean, then keep the owner signed in to create their store
                        localStorage.clear();
                        localStorage.setItem('token', jwtToken);
                        localStorage.setItem('email', email);
                        localStorage.setItem('role', role);
                        localStorage.setItem('UserId', userId);
                        navigate('/signup/store-setup');
                    } else {
                        navigate('/login');
                    }
                } else {
                    handleError(apiError(result));
                    setPassword('');
                    setConfirmPassword('');
                }
            }
        } catch (err) {
            handleError(err);
            setPassword('');
            setConfirmPassword('');
        } finally {
            setLoading(false);
        }
    };

    return (
        <AuthLayout title="Create your account" subtitle="Start managing your store in minutes.">
            <form onSubmit={handleSubmit} className="auth-form">
                <label className="auth-field">
                    <span>Full name</span>
                    <input className="inputField" type="text" placeholder="Jane Doe"
                        value={name} onChange={(e) => setName(e.target.value)} />
                </label>
                <label className="auth-field">
                    <span>Email</span>
                    <input className="inputField" type="email" placeholder="you@store.com"
                        value={email} onChange={(e) => setEmail(e.target.value)} />
                </label>
                <div className="auth-grid">
                    <label className="auth-field">
                        <span>Role</span>
                        <select className="inputField" value={role} onChange={(e) => setRole(e.target.value)}>
                            <option value="">Select role</option>
                            <option value="Owner">Owner</option>
                            <option value="Manager">Manager</option>
                            <option value="Employee">Employee</option>
                        </select>
                    </label>
                    <label className="auth-field">
                        <span>Phone</span>
                        <input className="inputField" type="text" placeholder="Phone number"
                            value={phone} onChange={(e) => setPhone(e.target.value)} />
                    </label>
                </div>
                <div className="auth-field">
                    <span>Password</span>
                    <PasswordField password={password} placeholder={"Create a password"}
                        onChange={(e) => setPassword(e.target.value)} />
                </div>
                <div className="auth-field">
                    <span>Confirm password</span>
                    <PasswordField password={confirmPassword} placeholder={"Repeat the password"}
                        onChange={(e) => setConfirmPassword(e.target.value)} />
                </div>
                <button type="submit" disabled={loading} className="submitButton auth-submit">
                    {loading ? (
                        <span>
                            <span className="loader mr-2 inline-block"></span> Loading...
                        </span>
                    ) : (
                        "Create account"
                    )}
                </button>
            </form>
            <p className="auth-footer">
                Already have an account?{' '}
                <TextButton className="auth-link" label="Sign in" onClick={() => navigate('/login')} />
            </p>
        </AuthLayout>
    );
}

export default Signup;