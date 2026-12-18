import React, { useState, useEffect, useCallback, useRef } from "react";
import './Inventory.css';
import { Icons } from "../Assest/icons";
import AddProductModel from "./Buttons/AddProductModel";
import FilterProductModel from "./Buttons/FilterButton";
import EditButtonModal from "./Buttons/EditBUtton";
import { handleError, baseUrl, downloadCsv, money } from "../Common/utils";
import { useLocation, useNavigate } from "react-router-dom";
import Modal from "react-modal";
import DeleteTaskModal from "../Task/DeleteTaskModal";

const { Search, Filter, Add, Left, Right } = Icons;

function Inventory() {
    const [showBox, setShowBox] = useState(false);
    const [showFilter, setShowFilter] = useState(false);
    const [showEdit, setShowEdit] = useState(false);
    const [showDelete, setShowDelete] = useState(false);
    const [inventory, setInventory] = useState([]);
    const [page, setPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);
    const limit = 10;
    const [loading, setLoading] = useState(false);
    const [storeId, setStoreId] = useState(null);
    const [selectedItem, setSelectedItem] = useState(null);
    const [search, setSearch] = useState('');
    const [token, setToken] = useState(null);
    // Search and filter results come back as one unpaged list
    const [isFiltered, setIsFiltered] = useState(false);
    const location = useLocation();
    const navigate = useNavigate();
    const queryParams = new URLSearchParams(location.search);
    const filter = queryParams.get("filter");
    // The top bar search sends people here with ?q=; then the first load is that search
    const initialQuery = queryParams.get("q");
    const skipFirstLoad = useRef(!!initialQuery);

    // Fetch inventory
    const fetchInventory = useCallback(async (storeIdParam, pageNumber) => {
        try {
            if (!storeIdParam) return null;
            setLoading(true);
            const response = await fetch(
                filter === "low-stock" ? `${baseUrl}/inventory/get/low-stock/${storeIdParam}?limit=${limit}&page=${pageNumber}`
                    : `${baseUrl}/inventory/get/${storeIdParam}?limit=${limit}&page=${pageNumber}`, {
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
                const pages = Math.max(result.pagination.totalPages, 1);
                setTotalPages(pages);
                setIsFiltered(false);
                // Deleting the last item of a page leaves that page empty
                if (pageNumber > pages) setPage(pages);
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
    }, [token, filter]);

    const fetchInventorySearch = async (query, storeIdParam) => {
        if (!query.trim()) return fetchInventory(storeIdParam, page);
        setLoading(true);
        try {
            const response = await fetch(`${baseUrl}/inventory/${storeIdParam}/search?query=${encodeURIComponent(query)}`, {
                method: 'GET',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                }
            });
            const result = await response.json();
            const { message, success } = result;
            if (success) {
                setInventory(result.data);
            } else {
                // 404 only means nothing matched
                if (response.status !== 404) handleError(message);
                setInventory([]);
            }
            setIsFiltered(true);
        } catch (err) {
            console.log("Error: ", err.message);
            handleError(err.message);
        } finally {
            setLoading(false);
        }
    }

    const fetchInventoryFilter = async (filters, storeIdParam) => {
        if (!storeIdParam || !filters) return null;
        setLoading(true);
        const params = new URLSearchParams();
        if (filters.sku) params.append("sku", filters.sku);
        if (filters.category) params.append("category", filters.category);
        if (filters.status) params.append("status", filters.status);
        if (filters.minStock !== undefined) params.append("minStock", filters.minStock);
        if (filters.maxStock !== undefined) params.append("maxStock", filters.maxStock);
        if (filters.minPrice !== undefined) params.append("minPrice", filters.minPrice);
        if (filters.maxPrice !== undefined) params.append("maxPrice", filters.maxPrice);
        if (!params.toString()) {
            // An empty filter goes back to the full list
            return fetchInventory(storeIdParam, page);
        }
        try {
            const response = await fetch(`${baseUrl}/inventory/${storeIdParam}/filter?${params.toString()}`, {
                method: 'GET',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                }
            });
            const result = await response.json();
            const { message, success } = result;
            if (success) {
                setInventory(result.data);
            } else {
                // 404 only means nothing matched
                if (response.status !== 404) handleError(message);
                setInventory([]);
            }
            setIsFiltered(true);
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
        if (!storeId || !token) return;
        if (skipFirstLoad.current) { skipFirstLoad.current = false; return; }
        fetchInventory(storeId, page);
    }, [storeId, token, fetchInventory, page]);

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
    // Export everything (or just the search/filter result when one is shown)
    const handleExport = async () => {
        let rows = inventory;
        if (!isFiltered) {
            try {
                const response = await fetch(`${baseUrl}/inventory/get/${storeId}?limit=100000&page=1`, {
                    headers: { 'Authorization': `Bearer ${token}` }
                });
                const result = await response.json();
                if (!result.success) return handleError(result.message);
                rows = result.data;
            } catch (err) {
                return handleError(err.message);
            }
        }
        if (!rows.length) return handleError('There is no inventory to export yet.');
        downloadCsv(`inventory-${new Date().toISOString().slice(0, 10)}.csv`, [
            ['Item name', 'SKU / UPC', 'Category', 'Cost price', 'Sell price', 'Quantity', 'Low-stock alert at', 'Status'],
            ...rows.map((i) => [i.store_item_name, i.store_item_sku, i.category, i.cost_price, i.sell_price, i.quantity, i.threshold, i.status]),
        ]);
    };

    useEffect(() => {
        if (initialQuery && storeId && token) {
            setSearch(initialQuery);
            fetchInventorySearch(initialQuery, storeId);
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [initialQuery, storeId, token]);

    const handleKeyDown = (e) => {
        if (e.key === 'Enter') {
            e.preventDefault();
            fetchInventorySearch(search, storeId);
        }
    }
    return (
        <div className="main">
            <div className="actionBar">
                <h1>Inventory</h1>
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
                <Modal
                    isOpen={showFilter}
                    onRequestClose={handleClose}
                    ariaHideApp={false}
                    id="filter-modal"
                    className="demo">
                    <FilterProductModel
                        onClose={handleClose}
                        onSuccess={(filters) => fetchInventoryFilter(filters, storeId)} />
                </Modal>
                {/* Add */}
                <button type="button" className="btnInv" onClick={toogleBox}>
                    Add Item <Add className="iconAction" />
                </button>
                {/* Add Modal */}
                <Modal
                    isOpen={showBox}
                    onRequestClose={handleClose}
                    ariaHideApp={false}
                    id="Add-modal"
                    className="demo">
                    <AddProductModel
                        onClose={handleClose}
                        onSuccess={() => fetchInventory(storeId, page)}
                        storeId={storeId} />
                </Modal>

                {/* Scan Invoice reads CSV files and adds the items to inventory */}
                <button type="button" className="btnInv" onClick={() => navigate('/MyStore/ScanInvoice')}>Import CSV</button>
                <button type="button" className="btnInv" onClick={handleExport}>Export</button>
            </div>
            <ul>
                <li>
                    <span className="legend-color" style={{ background: '#FFD9E0' }}></span>
                    No low-stock alert level set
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
                    {inventory.map((item, index) => {
                        return (

                            <tr key={item.id} >
                                <td>{(isFiltered ? 0 : (page - 1) * limit) + (index + 1)}</td>
                                <td style={{
                                    background:
                                        item.threshold != null
                                            ? "transparent"
                                            : "#FFD9E0"
                                }}>{item.store_item_name}</td>
                                <td>{item.store_item_sku}</td>
                                <td>{item.category}</td>
                                <td>{money(item.sell_price)}</td>
                                <td>{item.quantity}</td>
                                <td>
                                    <span className={getStatusClass(item.status)}>{item.status}</span>
                                </td>
                                <td>
                                    <button className="btn edit" onClick={() => handleEdit(item)}>Edit</button>
                                    <button className="btn delete" onClick={() => handleDelete(item)}>Delete</button>
                                </td>
                            </tr>
                        )
                    }
                    )}
                    <Modal
                        isOpen={showEdit}
                        onRequestClose={handleClose}
                        ariaHideApp={false}
                        id="edit-modal"
                        className="demo">
                        <EditButtonModal
                            onClose={handleClose}
                            storeId={storeId}
                            onSuccess={() => fetchInventory(storeId, page)}
                            item={selectedItem}
                        />
                    </Modal>
                    <Modal
                        isOpen={showDelete}
                        onRequestClose={handleClose}
                        ariaHideApp={false}
                        id="delete-modal"
                        className="demo">
                        <DeleteTaskModal
                            path={"Inventory"}
                            onClose={handleClose}
                            onSuccess={() => fetchInventory(storeId, page)}
                            item={selectedItem}
                            storeId={storeId}
                        />
                    </Modal>
                </tbody>
            </table>
            {(!isFiltered && totalPages > 1 ?
                    <div className="pagination">
                        <button onClick={() => setPage((prev) => Math.max(prev - 1, 1))}
                            disabled={page === 1 || loading}
                            className="limit-button" >
                            <Left /> Previous
                        </button>
                        <span>
                            Page {page} of {totalPages}
                        </span>
                        <button
                            onClick={() => setPage((prev) => Math.min(prev + 1, totalPages))}
                            disabled={page === totalPages || loading}
                            className="limit-button">
                            Next <Right />
                        </button>
                    </div>
                    : null)}
        </div>
    );
}

export default Inventory;
