import React from "react";

function TextButton({ label, onClick, className = "" }) {
    return (
        <button type="button" onClick={onClick} className={`text-button ${className}`}>
            {label}
        </button>
    );
}

export default TextButton;
