import React from "react";
import { handleError, handleSuccess, baseUrl } from "../Common/utils";

function DeleteTaskModal({ path, onClose, onSuccess, item }) {

    const handleDeleteTask = async (event) => {
        event.preventDefault();
        console.log('Delete a Task');
        if (!item._id) {
            return handleError('Task was not found! Please try again');
        }
        try {
            const token = localStorage.getItem('token');
            const url = path === "Schedule" ? `${baseUrl}/schedule/delete/${item._id}`
                : path === "Inventory" ? `${baseUrl}/inventory/delete/${item._id}`
                    : path === "Invoice" ? `${baseUrl}/invoice/delete/${item._id}`
                        : path === "Operating" ? `${baseUrl}/operatingCost/delete/${item._id}`
                            : path === "Sales" ? `${baseUrl}/salesAndProfile/delete/${item._id}`
                                : `${baseUrl}/task/taskId/${item._id}`;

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