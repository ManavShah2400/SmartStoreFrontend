import React, { useState, useEffect } from "react";
import '../Profile/Profile.css';
import StoreInformation from "./storeInformation";
import StaffInformation from "./staffInformation";
import InvoiceInformation from "./InvoiceInformation";

function Profile() {
    const [storeId, setStoreId] = useState('');
    const [token, setToken] = useState('');

    useEffect(() => {
        // Fetch the email from localStorage when the component loads
        const storeIdFrom = localStorage.getItem('storeId');
        setStoreId(storeIdFrom);
    }, []);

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