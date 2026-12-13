import React, { useState, useEffect, useCallback } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { handleError, handleSuccess, baseUrl } from "../Common/utils";

const StoreInformation = ({ storeId, token }) => {
    const navigate = useNavigate();
    const [loading, setLoading] = useState(false);
    const [businessType, setBusinessType] = useState("");
    const [selectedBusinessType, setSelectedBusinessType] = useState('');
    const [ownerEmail, setOwnerEmail] = useState('');
    const [storeName, setStoreName] = useState('');
    const [streetAddress, setStreetAddress] = useState('');
    const [city, setCity] = useState('');
    const [zipCode, setZipCode] = useState('');
    const [state, setState] = useState('');
    const [getmasterList, setMasterList] = useState(false);
    const [Country, setCountry] = useState('United States of America');
    const location = useLocation();
    const [selectedFile, setSelectedFile] = useState(null);

    const getButtonText = () => {
        if (location.pathname === '/signup/store-setup') {
            return 'Create Store';
        } else if (location.pathname === '/Sidebar/store-settings') {
            return 'Update'
        }
    }
    const fetchStoreDetails = useCallback(async (storeIdParam) => {
        // console.log(storeIdParam);
        // console.log('Using token:', token);
        if (!storeIdParam) return null;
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
            if (result.success) {
                console.log(result.data.masterList);
                console.log(result.data.businessType);
                setOwnerEmail(result.data.ownerId.email);
                setBusinessType(result.data.businessType);
                setStoreName(result.data.businessName);
                setStreetAddress(result.data.streetAddress);
                setCity(result.data.city);
                setState(result.data.state);
                setZipCode(result.data.zipCode);
                setCountry(result.data.country);
                setMasterList(result.data.masterList);
                console.log('after', getmasterList);
            } else {
                // setTypes([]); // ← important fallback
            }
        } catch (error) {
            console.error('Error fetching staff:', error);
            // setTypes([]); // ← important fallback on network failure too
        } finally {
            setLoading(false);
        }
    }, [getmasterList, token]);
    useEffect(() => {
        if (storeId) {
            fetchStoreDetails(storeId);
        }
    }, [storeId, fetchStoreDetails]);

    //${baseUrl}/store/684dfb4209a14521f8842736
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
                body: formData,
            });
            const result = await response.json();
            console.log(result);
            if (result.success) {
                handleSuccess('File Uploaded successfully');
            } else {
                handleError("Invalid data received from server.");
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
        navigate('/Sidebar/store-settings');
        if (!ownerEmail) {
            console.log("owner email");
        }
        console.log(ownerEmail, businessType, storeName, streetAddress, city, zipCode, state, Country);
        if (!businessType || !ownerEmail || !storeName || !streetAddress || !city || !zipCode || !state || !Country) {
            console.log(ownerEmail, businessType, storeName, streetAddress, city, zipCode, state, Country);
            return handleError('Marked Fields are required');
        }

        if (!token) {
            return handleError('User not authenticated. Please log in.');
        }
        let response;
        if (location.pathname === '/Signup/store-setup') {
            const url = `${baseUrl}/store/create-store`
            response = await fetch(url, {
                method: "POST",
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify({
                    owner_email: ownerEmail,
                    business_type: businessType,
                    business_name: storeName,
                    street_address: streetAddress,
                    city,
                    state,
                    zip_code: zipCode,
                    country: Country
                })
            })
        } else if (location.pathname === '/Sidebar/store-settings') {
            const url = `${baseUrl}/store/storeId/${storeId}`
            response = await fetch(url, {
                method: "PUT",
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify({
                    owner_email: ownerEmail,
                    business_type: businessType,
                    business_name: storeName,
                    street_address: streetAddress,
                    city,
                    state,
                    zip_code: zipCode,
                    country: Country
                })
            })
        }

        const result = await response.json();
        const { success, message } = result
        if (success) {
            handleSuccess(message);
        }
    }

    return (
        <form onSubmit={handleSubmit}>
            {loading && <p>Loading...</p>}
            <div className="master-list" style={{
                background: getmasterList === false ? 'transparent' : 'rgb(240 223 223)',
                border: getmasterList === false ? 'transparent' : '2px solid rgb(255 187 187)'
            }}>
                <h3>Master Inventory List</h3>
                <div>
                    <input type="file" className="mb-4" onChange={handleFileChange} />
                    <button type="button" className="btnInv" onClick={handleUpload} disabled={loading} >Upload</button>
                </div>
            </div>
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
                        value={businessType}
                        onChange={(e) => setBusinessType(e.target.value)}/>
                </div>
                : null}
            <hr />
            <div className="input-div">
                <label className="profile-label">Owner's email</label>
                <input className="inputFieldProfile"
                    placeholder="Owner's Email"
                    value={ownerEmail}
                    onChange={(e) => setOwnerEmail(e.target.value)} />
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
            <div className="input-div">
                <label className="profile-label">Country</label>
                <input className="inputFieldProfile"
                    placeholder="Country"
                    value={Country}
                    onChange={(e) => setCountry(e.target.value)} />
            </div>
            <hr />
            <div className="button-container">
                <button type="submit" className="submitButtonProfile" >{getButtonText()}</button>
            </div>
        </form>
    );
};

export default StoreInformation;
