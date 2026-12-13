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
        <div className="login-container">
            <div className="form">
                <form onSubmit={handleSubmit}>
                    <h1 style={{ marginBottom: '7% 0' }}>SmartStore Systems</h1>
                    <h2>Sign In</h2>
                    <div className="input">
                        <input
                            className="inputField"
                            type="email"
                            placeholder="Email Id"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            required
                        />
                        <PasswordField
                            password={password}
                            placeholder={"Enter Password"}
                            onChange={(e) => setPassword(e.target.value)} />
                    </div>
                    <button type="submit"
                        disabled={loading}
                        className="submitButton">
                        {loading ? (
                            <span>
                                <span className="loader mr-2 inline-block"></span> Loading...
                            </span>
                        ) : (
                            "Login"
                        )}
                    </button>
                </form>
                {showStoreModal && <StoreSelectionModal stores={stores} onSelect={handleStoreSelect} />}
                <div>
                    <span className="signUptext">Don't have a Account? </span>
                    <TextButton className="signUptext"
                        label="Sign Up"
                        onClick={() => navigate('/signUp')}
                    />
                </div>
                <div style={{ marginTop: '1rem' }}>
                    <TextButton className="signUptext"
                        label="Forgot password?"
                        onClick={() => navigate('/forgot')}
                    />
                </div>

                <div className="separator">
                    <span>or</span>
                </div>
            </div>
            <div>
                <img src={Images.loginImage} alt="Website Logo" width="200" className="login-Image" style={{ margin: 'auto' }} />
            </div>
        </div>
    );
}

export default Login;