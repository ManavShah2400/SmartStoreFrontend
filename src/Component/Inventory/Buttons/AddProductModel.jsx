import React, { useState } from "react";
import './AddButton.css'
import { handleError, handleSuccess } from "../../Common/utils";

const AddProductModel = ({ show, onClose, onSuccess, storeId }) => {
    const [loading, setLoading] = useState(false);
    const [itemName, setItemName] = useState('');
    const [sku, setSku] = useState('');
    const [category, setCategory] = useState('');
    const [sellPrice, setSellPrice] = useState('');
    const [costPrice, setCostPrice] = useState('');
    const [quantity, setQuantity] = useState('');
    if (!show) {
        return null;
    }
    const clearFields = () => {
        setItemName('');
        setSku('');
        setCategory('');
        setSellPrice('');
        setCostPrice('');
        setQuantity('');
    }
    const handleSubmit = async (e) => {
        setLoading(true);
        e.preventDefault();
        console.log('Tried to add an item.')
        if (!itemName || !sku || !category || !sellPrice || !costPrice || !quantity) {
            return handleError("All fields are required")
        } try {
            //Change url before hosting
            const token = localStorage.getItem('token');
            const url = `http://localhost:8080/inventory/add`;

            const response = await fetch(url, {
                method: "POST",
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify({
                    storeId: storeId,
                    itemName: itemName,
                    sku: sku,
                    category: category,
                    price: sellPrice,
                    stock: quantity,
                    costPrice: costPrice,
                    status: 'In Stock'

                })
            });
            const result = await response.json();
            const { message, success } = result;
            if (success) {
                handleSuccess(message);
                if (onSuccess) await onSuccess();   // ✅ await here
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
                <h2>Add New Product</h2>
                <form onSubmit={handleSubmit}>
                    <div className="form-group">
                        <label>Item Name</label>
                        <input
                            placeholder="Enter Item Name"
                            value={itemName}
                            onChange={(e) => setItemName(e.target.value)} />
                    </div>
                    <div className="form-group">
                        <label>SKU</label>
                        <input
                            placeholder="Enter SKU"
                            value={sku}
                            onChange={(e) => setSku(e.target.value)} />
                    </div>
                    <div className="form-group">
                        <label>Category</label>
                        <input
                            placeholder="Enter Category"
                            value={category}
                            onChange={(e) => setCategory(e.target.value)} />
                    </div>
                    <div className="form-group">
                        <label>Sell Price</label>
                        <input
                            placeholder="Enter Sell Price"
                            value={sellPrice}
                            onChange={(e) => setSellPrice(e.target.value)} />
                    </div>
                    <div className="form-group">
                        <label>Cost Price</label>
                        <input
                            placeholder="Enter Cost Price"
                            value={costPrice}
                            onChange={(e) => setCostPrice(e.target.value)} />
                    </div>
                    <div className="form-group">
                        <label>Quantity</label>
                        <input
                            placeholder="Enter Quantity"
                            value={quantity}
                            onChange={(e) => setQuantity(e.target.value)} />
                    </div>
                    <button type="Submit" className="AddItemBtn">
                        {loading ? (
                            <span>
                                <span className="loader mr-2 inline-block"></span> Loading...
                            </span>
                        ) : (
                            "Add Item"
                        )}
                    </button>
                </form>
            </div>
        </div>
    );
}

export default AddProductModel;