import React, { useState, useEffect, useCallback } from "react";
import AddCustomerModal from "./CustomerButton/AddCustomer";
import DeleteCustomerModal from "./CustomerButton/DeleteCustomer";
import Modal from "react-modal";
import "../Customer/Customer.css";
import { baseUrl, handleError, apiError } from "../Common/utils";

function CustomerPage() {
    const [showBox, setShowBox] = useState(false);
    const [showDeleteBox, setShowDeleteBox] = useState(false);
    const [showEditBox, setShowEditBox] = useState(false);
    const [loading, setLoading] = useState(false);
    const [customer, setCustomer] = useState([]);
    const [selectedCustomer, setSelectedCustomer] = useState(null);
    const toogleBox = () => setShowBox(!showBox);
    const [search, setSearch] = useState('');
    const [storeId, setStoreId] = useState('');
    const [token, setToken] = useState('');

    const handleClose = () => {
        setShowBox(false);
        setShowEditBox(false);
        setShowDeleteBox(false);
        setSelectedCustomer(null);
    };
    const fetchCustomer = useCallback(async (storeId, token) => {
        setLoading(true);
        try {
            const response = await fetch(`${baseUrl}/customer/${storeId}`, {
                method: 'GET',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                }
            });

            const result = await response.json();

            if (result.success) {
                setCustomer(result.data);
            } else {
                handleError(apiError(result));
                setCustomer([]);
            }

        } catch (err) {
            console.error("Fetch error:", err);
            setCustomer([]);
        } finally {
            setLoading(false);
        }
    }, []);

    const handleKeyDown = (e) => {
        if (e.key === "Enter") {
            e.preventDefault(); // prevent form submission if inside a form
            handleSearch(search);    // call your search function
        }
    };

    const handleSearch = async (query) => {
        try {
            const response = await fetch(`${baseUrl}/customer/${storeId}/search?query=${encodeURIComponent(query)}`, {
                method: 'GET',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                }
            });
            const result = await response.json();
            if (result.success) setCustomer(result.data);
            else handleError(apiError(result));
        } catch (err) {
            handleError(err);
        }
    };

    useEffect(() => {
        setStoreId(localStorage.getItem('storeId'));
        setToken(localStorage.getItem('token'));
        if (storeId && token) fetchCustomer(storeId, token);
    }, [fetchCustomer, storeId, token]);

    const handleRowClick = (customer, action) => {
        setSelectedCustomer(customer);
        if (action === 'delete') setShowDeleteBox(true);
        if (action === 'edit') setShowEditBox(true);
    }

    return (
        <div className="main">
            <div className='actionBar'>
                <h1>Customer Database</h1>
                <input
                    className='customer-search'
                    type='text'
                    placeholder='Search Customer'
                    value={search}
                    onChange={(e) => {
                        setSearch(e.target.value);
                    }}
                    onKeyDown={handleKeyDown} />
                <button className='btnInv' type='button' onClick={toogleBox}>Add Customer</button>
            </div>
            {loading && <p className="loading-text">Loading…</p>}
            {customer.length === 0 && !loading && <p>No Customer found.</p>}
            <table className="inventory-table">
                <thead>
                    <tr>
                        <th>No.</th>
                        <th>Name</th>
                        <th>Phone Number</th>
                        <th>Driver's License</th>
                        <th>Actions</th>
                    </tr>
                </thead>
                <tbody>
                    {customer.map((item, index) => (
                        <tr key={item.id}>
                            <td>{index + 1}</td>
                            <td>{item.name}</td>
                            <td>{item.phone_number}</td>
                            <td>{item.driver_license}</td>
                            <td>
                                <button
                                    className='btn edit'
                                    type='button'
                                    onClick={() => handleRowClick(item, 'edit')}
                                >
                                    Edit
                                </button>
                                <button
                                    className='btn delete'
                                    type='button'
                                    onClick={() => handleRowClick(item, 'delete')}
                                >
                                    Delete
                                </button>
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
            <Modal
                isOpen={showBox || showEditBox}
                onRequestClose={handleClose}
                ariaHideApp={false}
                id="Add-modal"
                className="demo">
                <AddCustomerModal
                    onClose={handleClose}
                    storeId={storeId}
                    token={token}
                    onSuccess={() => fetchCustomer(storeId, token)}
                    customer={selectedCustomer} />
            </Modal>
            <DeleteCustomerModal
                show={showDeleteBox}
                onClose={handleClose}
                onSuccess={() => fetchCustomer(storeId, token)}
                customer={selectedCustomer}
                storeId={storeId}
                token={token} />
        </div>
    );
}

export default CustomerPage;