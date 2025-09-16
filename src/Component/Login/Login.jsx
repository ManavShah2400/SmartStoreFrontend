import React, { useState } from "react";
import TextButton from "../Common/TextButton";
import { Images } from "../Assest/images";
import "../Login/Login.css";
import { useNavigate } from "react-router-dom";
import { handleError, handleSuccess } from "../Common/utils";
import StoreSelectionModal from './storeSelectionModal.jsx'

function Login() {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const navigate = useNavigate();
    const [loading, setLoading] = useState(false);
    const [stores, setStores] = useState([]);
    const [showStoreModal, setShowStoreModal] = useState(false);

    const handleSubmit = async (event) => {
        setLoading(true);
        event.preventDefault();
        console.log('Press Login Button')
        if (!email || !password) {
            return handleError('All fields are required!');
        }
        try {
            //Change it in last with actual email.
            //const url = "https://smartstorebackend-7y5w.onrender.com/auth/login";
            const url = "http://localhost:8080/auth/login";
            const response = await fetch(url, {
                method: "POST",
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ email, password })
            })
            const result = await response.json();
            const { success, message, error, jwtToken, role, userId, storeIds } = result;
            if (success) {
                handleSuccess(message);
                console.log("Going to DashBoard");
                localStorage.setItem('token', jwtToken);
                localStorage.setItem('email', email);
                localStorage.setItem('role', role);
                console.log(userId);
                localStorage.setItem('UserId', userId);
                if (storeIds && storeIds.length > 1) {
                    // Multiple stores: show modal for selection
                    setStores(storeIds);
                    setShowStoreModal(true);
                } else {

                    // Single or no store: proceed directly
                    const storeId = storeIds.length === 1 ? storeIds[0].id : null;
                    const storeName = storeIds.length === 1 ? storeIds[0].name : null;
                    localStorage.setItem('storeId', storeId);
                    console.log("Store Name: ",storeIds[0].name);
                    localStorage.setItem('storeName', storeName);
                    // Navigate to dashboard immediately
                    navigate('/dashboard');
                }
            } else if (error) {
                console.log(error);
                handleError(error);
                setPassword('');
            }
            console.log(result);

        } catch (err) {
            handleError(err);
            console.log("err", err);
            setPassword('');
        } finally {
            setLoading(false);
        }
    };

    const handleStoreSelect = (storeId ,storeName) => {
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
                        <input
                            className="inputField"
                            type="password"
                            placeholder="Password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            required
                        />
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