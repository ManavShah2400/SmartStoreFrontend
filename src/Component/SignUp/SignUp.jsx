import React, { useState } from "react";
import TextButton from "../Common/TextButton";
import '../SignUp/SignUp.css';
import { useNavigate } from "react-router-dom";
import PasswordField, { handleError, handleSuccess, baseUrl } from "../Common/utils";
import { Images } from "../Assest/images";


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
        setLoading(true);
        console.log(name, email, password, role);
        if (!name || !email || !password || !role) {
            return handleError('All fields are required!');
        }
        if (role === "") {
            return handleError('Please select the role');
        }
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
                const { success, message, error, jwtToken, ownerId, userId } = result;
                console.log("before success", result);
                if (success) {
                    handleSuccess(message);

                    // Store values in localStorage
                    localStorage.setItem('token', jwtToken);
                    localStorage.setItem('email', email);
                    localStorage.setItem('role', role);
                    if (ownerId || userId) localStorage.setItem('UserId', ownerId || userId);

                    console.log("Outsie of navigation")
                    if (role === "Owner") {
                        console.log("navigate to profile")
                        navigate('/signup/store-setup');
                    } else {
                        navigate('/login');
                    }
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
        } finally {
            setLoading(false);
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
                        <select className="inputField" value={role} style={{ appearance: "none" }}
                            onChange={(e) => setRole(e.target.value)}>
                            <option value="">Select Role</option>
                            <option value="Owner">Owner</option>
                            <option value="Manager">Manager</option>
                            <option value="Employee">Employee</option>
                        </select>
                        <input 
                        className="inputField"
                        type="text"
                        placeholder="Phone Number"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)} />
                        <PasswordField
                            password={password}
                            placeholder={"Enter Password"}
                            onChange={(e) => setPassword(e.target.value)} />
                        <PasswordField
                            password={confirmPassword}
                            placeholder={"Confirm Password"}
                            onChange={(e) => setConfirmPassword(e.target.value)} />
                    </div>
                    <button type="submit"
                        disabled={loading}
                        className="submitButton">
                        {loading ? (
                            <span>
                                <span className="loader mr-2 inline-block"></span> Loading...
                            </span>
                        ) : (
                            "Sign Up"
                        )}
                    </button>
                </form>
                <div>
                    <span className="signUptext">Have a Account? </span>
                    <TextButton className="signUptext"
                        label="Sign Ip"
                        onClick={() => navigate('/login')}
                    />
                </div>
                <div className="separator">
                    <span>or</span>
                </div>
            </div>
            <div><img src={Images.loginImage} alt="Website Logo" width="200" className="login-Image" style={{ margin: 'auto' }} /></div>
        </div>
    );
}

export default Signup;