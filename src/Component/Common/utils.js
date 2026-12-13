import { toast } from 'react-toastify';
import React, { useState } from 'react';
export const handleSuccess = (msg) => {
  toast.success(msg)
}

export const handleError = (msg) => {
  // Error objects cannot be rendered by the toast, so show their text
  toast.error(msg?.message || msg || 'Something went wrong. Please try again.', {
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

// The text to show when the API says no. Validation errors come as a list.
export const apiError = (result) =>
  result?.errors?.join(', ') || result?.message || result?.error;

// Dates have no time part, so never let the browser's time zone move them to another day
export const toDateInput = (date) => (date ? String(date).slice(0, 10) : '');
export const toLocalDate = (date) => new Date(`${toDateInput(date)}T00:00:00`);

// Set REACT_APP_API_URL at build time (Netlify env var). Falls back to the local backend.
export const baseUrl = (process.env.REACT_APP_API_URL || 'http://localhost:4000').replace(/\/+$/, '');
