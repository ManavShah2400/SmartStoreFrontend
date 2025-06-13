import React, { useState } from "react";
import TextButton from "../Common/TextButton";
import LoginImage from "/Users/manavshah/Study/Company/ims_frontend/src/Assest/LoginImage.png";
import '/Users/manavshah/Study/Company/ims_frontend/src/Component/SignUp/SignUp.css';
import { useNavigate } from "react-router-dom";
import { handleError, handleSuccess } from "../Common/utils";


function Signup() {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [name, setName] = useState('');

    const navigate = useNavigate();

    const handleSubmit = async (event) => {
        event.preventDefault();
        if (!name || !email || !password) {
            return handleError('All fields are required!');
        }
        try {
            if (password !== confirmPassword) {
                handleError("Password didn't matched");
                setPassword('');
                setConfirmPassword('');
            } else {
                //Change it in last with actual email.
                const url = "const url = https://ims-backend.onrender.com/auth/signup";
                const response = await fetch(url, {
                    method: "POST",
                    headers: {
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify({ name, email, password })
                })
                const result = await response.json();
                const { success, message, error } = result;
                if (success) {
                    handleSuccess(message);
                    setTimeout(() => {
                        navigate('/Login')
                    })
                } else if (error) {
                    const details = error?.details[0].message
                    handleError(details);
                    setPassword('');
                    setConfirmPassword('');
                } else if (!success) {
                    handleError(message);
                    setPassword('');
                    setConfirmPassword('');
                }
                console.log(result);
            }
        } catch (err) {
            handleError(err);
            setPassword('');
            setConfirmPassword('');
        }
    };

    return (
        <div className="login-container">
            <div className="form">
                <form onSubmit={handleSubmit}>
                    <h1 style={{ marginBottom: '7% 0' }}>SmartStore Systems</h1>
                    <h2>Sign Up</h2>
                    <div className="input">
                        <input
                            className="inputField"
                            type="text"
                            placeholder="Name"
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                        />
                        <input
                            className="inputField"
                            type="email"
                            placeholder="Email Id"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                        />
                        <input
                            className="inputField"
                            type="password"
                            placeholder="Password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                        />
                        <input
                            className="inputField"
                            type="password"
                            placeholder="Confirm Password"
                            value={confirmPassword}
                            onChange={(e) => setConfirmPassword(e.target.value)}
                        />
                    </div>
                    <button type="submit" className="submitButton">
                        Sign Up
                    </button>
                </form>
                <div>
                    <span className="signUptext">Have a Account? </span>
                    <TextButton className="signUptext"
                        label="Sign Ip"
                        onClick={() => navigate('/Login')}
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

export default Signup;