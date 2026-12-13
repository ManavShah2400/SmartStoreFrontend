import React, { useState, useEffect, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { handleError, handleSuccess, baseUrl, apiError } from "../Common/utils";

const BUSINESS_TYPES = ["Liquor Store", "Gas Store", "Grocery Store", "Convenience Store"];

const StoreInformation = ({ storeId, token, isSetup = false }) => {
    const navigate = useNavigate();
    const [loading, setLoading] = useState(false);
    const [selectedBusinessType, setSelectedBusinessType] = useState('');
    const [otherBusinessType, setOtherBusinessType] = useState("");
    const [storeName, setStoreName] = useState('');
    const [phone, setPhone] = useState('');
    const [streetAddress, setStreetAddress] = useState('');
    const [city, setCity] = useState('');
    const [zipCode, setZipCode] = useState('');
    const [state, setState] = useState('');
    const [selectedFile, setSelectedFile] = useState(null);

    const fetchStoreDetails = useCallback(async (storeIdParam) => {
        try {
            setLoading(true);
            const response = await fetch(`${baseUrl}/store/storeId/${storeIdParam}`, {
                method: 'GET',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                }
            });

            const result = await response.json();
            const store = result.data?.[0];
            if (result.success && store) {
                const type = store.business_type || '';
                const isListed = type === '' || BUSINESS_TYPES.includes(type);
                setSelectedBusinessType(isListed ? type : 'Other');
                setOtherBusinessType(isListed ? '' : type);
                setStoreName(store.business_name || '');
                setPhone(store.phone || '');
                setStreetAddress(store.address || '');
                setCity(store.city || '');
                setState(store.state || '');
                setZipCode(store.zipcode || '');
            } else {
                handleError(apiError(result));
            }
        } catch (error) {
            console.error('Error fetching store:', error);
            handleError(error);
        } finally {
            setLoading(false);
        }
    }, [token]);
    useEffect(() => {
        if (storeId && token) {
            fetchStoreDetails(storeId);
        }
    }, [storeId, token, fetchStoreDetails]);

    const handleUpload = async () => {
        // e.preventDefault();
        setLoading(true);

        if (!selectedFile) {
            handleError("Please select a file first!");
            setLoading(false);
            return;
        }
        const formData = new FormData();
        formData.append("csvContent", selectedFile);
        try {
            const response = await fetch(`${baseUrl}/invoice/sync-master-inventory/${storeId}`, {
                method: "POST",
                headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` },
                body: formData,
            });
            const result = await response.json();
            if (result.success) {
                handleSuccess(result.message);
            } else {
                handleError(apiError(result));
            }
            setSelectedFile(null); // reset file input
        } catch (error) {
            handleError("Failed to upload Master List.");
            console.error(error);
        } finally {
            setLoading(false);
        }
    };
    const handleFileChange = (event) => {
        setSelectedFile(event.target.files[0]);
    };


    const handleSubmit = async (e) => {
        e.preventDefault();
        const businessType = selectedBusinessType === 'Other' ? otherBusinessType.trim() : selectedBusinessType;
        if (!businessType || !storeName || !streetAddress || !city || !zipCode || !state) {
            return handleError('All fields except the phone number are required');
        }
        if (!token) {
            return handleError('User not authenticated. Please log in.');
        }
        setLoading(true);
        try {
            const response = await fetch(isSetup ? `${baseUrl}/store/create` : `${baseUrl}/store/storeId/${storeId}`, {
                method: isSetup ? "POST" : "PUT",
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify({
                    ...(isSetup ? { ownerId: localStorage.getItem('UserId') } : {}),
                    business_type: businessType,
                    business_name: storeName,
                    address: streetAddress,
                    city,
                    state,
                    zipcode: zipCode,
                    phone
                })
            });
            const result = await response.json();
            if (result.success) {
                handleSuccess(result.message);
                localStorage.setItem('storeName', storeName);
                if (isSetup) {
                    localStorage.setItem('storeId', result.storeId);
                    navigate('/dashboard');
                }
            } else {
                handleError(apiError(result));
            }
        } catch (err) {
            handleError(err);
        } finally {
            setLoading(false);
        }
    }

    return (
        <form onSubmit={handleSubmit}>
            {loading && <p>Loading...</p>}
            {/* Items are imported into a store, so the store has to exist first */}
            {!isSetup && <div className="master-list" style={{ background: 'transparent' }}>
                <h3>Master Inventory List</h3>
                <div>
                    <input type="file" accept=".csv" className="mb-4" onChange={handleFileChange} />
                    <button type="button" className="btnInv" onClick={handleUpload} disabled={loading} >Upload</button>
                </div>
            </div>}
            <div className="input-div">
                <label className="profile-label">Business Type</label>
                <select
                    className="inputFieldProfile"
                    value={selectedBusinessType}
                    onChange={(e) => setSelectedBusinessType(e.target.value)}
                >
                    <option value="">Select Business Type</option>
                    <option value="Liquor Store">Liquor Store</option>
                    <option value="Gas Store">Gas Store</option>
                    <option value="Grocery Store">Grocery Store</option>
                    <option value="Convenience Store">Convenience Store</option>
                    <option value="Other">Other Business</option>
                </select>
            </div>
            {selectedBusinessType === "Other" ?
                <div className="input-div">
                    <label className="profile-label">Other Business Type</label>
                    <input
                        className="inputFieldProfile"
                        placeholder="Other Business Type"
                        type="text"
                        value={otherBusinessType}
                        onChange={(e) => setOtherBusinessType(e.target.value)}/>
                </div>
                : null}
            <hr />
            <div className="input-div">
                <label className="profile-label">Store Phone</label>
                <input className="inputFieldProfile"
                    placeholder="Store Phone (Optional)"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)} />
            </div>
            <hr />
            <div className="input-div">
                <label className="profile-label">Business Name</label>
                <input className="inputFieldProfile"
                    placeholder="Business Name"
                    value={storeName}
                    onChange={(e) => setStoreName(e.target.value)} />
            </div>
            <hr />
            {/* <div className="input-div">
                <label>Operational Hours</label>
                <input className="inputFieldProfile" 
                placeholder="Hours"
                value={} />
            </div>
            <hr /> */}
            <div className="input-div">
                <label className="profile-label">Street Address</label>
                <input className="inputFieldProfile"
                    placeholder="Street Address"
                    value={streetAddress}
                    onChange={(e) => setStreetAddress(e.target.value)} />
            </div>
            <hr />
            <div className="input-div">
                <label className="profile-label">City</label>
                <input className="inputFieldProfile"
                    placeholder="City"
                    value={city}
                    onChange={(e) => setCity(e.target.value)} />
            </div>
            <hr />
            <div className="input-div">
                <label className="profile-label">State</label>
                <input className="inputFieldProfile"
                    placeholder="State"
                    value={state}
                    onChange={(e) => setState(e.target.value)} />
            </div>
            <hr />
            <div className="input-div">
                <label className="profile-label">Zip Code</label>
                <input className="inputFieldProfile"
                    placeholder="Zip Code"
                    value={zipCode}
                    onChange={(e) => setZipCode(e.target.value)} />
            </div>
            <hr />
            <div className="button-container">
                <button type="submit" className="submitButtonProfile" disabled={loading}>{isSetup ? 'Create Store' : 'Update'}</button>
            </div>
        </form>
    );
};

export default StoreInformation;
