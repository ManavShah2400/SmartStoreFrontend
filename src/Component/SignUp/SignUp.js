import React, { useState } from "react";
import TextButton from "../Common/TextButton";
import LoginImage from "/Users/manavshah/Study/Company/ims_frontend/src/Assest/LoginImage.png";
import '/Users/manavshah/Study/Company/ims_frontend/src/Component/SignUp/SignUp.css';
import { useNavigate } from "react-router-dom";


function Login() {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [name, setName] = useState('');
    const [businessName, setBusinessName] = useState('');
    const [state, setState] = useState('');

    const navigate = useNavigate();

    const handleSubmit = (event) => {
        event.preventDefault();
        //Send email and password to dashboard
        console.log(email);
        console.log(password);
        console.log(confirmPassword);
        console.log(name);
        console.log(businessName);
        console.log(state);

        setEmail('');
        setPassword('');
    };

    return (
        <div className="login-container">
            <form onSubmit={handleSubmit} className="form">
                <h1 style={{ marginBottom: '7% 0' }}>SmartStore Systems</h1>
                <h2>Sign Up</h2>
                <div className="input">
                <input
                        className="inputField"
                        type="text"
                        placeholder="Name"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        required
                    />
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
                    <input
                        className="inputField"
                        type="password"
                        placeholder="Confirm Password"
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                        required
                    />
                    <input
                        className="inputField"
                        type="text"
                        placeholder="Business Name"
                        value={businessName}
                        onChange={(e) => setBusinessName(e.target.value)}
                        required
                    />
                    <input
                        className="inputField"
                        type="text"
                        placeholder="State"
                        value={state}
                        onChange={(e) => setState(e.target.value)}
                        required
                    />
                    <button type="submit"
                        style={{
                            margin: '3% 30%',
                            height: '4vh',
                            borderRadius: '7px',
                            border: 'none',
                            background: `rgb(${102}, ${220}, ${193})`
                        }}
                    >
                        Sign Up
                    </button>
                    <div>
                        <span className="signUptext">Have a Account? </span>
                        <TextButton className = "signUptext"
                            label="Sign Ip"
                            onClick={() => navigate('/')}
                        />
                    </div>
                </div>
                <div className="separator">
                    <span>or</span>
                </div>
            </form>
            <div><img src={LoginImage} alt="Website Logo" width="200" className="login-Image" style={{ margin: 'auto' }} /></div>
        </div>
    );
}

export default Login;