import React, { useState, useEffect } from "react";
import '../Profile/Profile.css';
import { handleError, handleSuccess } from "../Common/utils";
import { useNavigate, useLocation } from "react-router-dom";
import StoreInformation from "./storeInformation";
import StaffInformation from "./staffInformation";
import InvoiceInformation from "./InvoiceInformation";

function Profile() {
    const [storeName, setStoreName] = useState('');
    const [businessType, setBusinessType] = useState('');
    const [streetAddress, setStreetAddress] = useState('');
    const [city, setCity] = useState('');
    const [zipCode, setZipCode] = useState('');
    const [state, setState] = useState('');
    const [Country, setCountry] = useState('United States of America');
    //Add owner's email from the api
    const [ownerEmail, setOwnerEmail] = useState('');
    const [staffEmail, setStaffEmail] = useState('');
    const [storeHours, setStoreHours] = useState('');
    const [role, setRole] = useState('');
    const [staffFullName, setStaffFullName] = useState('');
    const [staffNumber, setStaffNUmber] = useState('');
    const [staffList, setStaffList] = useState([]);
    const navigate = useNavigate();
    const location = useLocation();
    const [storeId, setStoreId] = useState('');
    const [token, setToken] = useState('');

    useEffect(() => {
        // Fetch the email from localStorage when the component loads
        const email = localStorage.getItem('email');
        const storeIdFrom = localStorage.getItem('storeId');
        setStoreId(storeIdFrom);
        if (email && localStorage.getItem('role') === "Owner") {
            setOwnerEmail(email);
        }
    }, []);
    const handleAddStaff = (e) => {
        e.preventDefault();
        if (!staffEmail) return;
        setStaffList([...staffList, { staffFullName, staffNumber, staffEmail, role }]);
        setStaffEmail('');
        setStaffFullName('');
        setStaffNUmber('');
        setRole('');
    };

    const handleRemoveStaff = (index) => {
        const updated = [...staffList];
        updated.splice(index, 1);
        setStaffList(updated);
    };
    const getButtonText = () => {
        if (location.pathname === '/Signup/store-setup') {
            return 'Create Store';
        } else if (location.pathname === '/Sidebar/store-settings') {
            return 'Update'
        }
    }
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
        const token = localStorage.getItem('token');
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
        const { success, message, storeId } = result
        if (success) {
            handleSuccess(message);
            //navigate('/Dashboard');
            if (staffList.length > 0) {
                const staffPromises = staffList.map(async (member) => {
                    const response = await fetch('http://localhost:8080/staff/create', {
                        method: "POST",
                        headers: {
                            'Content-Type': 'application/json',
                            'Authorization': `Bearer ${token}`
                        },
                        body: JSON.stringify({
                            name: member.staffFullName,
                            role: member.role,
                            email: member.staffEmail,
                            contactNumber: member.staffNumber,
                            storeId: storeId
                        })
                    });
                    return response.json();
                });
                await Promise.all(staffPromises);
            }
        }
    }

    useEffect(() => {
        const storedToken = localStorage.getItem("token");
        const storedStoreId = localStorage.getItem("storeId");

        setToken(storedToken);
        setStoreId(storedStoreId);
    }, []);

    const [activeSection, setActiveSection] = useState("Store Info");

    const renderSection = () => {
        if (!storeId) return <p>Loading...</p>;
        switch (activeSection) {
            case "Store Info":
                return <StoreInformation storeId={storeId} token={token} />;
            case "Staff":
                return <StaffInformation storeId={storeId} token={token} />;
            case "Invoice":
                return <InvoiceInformation storeId={storeId} token={token}/>;
            default:
                return null;
        }
    };

    return (
        <div className="settings-container">
            {/* Action Bar */}
            <div className="sidebar-profile">
                <h3>Settings</h3>
                <button
                    className={activeSection === "Store Info" ? "active" : ""}
                    onClick={() => setActiveSection("Store Info")}
                >
                    Store Information
                </button>
                <button
                    className={activeSection === "Staff" ? "active" : ""}
                    onClick={() => setActiveSection("Staff")}
                >
                    Staff Information
                </button>
                <button
                    className={activeSection === "Invoice" ? "active" : ""}
                    onClick={() => setActiveSection("Invoice")}
                >
                    Invoice
                </button>
            </div>

            {/* Content */}
            <div className="content" style={{ width: '80%', marginBottom: '2rem' }}>{renderSection()}</div>

        </div>
    );
}

export default Profile;