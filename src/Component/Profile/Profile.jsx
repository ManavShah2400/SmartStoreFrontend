import React, { useState, useEffect } from "react";
import { useLocation } from "react-router-dom";
import '../Profile/Profile.css';
import StoreInformation from "./storeInformation";
import StaffInformation from "./staffInformation";
import InvoiceInformation from "./InvoiceInformation";

function Profile() {
    const location = useLocation();
    // A new owner lands here right after sign up, before any store exists
    const isSetup = location.pathname.toLowerCase() === '/signup/store-setup';
    const [storeId, setStoreId] = useState('');
    const [token, setToken] = useState('');

    useEffect(() => {
        const storedToken = localStorage.getItem("token");
        const storedStoreId = localStorage.getItem("storeId");

        setToken(storedToken);
        setStoreId(storedStoreId);
    }, []);

    const [activeSection, setActiveSection] = useState("Store Info");

    const renderSection = () => {
        if (isSetup) return <StoreInformation token={token} isSetup />;
        if (!storeId) return <p>No store selected. Please log in again.</p>;
        switch (activeSection) {
            case "Store Info":
                return <StoreInformation storeId={storeId} token={token} />;
            case "Staff":
                return <StaffInformation storeId={storeId} token={token} />;
            case "Invoice":
                return <InvoiceInformation storeId={storeId} token={token} />;
            default:
                return null;
        }
    };

    return (
        <div className="settings-container">
            {/* Action Bar */}
            <div className="sidebar-profile">
                <h1>Business Setting</h1>

                <button
                    className={activeSection === "Store Info" ? "active" : ""}
                    onClick={() => setActiveSection("Store Info")}
                >
                    Store Information
                </button>
                {!isSetup && <button
                    className={activeSection === "Staff" ? "active" : ""}
                    onClick={() => setActiveSection("Staff")}
                >
                    Staff Information
                </button>}
                {!isSetup && <button
                    className={activeSection === "Invoice" ? "active" : ""}
                    onClick={() => setActiveSection("Invoice")}
                >
                    Invoice Types
                </button>}
            </div>

            {/* Content */}
            <div className="content" style={{ width: '80%', marginBottom: '2rem' }}>{renderSection()}</div>

        </div>
    );
}

export default Profile;