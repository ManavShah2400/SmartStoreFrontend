import React, { useState } from "react";
import { handleError, handleSuccess } from "../Common/utils";

function DeleteTaskModal({ show, onClose, onSuccess, item }) {
    const [loading, setLoading] = useState(false);
    if (!show) {
        return null;
    }

    const handleDeleteTask = async (event) => {
        event.preventDefault();
        console.log('Delete a Task');
        if (!item._id) {
            return handleError('Task was not found! Please try again');
        }
        try {
            const token = localStorage.getItem('token');
            const url = `http://localhost:8080/task/taskId/${item._id}`;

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
        <div className="modal-overlay">
            <div className="modal">
                <h2>Delete Product</h2>
                <div>
                    Are you sure you want to delete?
                    <div className="Delete-btns">
                        <button className="btn delete detbtns" onClick={handleDeleteTask}>Yes</button>
                        <button className="btn edit detbtns" onClick={onClose}>No</button>
                    </div>
                </div>
            </div>
        </div>
    )
}

export default DeleteTaskModal;