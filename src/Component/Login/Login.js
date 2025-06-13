import React, { useState } from "react";
import TextButton from "../Common/TextButton";
import LoginImage from "/Users/manavshah/Study/Company/ims_frontend/src/Assest/LoginImage.png";
import '/Users/manavshah/Study/Company/ims_frontend/src/Component/Login/Login.css';
import { useNavigate } from "react-router-dom";
import { handleError, handleSuccess } from "../Common/utils";


function Login() {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const navigate = useNavigate();

    const handleSubmit = async(event) => {
        event.preventDefault();
        if (!email || !password) {
            return handleError('All fields are required!');
        }
        try {
                //Change it in last with actual email.
                const url = "http://localhost:8080/auth/login";
                const response = await fetch(url, {
                    method: "POST",
                    headers: {
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify({ email, password })
                })
                const result = await response.json();
                const { success, message, error } = result;
                if (success) {
                    handleSuccess(message);
                    setTimeout(() => {
                        navigate('/Dashboard')
                    },1000)
                } else if (error) {
                    const details = error?.details[0].message
                    handleError(details);
                    setPassword('');
                }
                console.log(result);
            
        } catch (err) {
            handleError(err);
            setPassword('');
        }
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
                        className="submitButton">
                        Login
                    </button>
                </form>
                <div>
                    <span className="signUptext">Don't have a Account? </span>
                    <TextButton className="signUptext"
                        label="Sign Up"
                        onClick={() => navigate('/SignUp')}
                    />
                </div>

                <div className="separator">
                    <span>or</span>
                </div>
            </div>
            <div><img src={LoginImage} alt="Website Logo" width="200" className="login-Image" style={{ margin: 'auto' }} /></div>
        </div>
    );
}

export default Login;