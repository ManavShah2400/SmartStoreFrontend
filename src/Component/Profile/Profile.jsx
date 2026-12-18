import React, { useState, useEffect } from "react";
import { useLocation } from "react-router-dom";
import '../Profile/Profile.css';
import StoreInformation from "./storeInformation";
import StaffInformation from "./staffInformation";
import InvoiceInformation from "./InvoiceInformation";
import PosConnection from "./PosConnection";
import BusinessModules from "./BusinessModules";
import { useModules } from "../Common/modules";

function Profile() {
    const location = useLocation();
    // A new owner lands here right after sign up, before any store exists
    const isSetup = location.pathname.toLowerCase() === '/signup/store-setup';
    const [storeId, setStoreId] = useState('');
    const [token, setToken] = useState('');
    // Only the owner can connect the POS (the API refuses managers)
    const isOwner = localStorage.getItem('role') === 'Owner';
    const { has } = useModules();

    useEffect(() => {
        const storedToken = localStorage.getItem("token");
        const storedStoreId = localStorage.getItem("storeId");

        setToken(storedToken);
        setStoreId(storedStoreId);
    }, []);

    // ?tab=pos opens the POS connection tab directly
    const tabParam = new URLSearchParams(location.search).get("tab");
    const [activeSection, setActiveSection] = useState(
        tabParam === "pos" ? "POS" : tabParam === "modules" ? "Modules" : "Store Info");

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
            case "Modules":
                return <BusinessModules storeId={storeId} />;
            case "POS":
                return isOwner ? <PosConnection storeId={storeId} /> : null;
            default:
                return null;
        }
    };

    return (
        <div className="settings-container">
            <div className="settings-header">
                <h1>{isSetup ? 'Set up your store' : 'Business settings'}</h1>
                <p className="page-subtitle">Manage your store details, the modules you use, staff and connections.</p>
                <div className="settings-tabs" role="tablist">
                    <button
                        className={activeSection === "Store Info" ? "active" : ""}
                        onClick={() => setActiveSection("Store Info")}
                    >
                        Store Information
                    </button>
                    {!isSetup && <button
                        className={activeSection === "Modules" ? "active" : ""}
                        onClick={() => setActiveSection("Modules")}
                    >
                        Business &amp; Modules
                    </button>}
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
                    {!isSetup && isOwner && has('posReports') && <button
                        className={activeSection === "POS" ? "active" : ""}
                        onClick={() => setActiveSection("POS")}
                    >
                        POS Connection
                    </button>}
                </div>
            </div>

            <div className="settings-content">{renderSection()}</div>
        </div>
    );
}

export default Profile;