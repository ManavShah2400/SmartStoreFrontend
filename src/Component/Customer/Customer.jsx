import React, { useState, useEffect, useCallback } from "react";
import AddCustomerModal from "./CustomerButton/AddCustomer";
import DeleteCustomerModal from "./CustomerButton/DeleteCustomer";
import Modal from "react-modal";
import "../Customer/Customer.css";
import { baseUrl } from "../Common/utils";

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
            const response = await fetch(`${baseUrl}/customer/getCustomer/${storeId}`, {
                method: 'GET',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                }
            });

            const result = await response.json();

            if (response.ok) {
                setCustomer(result.data);
                console.log("Customer fetched:", result.data);
            } else {
                console.error("Error fetching customer:", result.message);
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
        const response = await fetch(`${baseUrl}/customer/search/${storeId}?query=${query}`, {
            method: 'GET',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            }
        });
        const result = await response.json();
        if (result.success) {
            setCustomer(result.data); // update your table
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
        <div className="mainCustomer">
            <div className='titleCustomer'>
                <h1>Customer Database</h1>
                <input
                    className='search'
                    type='text'
                    placeholder='Search Customer'
                    value={search}
                    onChange={(e) => {
                        setSearch(e.target.value);
                    }}
                    onKeyDown={handleKeyDown} />
                <button className='add btn' type='button' onClick={toogleBox}>Add Customer</button>
            </div>
            {loading && <p>Loading...</p>}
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
                        <tr key={item._id}>
                            <td>{index + 1}</td>
                            <td>{item.name}</td>
                            <td>{item.phoneNumber}</td>
                            <td>{item.driverLicense}</td>
                            <td>
                                <button
                                    className='edit btnCustomer'
                                    type='button'
                                    onClick={() => handleRowClick(item, 'edit')}
                                >
                                    Edit
                                </button>
                                <button
                                    className='del btnCustomer'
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
            {/* <AddCustomerModal
                show={showBox || showEditBox}
                onClose={handleClose}
                storeId={storeId}
                onSuccess={fetchCustomer}
                customer={selectedCustomer} /> */}
        </div>
    );
}

export default CustomerPage;