import React from "react";

function TextButton({label, onClick}){
    return(
        <button
        onClick={onClick}
        style={{
            background: 'none',
            border: 'none',
            color: '#007BFF',
            padding: 0,
            fontSize: '16px',
            cursor: 'pointer'
          }}
        >
            {label}
            </button>
    );
}

export default TextButton;