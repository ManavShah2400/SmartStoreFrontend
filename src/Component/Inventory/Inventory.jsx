import React, { useState, useEffect } from "react";
import './Inventory.css';
import { Icons } from "../Assest/icons";
import AddProductModel from "./Buttons/AddProductModel";
import FilterProductModel from "./Buttons/FilterButton";
import EditButtonModal from "./Buttons/EditBUtton";
import DeleteButtonModal from "./Buttons/DeleteButton";

const { Search, Filter, Add } = Icons;

function Inventory() {
    const [showBox, setShowBox] = useState(false);
    const [showFilter, setShowFilter] = useState(false);
    const [showEdit, setShowEdit] = useState(false);
    const [showDelete, setShowDelete] = useState(false);
    const [inventory, setInventory] = useState([]);
    const [loading, setLoading] = useState(false);
    const [storeId, setStoreId] = useState(null);
    const [selectedItem, setSelectedItem] = useState(null);

    // Fetch inventory
    const fetchInventory = async (storeIdParam) => {
        setLoading(true);
        const token = localStorage.getItem('token');
        if (!storeIdParam) return null;
        try {
            setLoading(true);
            const response = await fetch(`http://localhost:8080/inventory/store/${storeIdParam}`, {
                method: 'GET',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                }
            });

            const result = await response.json();

            if (response.ok) {
                setInventory(result.data);
                console.log("Inventory fetched:", result.data);
            } else {
                console.error("Error fetching inventory:", result.message);
                setInventory([]);
            }

        } catch (err) {
            console.error("Fetch error:", err);
            setInventory([]);
        } finally {
            setLoading(false);
        }
    };

    // On component load, set storeId from localStorage
    useEffect(() => {
        const savedStoreId = localStorage.getItem('storeId');
        setStoreId(savedStoreId);
    }, []);

    // Whenever storeId updates, fetch inventory
    useEffect(() => {
        if (storeId) {
            fetchInventory(storeId);
        }
    }, [storeId]);

    const handleFilter = () => setShowFilter(true);
    const toogleBox = () => setShowBox(true);
    const handleEdit = (item) => {
        setSelectedItem(item);
        setShowEdit(true);
    };
    const handleDelete = (item) => {
        setSelectedItem(item);
        setShowDelete(true);
    }
    const handleClose = () => {
        setShowBox(false);
        setShowFilter(false);
        setShowEdit(false);
        setShowDelete(false);
        setSelectedItem(null);
    };

    const getStatusClass = (status) => {
        if (status === "In Stock") return "status in-stock";
        if (status === "Low Stock") return "status low-stock";
        if (status === "Out of Stock") return "status out-stock";
        return "status";
    };

    return (
        <div className="main">
            <div className="actionBar">
                <h1>Inventory Page</h1>
                <div className='searchInv'>
                    <Search className='searchInv-icon' />
                    <input type='text' placeholder='Search by Name' className='searchInv-text' />
                </div>
                <button type="button" className="filterButton" onClick={handleFilter}>
                    Filter <Filter className="iconAction" />
                </button>
                <FilterProductModel show={showFilter} onclose={handleClose} />
                <button type="button" className="addButton" onClick={toogleBox}>
                    Add Item <Add className="iconAction" />
                </button>
                <AddProductModel
                    show={showBox}
                    onClose={handleClose}
                    onSuccess={() => fetchInventory(storeId)}
                    storeId={storeId} />
                <button type="button" className="addButton" onClick={toogleBox}>Import CSV</button>
                <button type="button" className="addButton" onClick={toogleBox}>Export</button>
            </div>

            {loading && <p>Loading...</p>}
            {inventory.length === 0 && !loading && <p>No inventory found.</p>}
            <table className="inventory-table">
                <thead>
                    <tr>
                        <th>Item Name</th>
                        <th>SKU</th>
                        <th>Category</th>
                        <th>Price</th>
                        <th>Stock</th>
                        <th>Status</th>
                        <th>Action</th>
                    </tr>
                </thead>
                <tbody>
                    {inventory.map(item => (
                        <tr key={item._id}>
                            <td>{item.itemName}</td>
                            <td>{item.sku}</td>
                            <td>{item.category}</td>
                            <td>${item.price.toFixed(2)}</td>
                            <td>{item.stock}</td>
                            <td>
                                <span className={getStatusClass(item.status)}>{item.status}</span>
                            </td>
                            <td>
                                <button className="btn edit" onClick={() => handleEdit(item)}>Edit</button>

                                <button className="btn delete" onClick={() => handleDelete(item)}>Delete</button>
                            </td>
                        </tr>
                    ))}
                    {selectedItem && (
                        <EditButtonModal
                            show={showEdit}
                            onClose={handleClose}
                            onSuccess={() => fetchInventory(storeId)}
                            item={selectedItem}
                        />
                    )}
                    {selectedItem && (
                        <DeleteButtonModal
                            show={showDelete}
                            onClose={handleClose}
                            onSuccess={() => fetchInventory(storeId)}
                            item={selectedItem}
                        />
                    )}
                </tbody>
            </table>
        </div>
    );
}

export default Inventory;
