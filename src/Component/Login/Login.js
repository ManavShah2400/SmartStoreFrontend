import React, { useState } from "react";
import TextButton from "../Common/TextButton";
import LoginImage from "/Users/manavshah/Study/Company/ims_frontend/src/Assest/LoginImage.png";
import '/Users/manavshah/Study/Company/ims_frontend/src/Component/Login/Login.css';
import { useNavigate } from "react-router-dom";


function Login() {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const navigate = useNavigate();
    const handleSubmit = (event) => {
        event.preventDefault();
        //Send email and password to dashboard
        console.log(email);
        console.log(password);
        setEmail('');
        setPassword('');
        navigate('/Dashboard');
    };

    return (
        <div className="login-container">
            <form onSubmit={handleSubmit} className="form">
                <h1 style={{ marginBottom: '7% 0' }}>SmartStore Systems</h1>
                <h2>Sign In</h2>
                <div className="input">
                    <input
                        className="inputField"
                        type="email"
                        placeholder="Email Id"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        // required
                    />
                    <input
                        className="inputField"
                        type="password"
                        placeholder="Password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        // required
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
                        Login
                    </button>
                    <div>
                        <span className="signUptext">Don't have a Account? </span>
                        <TextButton className="signUptext"
                            label="Sign Up"
                            onClick={() => navigate('/SignUp')}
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