import React, { useState, useEffect, useCallback } from "react";
import './Inventory.css';
import { Icons } from "../Assest/icons";
import AddProductModel from "./Buttons/AddProductModel";
import FilterProductModel from "./Buttons/FilterButton";
import EditButtonModal from "./Buttons/EditBUtton";
import DeleteButtonModal from "./Buttons/DeleteButton";
import { handleError, handleSuccess } from "../Common/utils";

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
    const [search, setSearch] = useState('');
    const [token, setToken] = useState(null);

    // Fetch inventory
    const fetchInventory = useCallback(async (storeIdParam) => {
        setLoading(true);
        if (!storeIdParam) return null;
        try {
            const response = await fetch(`http://localhost:8080/inventory/store/${storeIdParam}`, {
                method: 'GET',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                }
            });
            const result = await response.json();
            const { success } = result;
            if (success) {
                setInventory(result.data);
                console.log("threshold: ", result.data[6].threshold);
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
    }, [token]);

    const fetchInventorySearch = async (query, storeIdParam) => {
        setLoading(true);
        try {
            const response = await fetch(`http://localhost:8080/inventory/${storeIdParam}/search?query=${query}`, {
                method: 'GET',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                }
            });
            const result = await response.json();
            const { message, success } = result;
            if (success) {
                handleSuccess(message);
                setInventory(result.data);
                console.log("Inventory fetched:", result.data);
            } else {
                console.error("Error fetching inventory:", result.message);
                setInventory([]);
            }
        } catch (err) {
            console.log("Error: ", err.message);
            handleError(err.message);
        } finally {
            setLoading(false);
        }
    }

    const fetchInventoryFilter = async (filters, storeIdParam) => {
        setLoading(true);
        if (!storeIdParam || !filters) return null;
        const params = new URLSearchParams();
        if (filters.category) params.append("category", filters.category);
        if (filters.status) params.append("status", filters.status);
        if (filters.minStock) params.append("minStock", filters.minStock);
        if (filters.maxStock) params.append("maxStock", filters.maxStock);
        if (filters.minPrice) params.append("minPrice", filters.minPrice);
        if (filters.maxPrice) params.append("maxPrice", filters.maxPrice);
        try {
            const response = await fetch(`http://localhost:8080/inventory/${storeIdParam}/filter?${params.toString()}`, {
                method: 'GET',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                }
            });
            const result = await response.json();
            const { message, success } = result;
            if (success) {
                handleSuccess(message);
                setInventory(result.data);
                console.log("Inventory fetched:", result.data);
            } else {
                console.error("Error fetching inventory:", result.message);
                setInventory([]);
            }
        } catch (err) {
            console.log("Error: ", err.message);
            handleError(err.message);
        } finally {
            setLoading(false);
        }
    }

    // On component load, set storeId from localStorage
    useEffect(() => {
        const savedStoreId = localStorage.getItem('storeId');
        setToken(localStorage.getItem('token'));
        setStoreId(savedStoreId);
    }, []);

    // Whenever storeId updates, fetch inventory
    useEffect(() => {
        if (storeId && token) fetchInventory(storeId);
    }, [storeId, token, fetchInventory]);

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
    const handleKeyDown = (e) => {
        if (e.key === 'Enter') {
            e.preventDefault();
            fetchInventorySearch(search, storeId);
        }
    }
    return (
        <div className="main">
            <div className="actionBar">
                <h1>Inventory Page</h1>
                {/* Search */}
                <div className='searchInv'>
                    <Search className='searchInv-icon' />
                    <input
                        type='text'
                        placeholder='Search by Name'
                        className='searchInv-text'
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        onKeyDown={handleKeyDown}
                    />
                </div>
                {/* Filter */}
                <button type="button" className="btnInv" onClick={handleFilter}>
                    Filter <Filter className="iconAction" />
                </button>
                <FilterProductModel
                    show={showFilter}
                    onclose={handleClose}
                    onSuccess={(filters) => fetchInventoryFilter(filters, storeId)} />
                {/* Add */}
                <button type="button" className="btnInv" onClick={toogleBox}>
                    Add Item <Add className="iconAction" />
                </button>
                {/* Add Modal */}
                <AddProductModel
                    show={showBox}
                    onClose={handleClose}
                    onSuccess={() => fetchInventory(storeId)}
                    storeId={storeId} />
                <button type="button" className="btnInv">Import CSV</button>
                <button type="button" className="btnInv">Export</button>
            </div>
            <ul>
                <li>
                    <span className="legend-color" style={{ background: '#FFD9E0' }}></span>
                    Threshold is missing
                </li>
                <li>
                    <span className="legend-color" style={{ background: '#f75353' }} />
                    Low stock
                </li>
            </ul>
            {loading && <p>Loading...</p>}
            {/* Inventory table */}
            {inventory.length === 0 && !loading && <p>No inventory found.</p>}
            <table className="inventory-table">
                <thead>
                    <tr>
                        <th>No.</th>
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
                    {inventory.map((item, index) => (
                        <tr key={item._id} >
                            <td>{index + 1}</td>
                            <td style={{
                                background:
                                    item.threshold != null
                                        ? Number(item.stock) <= Number(item.threshold)
                                            ? "#f75353"
                                            : "transparent"
                                        : "#FFD9E0"
                            }}>{item.itemName}</td>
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
