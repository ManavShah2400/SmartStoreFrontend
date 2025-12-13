import React, { useState } from "react";
import { handleError } from "../Common/utils";

const AddItem = ({ onClose, onSuccess }) => {
    const [isLoading, setLoading] = useState(false);
    const [form, setForm] = useState({
        vendorId: '',
        itemName: '',
        unitPrice: 0,
        size: '',
    });
    // console.log(items);
    const handleSubmit = (e) => {
        e.preventDefault();
        setLoading(true);
        try {
            if (Object.values(form).some(v => v === "")) {
                return handleError("All fields are required");
            }
            const newItem = {
                'Vendor Item Id': form.vendorId,
                'Item Name': form.itemName,
                'Unit Price': form.unitPrice,
                'Size': form.size
            }
            console.log(newItem);
            if (onSuccess) onSuccess(newItem);
        } catch (err) {
            console.log('Error:', err);
            handleError(err);
        } finally {
            setLoading(false);
        }
    }

    const handleChange = e => setForm({ ...form, [e.target.name]: e.target.value });
    return (
        <div>
            <h2>Add Item</h2>
            <form onSubmit={handleSubmit}>
                <div className="modalField">
                    <label>Vendor Id:</label>
                    <input type="text"
                        placeholder="Vendor Id"
                        name="vendorId"
                        value={form.vendorId}
                        onChange={handleChange} />
                </div>
                <div className="modalField">
                    <label>Item Name:</label>
                    <input type="text"
                        placeholder="Item Name"
                        name="itemName"
                        value={form.itemName}
                        onChange={handleChange} />
                </div>
                <div className="modalField">
                    <label>Unit Price ($) :</label>
                    <input type="number"
                        placeholder="Unit Price ($)"
                        name="unitPrice"
                        value={form.unitPrice}
                        onChange={handleChange} />
                </div>
                <div className="modalField">
                    <label>Size:</label>
                    <input type="text"
                        placeholder="Size/Pack"
                        name="size"
                        value={form.size}
                        onChange={handleChange} />
                </div>
                <button type="submit" disabled={isLoading}>{isLoading ? 'Loading...' : 'Add Item'}</button>
                <button type="button" onClick={onClose}>Cancel</button>
            </form>
        </div>
    )
}

export default AddItem;