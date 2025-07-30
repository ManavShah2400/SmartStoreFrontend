import React, { useState, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { handleError, handleSuccess } from "../Common/utils";

const StoreInformation = ({ storeId, token }) => {
    const navigate = useNavigate();
    const [loading, setLoading] = useState(false);
    const [businessType, setBusinessType] = useState("");
    const [ownerEmail, setOwnerEmail] = useState('');
    const [storeName, setStoreName] = useState('');
    const [streetAddress, setStreetAddress] = useState('');
    const [city, setCity] = useState('');
    const [zipCode, setZipCode] = useState('');
    const [state, setState] = useState('');
    const [Country, setCountry] = useState('United States of America');
    const location = useLocation();

    const getButtonText = () => {
        if (location.pathname === '/Signup/store-setup') {
            return 'Create Store';
        } else if (location.pathname === '/Sidebar/store-settings') {
            return 'Update'
        }
    }
    const fetchStoreDetails = async (storeIdParam) => {
        console.log(storeIdParam);
        console.log('Using token:', token);
        if (!storeIdParam) return null;
        try {
            setLoading(true);
            const response = await fetch(`http://localhost:8080/store/storeId/${storeIdParam}`, {
                method: 'GET',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                }
            });

            const result = await response.json();
            if (result.success) {
                console.log(result.data.businessType);
                setOwnerEmail(result.data.ownerId.email);
                setBusinessType(result.data.businessType);
                setStoreName(result.data.businessName);
                setStreetAddress(result.data.streetAddress);
                setCity(result.data.city);
                setState(result.data.state);
                setZipCode(result.data.zipCode);
                setCountry(result.data.country);
            } else {
                // setTypes([]); // ← important fallback
            }
        } catch (error) {
            console.error('Error fetching staff:', error);
            // setTypes([]); // ← important fallback on network failure too
        } finally {
            setLoading(false);
        }
    }
    useEffect(() => {
        if (storeId) {
            fetchStoreDetails(storeId);
        }
    }, [storeId]);

    //http://localhost:8080/store/684dfb4209a14521f8842736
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
            const url = "http://localhost:8080/store/create-store"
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
            const url = `http://localhost:8080/store/storeId/${storeId}`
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
            <div className="input-div">
                <label>Business Type</label>
                <select
                    className="inputFieldProfile"
                    value={businessType}
                    onChange={(e) => setBusinessType(e.target.value)}
                >
                    <option value="">Select Business Type</option>
                    <option value="Liquor Store">Liquor Store</option>
                    <option value="Gas Store">Gas Store</option>
                    <option value="Grocery Store">Grocery Store</option>
                    <option value="Convenience Store">Convenience Store</option>
                </select>
            </div>
            <hr />
            <div className="input-div">
                <label>Owner's email</label>
                <input className="inputFieldProfile"
                    placeholder="Owner's Email"
                    value={ownerEmail}
                    onChange={(e) => setOwnerEmail(e.target.value)} />
            </div>
            <hr />
            <div className="input-div">
                <label>Business Name</label>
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
                <label>Street Address</label>
                <input className="inputFieldProfile"
                    placeholder="Street Address"
                    value={streetAddress}
                    onChange={(e) => setStreetAddress(e.target.value)} />
            </div>
            <hr />
            <div className="input-div">
                <label>City</label>
                <input className="inputFieldProfile"
                    placeholder="City"
                    value={city}
                    onChange={(e) => setCity(e.target.value)} />
            </div>
            <hr />
            <div className="input-div">
                <label>State</label>
                <input className="inputFieldProfile"
                    placeholder="State"
                    value={state}
                    onChange={(e) => setState(e.target.value)} />
            </div>
            <hr />
            <div className="input-div">
                <label>Zip Code</label>
                <input className="inputFieldProfile"
                    placeholder="Zip Code"
                    value={zipCode}
                    onChange={(e) => setZipCode(e.target.value)} />
            </div>
            <hr />
            <div className="input-div">
                <label>Country</label>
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
