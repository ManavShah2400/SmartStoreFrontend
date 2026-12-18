import React, { useState } from "react";
import TextButton from "../Common/TextButton";
import AuthLayout from "../Common/AuthLayout";
import { useNavigate } from "react-router-dom";
import PasswordField, { handleError, handleSuccess, baseUrl, apiError } from "../Common/utils";
import StoreSelectionModal from './storeSelectionModal.jsx'
import { refreshStoreSetup } from '../Common/modules';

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
                    handleStoreSelect(storeIds[0].id, storeIds[0].name, storeIds[0].role);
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

    const handleStoreSelect = async (storeId, storeName, storeRole) => {
        // Pages and menus follow the user's role in THIS store
        if (storeRole) localStorage.setItem('role', storeRole);
        localStorage.setItem('storeName', storeName);
        localStorage.setItem('storeId', storeId);
        localStorage.removeItem('modules');
        await refreshStoreSetup(storeId);
        setShowStoreModal(false);
        navigate('/dashboard');
    };
    return (
        <AuthLayout title="Welcome back" subtitle="Sign in to your SmartStore account.">
            <form onSubmit={handleSubmit} className="auth-form">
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
        </AuthLayout>
    );
}

export default Login;