import React, { useState } from "react";
import './AddButton.css'
import { handleError, handleSuccess, baseUrl } from "../../Common/utils";

function AddProductModel({ onClose, onSuccess, storeId }) {
    const [loading, setLoading] = useState(false);
    const [itemName, setItemName] = useState('');
    const [sku, setSku] = useState('');
    const [category, setCategory] = useState('');
    const [sellPrice, setSellPrice] = useState('');
    const [costPrice, setCostPrice] = useState('');
    const [quantity, setQuantity] = useState('');
    const [threshold, setThreshold] = useState('');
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
            const url = `${baseUrl}/inventory/add`;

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
                    status: 'In Stock',
                    threshold: threshold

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
        <div>
            <h2>Add New Product</h2>
            <form onSubmit={handleSubmit}>
                <div className="invoice-modal">
                    <div className="modalField">
                        <label>Item Name</label>
                        <input
                            placeholder="Enter Item Name"
                            value={itemName}
                            onChange={(e) => setItemName(e.target.value)} />
                    </div>
                    <div className="modalField">
                        <label>SKU</label>
                        <input
                            placeholder="Enter SKU"
                            value={sku}
                            onChange={(e) => setSku(e.target.value)} />
                    </div>
                    <div className="modalField">
                        <label>Category</label>
                        <input
                            placeholder="Enter Category"
                            value={category}
                            onChange={(e) => setCategory(e.target.value)} />
                    </div>
                    <div className="modalField">
                        <label>Sell Price</label>
                        <input
                            placeholder="Enter Sell Price"
                            value={sellPrice}
                            onChange={(e) => setSellPrice(e.target.value)} />
                    </div>
                    <div className="modalField">
                        <label>Cost Price</label>
                        <input
                            placeholder="Enter Cost Price"
                            value={costPrice}
                            onChange={(e) => setCostPrice(e.target.value)} />
                    </div>
                    <div className="modalField">
                        <label>Quantity</label>
                        <input
                            placeholder="Enter Quantity"
                            value={quantity}
                            onChange={(e) => setQuantity(e.target.value)} />
                    </div>
                    <div className="modalField">
                        <label>Minimum Stock</label>
                        <input
                            placeholder="Enter threshold"
                            value={threshold}
                            onChange={(e) => setThreshold(e.target.value)} />
                    </div>
                </div>
                <button type="Submit">
                    {loading ? (
                        <span>
                            <span className="loader mr-2 inline-block"></span> Loading...
                        </span>
                    ) : (
                        "Add Item"
                    )}
                </button>
                <button onClick={onClose} type="button">Cancel</button>
            </form>
        </div>
    );
}

export default AddProductModel;