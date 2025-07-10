import React from "react";
import './AddButton.css'
import { handleError, handleSuccess } from "../../Common/utils";

const DeleteButtonModal = ({ show, onClose, onSuccess, item, storeId }) => {
    if (!show) {
        return null;
    }
    const handleDelete = async (e) => {
        e.preventDefault();
        console.log('Tried to add an item.')
        if (!item._id) {
            return handleError("Item not found")
        } try {
            //Change url before hosting
            const token = localStorage.getItem('token');
            const url = `http://localhost:8080/inventory/item/${item._id}`;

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
            handleError(err);
            console.log(err);
        }
    }
    return (
        <div className="modal-overlay">
            <div className="modal">
                <h2>Delete Product</h2>
                <div>
                    Are you sure you want to delete {item.itemName}?
                    <div className="Delete-btns">
                        <button className="btn delete detbtns" onClick={handleDelete}>Yes</button>
                        <button className="btn edit detbtns" onClick={onClose}>No</button>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default DeleteButtonModal;