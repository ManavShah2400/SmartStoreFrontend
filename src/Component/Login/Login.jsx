import React, { useState } from "react";
import TextButton from "../Common/TextButton";
import { Images } from "../Assest/images";
import "../Login/Login.css";
import { useNavigate } from "react-router-dom";
import PasswordField, { handleError, handleSuccess, baseUrl, apiError } from "../Common/utils";
import StoreSelectionModal from './storeSelectionModal.jsx'

function Login() {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const navigate = useNavigate();
    const [loading, setLoading] = useState(false);
    const [stores, setStores] = useState([]);
    const [showStoreModal, setShowStoreModal] = useState(false);

    const handleSubmit = async (event) => {
        event.preventDefault();
        if (!email || !password) {
            return handleError('All fields are required!');
        }
        setLoading(true);
        try {
            //Change it in last with actual email.
            //const url = "https://smartstorebackend-7y5w.onrender.com/auth/login";
            const url = `${baseUrl}/auth/login`;
            const response = await fetch(url, {
                method: "POST",
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ email, password })
            })
            const result = await response.json();
            const { success, message, jwtToken, role, userId, storeIds = [] } = result;
            if (success) {
                if (storeIds.length === 0 && role !== 'Owner') {
                    return handleError('Your account is not linked to a store yet. Ask the store owner to add you.');
                }
                handleSuccess(message);
                // Do not carry over the store of whoever was logged in before
                localStorage.removeItem('storeId');
                localStorage.removeItem('storeName');
                localStorage.setItem('token', jwtToken);
                localStorage.setItem('email', email);
                localStorage.setItem('role', role);
                localStorage.setItem('UserId', userId);
                if (storeIds.length > 1) {
                    // Multiple stores: show modal for selection
                    setStores(storeIds);
                    setShowStoreModal(true);
                } else if (storeIds.length === 1) {
                    handleStoreSelect(storeIds[0].id, storeIds[0].name);
                } else {
                    // An owner who has not set up a store yet
                    navigate('/signup/store-setup');
                }
            } else {
                handleError(apiError(result));
                setPassword('');
            }
        } catch (err) {
            handleError(err);
            console.log("err", err);
            setPassword('');
        } finally {
            setLoading(false);
        }
    };

    const handleStoreSelect = (storeId, storeName) => {
        localStorage.setItem('storeName', storeName);
        localStorage.setItem('storeId', storeId);
        setShowStoreModal(false);
        navigate('/dashboard');
    };
    return (
        <div className="auth-page">
            <aside className="auth-hero">
                <div className="auth-brand">
                    <div className="brand-mark">S</div>
                    <span>SmartStore</span>
                </div>
                <div className="auth-hero-copy">
                    <h2>Run your whole store from one place.</h2>
                    <p>Inventory, staff schedules, tasks, sales and expenses, all in a single dashboard built for small shops.</p>
                </div>
                <img src={Images.loginImage} alt="" className="auth-hero-image" />
            </aside>
            <main className="auth-panel">
                <div className="auth-card">
                    <form onSubmit={handleSubmit} className="auth-form">
                        <div className="auth-heading">
                            <h1>Welcome back</h1>
                            <p>Sign in to your SmartStore account.</p>
                        </div>
                        <label className="auth-field">
                            <span>Email</span>
                            <input
                                className="inputField"
                                type="email"
                                placeholder="you@store.com"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                required
                            />
                        </label>
                        <div className="auth-field">
                            <div className="auth-field-row">
                                <span>Password</span>
                                <TextButton className="auth-link small" label="Forgot password?" onClick={() => navigate('/forgot')} />
                            </div>
                            <PasswordField
                                password={password}
                                placeholder={"Enter your password"}
                                onChange={(e) => setPassword(e.target.value)} />
                        </div>
                        <button type="submit"
                            disabled={loading}
                            className="submitButton auth-submit">
                            {loading ? (
                                <span>
                                    <span className="loader mr-2 inline-block"></span> Loading...
                                </span>
                            ) : (
                                "Sign in"
                            )}
                        </button>
                    </form>
                    {showStoreModal && <StoreSelectionModal stores={stores} onSelect={handleStoreSelect} />}
                    <p className="auth-footer">
                        Don't have an account?{' '}
                        <TextButton className="auth-link" label="Create one" onClick={() => navigate('/signUp')} />
                    </p>
                </div>
            </main>
        </div>
    );
}

export default Login;