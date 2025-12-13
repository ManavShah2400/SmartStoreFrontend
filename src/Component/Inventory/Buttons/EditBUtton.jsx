import React, { useEffect, useState } from "react";
import './AddButton.css'
import { handleError, handleSuccess, baseUrl } from "../../Common/utils";

const EditButtonModal = ({ onClose, onSuccess, item, storeId }) => {
    const [loading, setLoading] = useState(false);
    const [form, setForm] = useState({
        itemName: '',
        sellPrice: '',
        quantity: '',
        threshold: ''
    });
    const handleChange = (e) => {
        const { name, value } = e.target;
        setForm({ ...form, [name]: value });
    };
    useEffect(() => {
        if (item) {
            setForm({
                itemName: item.itemName || '',
                sellPrice: item.price || '',
                quantity: item.stock || '',
                threshold: item.threshold || ''
            })
        } else if (!item) {
            setForm({
                itemName: '',
                sellPrice: '',
                quantity: '',
                threshold: ''
            });
        }
    }, [item])

    const handleSubmit = async (e) => {
        setLoading(true);
        e.preventDefault();
        console.log('Tried to edit an item.')
        if (!form.itemName || !form.sellPrice || !form.quantity) {
            return handleError("All fields are required")
        } try {
            //Change url before hosting
            console.log('item', item._id);
            const token = localStorage.getItem('token');
            const url = `${baseUrl}/inventory/edit/${storeId}/${item._id}`;

            const response = await fetch(url, {
                method: "PUT",
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify({
                    itemName: form.itemName,
                    price: form.sellPrice,
                    stock: form.quantity,
                    threshold: form.threshold
                })
            });
            const result = await response.json();
            const { message, success } = result;
            if (success) {
                handleSuccess(message);
                if (onSuccess) await onSuccess();
                setForm({
                    itemName: '',
                    sellPrice: '',
                    quantity: '',
                    threshold: ''
                });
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
            <h2>Edit Product</h2>
            <form onSubmit={handleSubmit}>
                <div className="invoice-modal">
                    <div className="modalField">
                        <label>Item Name</label>
                        <input
                            placeholder="Enter Item Name"
                            name="itemName"
                            value={form.itemName}
                            onChange={handleChange} />
                    </div>
                    <div className="modalField">
                        <label>Sell Price</label>
                        <input
                            placeholder="Enter Sell Price"
                            name="sellPrice"
                            value={form.sellPrice}
                            onChange={handleChange} />
                    </div>
                    <div className="modalField">
                        <label>Quantity</label>
                        <input
                            placeholder="Enter Quantity"
                            name="quantity"
                            value={form.quantity}
                            onChange={handleChange} />
                    </div>
                    <div className="modalField">
                        <label>Minimum Stock</label>
                        <input
                            placeholder="Enter threshold"
                            name="threshold"
                            value={form.threshold}
                            onChange={handleChange} />
                    </div>
                </div>
                <button type="Submit">
                    {loading ? (
                        <span>
                            <span className="loader mr-2 inline-block"></span> Loading...
                        </span>
                    ) : (
                        "Edit Item"
                    )}
                </button>
                <button onClick={onClose} type="button">Cancel</button>
            </form>
        </div>
    );
}

export default EditButtonModal;