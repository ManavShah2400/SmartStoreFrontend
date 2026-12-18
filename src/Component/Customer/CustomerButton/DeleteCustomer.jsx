import React, { useState } from "react";
import { handleError, handleSuccess, baseUrl, apiError } from "../../Common/utils.js";

const DeleteCustomerModal = ({ show, onClose, onSuccess, customer, storeId, token }) => {
    const [loading, setLoading] = useState(false);
    if (!show) return null;

    const handleDelete = async (e) => {
        e.preventDefault();
        if (!customer?.id) return handleError("Customer id not selected. Please try again");
        setLoading(true);
        try {
            const response = await fetch(`${baseUrl}/customer/${storeId}/${customer.id}`, {
                method: 'DELETE',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                }
            });

            const result = await response.json();
            const { message, success } = result;
            if (success) {
                handleSuccess(message);
                if (onSuccess) await onSuccess();
                onClose();
            } else {
                handleError(apiError(result));
            }
        } catch (err) {
            handleError(err);
        } finally {
            setLoading(false);
        }
    }
    return (
        <div className="modal-overlay">
            <div className="modal">
                <h2>Delete Customer</h2>
                <button type="button" className="btn" onClick={onClose}>Cancel</button>
                <button type="button" className="btn delete" onClick={handleDelete}>
                    {loading ? (
                        <span>
                            <span className="loader mr-2 inline-block"></span> Loading...
                        </span>
                    ) : (
                        "Delete"
                    )}
                </button>
            </div>
        </div>
    );
}

export default DeleteCustomerModal;