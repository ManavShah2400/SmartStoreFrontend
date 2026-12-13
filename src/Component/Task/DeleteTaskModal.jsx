import React from "react";
import { handleError, handleSuccess, baseUrl } from "../Common/utils";

function DeleteTaskModal({ path, onClose, onSuccess, item, storeId }) {

    const handleDeleteTask = async (event) => {
        event.preventDefault();
        if (!item?.id || !storeId) {
            return handleError('Item was not found! Please try again');
        }
        try {
            const token = localStorage.getItem('token');
            const url = path === "Schedule" ? `${baseUrl}/schedule/${storeId}/delete/${item.id}`
                : path === "Inventory" ? `${baseUrl}/inventory/${storeId}/delete/${item.id}`
                    : path === "Invoice" ? `${baseUrl}/invoice/${storeId}/delete/${item.id}`
                        : path === "Operating" ? `${baseUrl}/operatingCost/${storeId}/delete/${item.id}`
                            : path === "Sales" ? `${baseUrl}/salesAndProfile/${storeId}/delete/${item.id}`
                                : path === "Staff" ? `${baseUrl}/staff/${storeId}/staffId/${item.id}`
                                    : `${baseUrl}/task/${storeId}/taskId/${item.id}`;

            const response = await fetch(url, {
                method: "DELETE",
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
            });
            const result = await response.json();
            const { message, success } = result;
            if (success) {
                handleSuccess(message);
                if (onSuccess) await onSuccess();
                onClose();
            } else {
                handleError(message);
            }
        } catch (err) {
            console.log('error: ', err);
            handleError(err);
        }
    }

    return (
        <div>
            <h2>Delete</h2>
            <div>
                Are you sure you want to delete?
                <div className="Delete-btns">
                    <button className="btn edit detbtns" onClick={onClose}>Cancel</button>
                    <button className="btn delete detbtns" style={{ backgroundColor: '#DC2626' }} onClick={handleDeleteTask}>
                        Delete</button>
                </div>
            </div>
        </div>
    )
}

export default DeleteTaskModal;