import React, { useState } from "react";
import './AddButton.css'
import { handleError, handleSuccess } from "../../Common/utils";

const EditButtonModal = ({ show, onClose, onSuccess, item }) => {
    const [loading, setLoading] = useState(false);
    const [itemName, setItemName] = useState(item.itemName);
    const [sellPrice, setSellPrice] = useState(item.price);
    const [quantity, setQuantity] = useState(item.stock);
    if (!show) {
        return null;
    }
    const clearFields = () => {
        setItemName('');
        setSellPrice('');;
        setQuantity('');
    }
    const handleSubmit = async (e) => {
        setLoading(true);
        e.preventDefault();
        console.log('Tried to edit an item.')
        if (!itemName || !sellPrice || !quantity) {
            return handleError("All fields are required")
        } try {
            //Change url before hosting
            const token = localStorage.getItem('token');
            const url = `http://localhost:8080/inventory/item/${item._id}`;

            const response = await fetch(url, {
                method: "PUT",
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify({
                    itemName: itemName,
                    price: sellPrice,
                    stock: quantity,
                })
            });
            const result = await response.json();
            const { message, success } = result;
            if (success) {
                handleSuccess(message);
                if (onSuccess) await onSuccess();
                clearFields();
                onClose();
            } else {
                handleError(message);
            }

        } catch (err) {
            handleError(err);
            console.log(err);
        } finally {
            setLoading(false);
        }
    }
    return (
        <div className="modal-overlay">
            <div className="modal">
                <button onClick={onClose} type="button" className="close-btn">X</button>
                <h2>Edit Product</h2>
                <form onSubmit={handleSubmit}>
                    <div className="form-group">
                        <label>Item Name</label>
                        <input
                            placeholder="Enter Item Name"
                            value={itemName}
                            onChange={(e) => setItemName(e.target.value)} />
                    </div>
                    <div className="form-group">
                        <label>Sell Price</label>
                        <input
                            placeholder="Enter Sell Price"
                            value={sellPrice}
                            onChange={(e) => setSellPrice(e.target.value)} />
                    </div>
                    <div className="form-group">
                        <label>Quantity</label>
                        <input
                            placeholder="Enter Quantity"
                            value={quantity}
                            onChange={(e) => setQuantity(e.target.value)} />
                    </div>
                    <button type="Submit" className="EditItemBtn">
                        {loading ? (
                            <span>
                                <span className="loader mr-2 inline-block"></span> Loading...
                            </span>
                        ) : (
                            "Edit Item"
                        )}
                    </button>
                </form>
            </div>
        </div>
    );
}

export default EditButtonModal;