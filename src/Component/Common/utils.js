import { toast } from 'react-toastify';
import React, { useState } from 'react';
export const handleSuccess = (msg) => {
  toast.success(msg)
}

export const handleError = (msg) => {
  toast.error(msg, {
    autoClose: false
  })
}

const PasswordField = ({ password, onChange, placeholder }) => {
  const [showPassword, setShowPassword] = useState(false);

  const togglePasswordVisibility = () => {
    setShowPassword(!showPassword);
  };

  return (
    <div className="password-input-container">
      <input
        className="inputField" // Your existing class
        type={showPassword ? 'text' : 'password'}
        value={password}
        onChange={onChange}
        placeholder={placeholder}
      />
      <button
        type="button"
        className="toggle-password-btn"
        onClick={togglePasswordVisibility}
      >
        {showPassword ? 'Hide' : 'Show'}
      </button>
    </div>
  );
};

export default PasswordField;

export const isTokenExpired = (token) => {
  try {
    const payload = JSON.parse(atob(token.split('.')[1]));
    const expiry = payload.exp * 1000; // exp is in seconds
    return Date.now() > expiry;
  } catch (error) {
    return true; // Treat invalid tokens as expired
  }
};

export const dateFormat = (date) => {

  return (new Date(date).toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: '2-digit',
    year: 'numeric',
    timeZone: 'UTC',
  }))

}

// Set REACT_APP_API_URL at build time (e.g. in Netlify env vars). Falls back to the local backend.
export const baseUrl = (process.env.REACT_APP_API_URL || 'http://localhost:4000').replace(/\/+$/, '');
