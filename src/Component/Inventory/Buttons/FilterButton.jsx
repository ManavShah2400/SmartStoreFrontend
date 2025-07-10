import React from "react";

const FilterProductModel = ({ show, onclose }) => {
    if (!show) {
        return null;
    }
    const handleSubmit = (e) => {
        e.preventDefault();
        console.log('On Filter Submit');

    }

    return (
        <>
            <div className="modal-overlay">
                <div className="modal">
                    <button onClick={onclose} type="button" className="close-btn">X</button>
                    <h2>Filter Search</h2>
                    <form onSubmit={handleSubmit}>
                        <div className="form-group">
                            <label>Category</label>
                            <input type="text" placeholder="Enter Category" />
                        </div>
                        <div className="form-group">
                            <label>Stock</label>
                            <div className="stock-range">
                                <input type="number" placeholder="Min Qty" />
                                <span>to</span>
                                <input type="number" placeholder="Max Qty" />
                            </div>
                        </div>
                        <div className="form-group">
                            <label>Status</label>
                            <select className="form-group-select">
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
                                <input type="number" placeholder="Min Price" />
                                <span>to</span>
                                <input type="number" placeholder="Max Qty" />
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