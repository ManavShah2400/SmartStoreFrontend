import React, { useState } from "react";
import { handleError, handleSuccess, baseUrl } from "../../Common/utils.js";

const DeleteCustomerModal = ({ show, onClose, onSuccess, customer, storeId, token }) => {
    const [loading, setLoading] = useState(false);
    if (!show) return null;

    const handleDelete = async (e) => {
        e.preventDefault();
        setLoading(true);
        if (!customer?._id) {
            setLoading(false);
            return handleError("Customer id not selected. Please try again");
        }
        try {
            const response = await fetch(`${baseUrl}/customer/deleteCustomer/${storeId}/${customer._id}`, {
                method: 'DELETE',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                }
            });

            const { message } = await response.json();
            // The backend currently replies success:false even when the delete worked, so rely on the HTTP status.
            if (response.ok) {
                handleSuccess(message);
                if (onSuccess) await onSuccess();
                onClose();
            } else {
                handleError(message)
            }

        } catch (err) {
            console.log(err);
            handleError(err.message || "Unable to delete customer");
        } finally {
            setLoading(false);
        }
    }
    return (
        <div className="modal-overlay">
            <div className="modal">
                <h2>Delete Customer</h2>
                <button type="button" className="btn" onClick={onClose}>Cancel</button>
                <button type="button" className="del btn" onClick={handleDelete}>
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