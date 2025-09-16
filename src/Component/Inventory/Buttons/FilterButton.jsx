import React, { useState } from "react";

const FilterProductModel = ({ show, onclose, onSuccess }) => {
    const [category, setCategory] = useState('');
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
            category,
            status,
            minPrice: minPrice ? Number(minPrice) : undefined,
            maxPrice: maxPrice ? Number(maxPrice) : undefined,
            minStock: minStock ? Number(minStock) : undefined,
            maxStock: maxStock ? Number(maxStock) : undefined,
        }

        onSuccess(filters);
        onclose();
    }
    if (!show) return null;
    
    return (
        <>
            <div className="modal-overlay">
                <div className="modal">
                    <button onClick={onclose} type="button" className="close-btn">X</button>
                    <h2>Filter Search</h2>
                    <form onSubmit={handleSubmit}>
                        <div className="form-group">
                            <label>Category</label>
                            <input type="text"
                                placeholder="Enter Category"
                                value={category}
                                onChange={(e) => setCategory(e.target.value)}
                            />
                        </div>
                        <div className="form-group">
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
                        <div className="form-group">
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
                        <div className="form-group">
                            <label>Price</label>
                            <div className="stock-range">
                                <input type="number"
                                    placeholder="Min Price"
                                    value={minPrice}
                                    onChange={(e) => setMinPrice(e.target.value)}
                                />
                                <span>to</span>
                                <input type="number"
                                    placeholder="Max Qty"
                                    value={maxPrice}
                                    onChange={(e) => setMaxPrice(e.target.value)}
                                />
                            </div>
                        </div>
                        <button type="Submit" className="FilterItemBtn">Filter Item</button>
                    </form>
                </div>
            </div>
        </>
    );
}

export default FilterProductModel;