import React, { useState } from "react";

const FilterProductModel = ({onClose, onSuccess }) => {
    const [category, setCategory] = useState('');
    const [sku, setSku] = useState('');
    const [minStock, setMinStock] = useState('');
    const [maxStock, setMaxStock] = useState('');
    const [status, setStatus] = useState('');
    const [minPrice, setMinPrice] = useState('');
    const [maxPrice, setMaxPrice] = useState('');
    const handleSubmit = (e) => {
        e.preventDefault();
        // console.log('On Filter Submit');
        //Build filter object
        const filters = {
            sku,
            category,
            status,
            minPrice: minPrice ? Number(minPrice) : undefined,
            maxPrice: maxPrice ? Number(maxPrice) : undefined,
            minStock: minStock ? Number(minStock) : undefined,
            maxStock: maxStock ? Number(maxStock) : undefined,
        }

        onSuccess(filters);
        onClose();
    }

    return (
        <div>
            <h2>Filter Search</h2>
            <form onSubmit={handleSubmit}>
                <div className="invoice-modal">
                <div className="modalField">
                        <label>Sku</label>
                        <input type="text"
                            placeholder="Enter Sku"
                            value={sku}
                            onChange={(e) => setSku(e.target.value)}
                        />
                    </div>
                    <div className="modalField">
                        <label>Category</label>
                        <input type="text"
                            placeholder="Enter Category"
                            value={category}
                            onChange={(e) => setCategory(e.target.value)}
                        />
                    </div>
                    <div className="modalField">
                        <label>Stock</label>
                        <div className="stock-range">
                            <input type="number"
                                placeholder="Min Qty"
                                value={minStock}
                                onChange={(e) => setMinStock(e.target.value)}
                            />
                            <span>to</span>
                            <input type="number"
                                placeholder="Max Qty"
                                value={maxStock}
                                onChange={(e) => setMaxStock(e.target.value)}
                            />
                        </div>
                    </div>
                    <div className="modalField">
                        <label>Status</label>
                        <select className="form-group-select"
                            value={status}
                            onChange={(e) => setStatus(e.target.value)}>
                            <option value="">Select Status</option>
                            <option value="In Stock">In Stock</option>
                            <option value="Low Stock">Low Stock</option>
                            <option value="Out of Stock">Out of Stock</option>
                            <option value="Discontinued">Discontinued</option>
                        </select>
                    </div>
                    <div className="modalField">
                        <label>Price</label>
                        <div className="stock-range">
                            <input type="number"
                                placeholder="Min Price"
                                value={minPrice}
                                onChange={(e) => setMinPrice(e.target.value)}
                            />
                            <span>to</span>
                            <input type="number"
                                placeholder="Max Price"
                                value={maxPrice}
                                onChange={(e) => setMaxPrice(e.target.value)}
                            />
                        </div>
                    </div>
                </div>
                <button type="Submit">Filter Item</button>
                <button onClick={onClose} type="button" className="btn-secondary">Cancel</button>
            </form>
        </div>
    );
}

export default FilterProductModel;