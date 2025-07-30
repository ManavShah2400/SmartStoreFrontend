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
        // <>
        //     <form className="formProfile" onSubmit={handleSubmit}>
        //         <div className="segment-divider">
        //             <table className="profile-table">
        //                 <tbody>
        //                     <tr>
        //                         <th colSpan={2} style={{ textAlign: "center" }}>Store Locattion</th>
        //                     </tr>
        //                     <tr>
        //                         <th>Street Address</th>
        //                         <td>
        //                             <input className="inputFieldProfile"
        //                                 placeholder="Street Address"
        //                                 type="text"
        //                                 value={streetAddress}
        //                                 onChange={(e) => setStreetAddress(e.target.value)}
        //                             />
        //                         </td>
        //                     </tr>
        //                     <tr>
        //                         <th>City</th>
        //                         <td>
        //                             <input className="inputFieldProfile"
        //                                 placeholder="City"
        //                                 type="text"
        //                                 value={city}
        //                                 onChange={(e) => setCity(e.target.value)}
        //                             />
        //                         </td>
        //                     </tr>
        //                     <tr>
        //                         <th>State</th>
        //                         <td>
        //                             <input className="inputFieldProfile"
        //                                 placeholder="State"
        //                                 type="text"
        //                                 value={state}
        //                                 onChange={(e) => setState(e.target.value)}
        //                             />
        //                         </td>
        //                     </tr>
        //                     <tr>
        //                         <th>Zip Code</th>
        //                         <td>
        //                             <input className="inputFieldProfile"
        //                                 placeholder="Zip Code"
        //                                 type="text"
        //                                 value={zipCode}
        //                                 onChange={(e) => setZipCode(e.target.value)}
        //                             />
        //                         </td>
        //                     </tr>
        //                     <tr>
        //                         <th>Country</th>
        //                         <td>
        //                             <select className="inputFieldProfile"
        //                                 value={Country}
        //                                 style={{ appearance: false }}
        //                                 onChange={(e) => setCountry(e.target.value)}
        //                             >
        //                                 <option value="">Select Country</option>
        //                                 <option value="United States of America">United States of America</option>
        //                                 <option value="Canada">Canada</option>
        //                                 <option value="United Kindom">United Kindom</option>
        //                             </select>
        //                         </td>
        //                     </tr>
        //                 </tbody>
        //             </table>
        //             <table className="profile-table">
        //                 <th colSpan={2} style={{ textAlign: "center" }}>Basic Store Info</th>
        //                 <tbody>
        //                     <tr>
        //                         <th>Business Type</th>
        //                         <td>
        //                             <select className="inputFieldProfile"
        //                                 value={businessType}
        //                                 onChange={(e) => setBusinessType(e.target.value)}>
        //                                 <option value="">Select Business Type</option>
        //                                 <option value="Liqour Store">Liqour Store</option>
        //                                 <option value="Gas Store">Gas Store</option>
        //                                 <option value="Grocery Store">Grocery Store</option>
        //                                 <option value="convenience Store">convenience Store</option>
        //                             </select>
        //                         </td>
        //                     </tr>
        //                     <tr>
        //                         <th>Owner's email</th>
        //                         <td>
        //                             <input className="inputFieldProfile"
        //                                 placeholder="Owner's Email"
        //                                 type="text"
        //                                 value={ownerEmail}
        //                                 onChange={(e) => setOwnerEmail(e.target.value)}
        //                             />
        //                         </td>
        //                     </tr>
        //                     <tr>
        //                         <th>Business Name</th>
        //                         <td>
        //                             <input className="inputFieldProfile"
        //                                 placeholder="Business Name"
        //                                 type="text"
        //                                 value={storeName}
        //                                 onChange={(e) => setStoreName(e.target.value)}
        //                             />
        //                         </td>
        //                     </tr>
        //                     <tr>
        //                         <th>Operating Hours</th>
        //                         <td>
        //                             <input className="inputFieldProfile"
        //                                 placeholder="Store Hours"
        //                                 type="text"
        //                                 value={storeHours}
        //                                 onChange={(e) => setStoreHours(e.target.value)}
        //                             />
        //                         </td>
        //                     </tr>
        //                 </tbody>
        //             </table>
        //         </div>
        //         {/* <button type="submit" className="submitButtonProfile" style={{ display: "block", margin: "auto" }}>
        //             {getButtonText()}
        //         </button> */}
        //         <div className="segment-divider">
        //             <table className="profile-table">
        //                 <tbody>
        //                     <tr>
        //                         <th colSpan={2} style={{ textAlign: "center" }}>Invite Staff to Your Store</th>
        //                     </tr>
        //                     <tr>
        //                         <th>Full Name</th>
        //                         <td>
        //                             <input className="inputFieldProfile"
        //                                 placeholder="Staff's Full Name"
        //                                 type="text"
        //                                 value={staffFullName}
        //                                 onChange={(e) => setStaffFullName(e.target.value)}
        //                             />
        //                         </td>
        //                     </tr>
        //                     <tr>
        //                         <th>Email Address</th>
        //                         <td>
        //                             <input className="inputFieldProfile"
        //                                 placeholder="Staff's Email"
        //                                 type="text"
        //                                 value={staffEmail}
        //                                 onChange={(e) => setStaffEmail(e.target.value)}
        //                             />
        //                         </td>
        //                     </tr>
        //                     <tr>
        //                         <th>Contact Number</th>
        //                         <td>
        //                             <input className="inputFieldProfile"
        //                                 placeholder="Staff's Contact Number"
        //                                 type="text"
        //                                 value={staffNumber}
        //                                 onChange={(e) => setStaffNUmber(e.target.value)}
        //                             />
        //                         </td>
        //                     </tr>
        //                     <tr>
        //                         <th>Role</th>
        //                         <td>
        //                             <select className="inputFieldProfile"
        //                                 value={role}
        //                                 style={{ appearance: false }}
        //                                 onChange={(e) => setRole(e.target.value)}>
        //                                 <option value="">Select Role</option>
        //                                 <option value="Manager">Manager</option>
        //                                 <option value="Employee">Employee</option>
        //                             </select>
        //                         </td>
        //                     </tr>
        //                     <tr>
        //                         <td colSpan="2" style={{ textAlign: "center" }}>
        //                             <button onClick={handleAddStaff} type="button" className="submitButtonProfile">
        //                                 ➕ Add Staff
        //                             </button>
        //                         </td>
        //                     </tr>
        //                 </tbody>
        //             </table>
        //             <table className="profile-table">
        //                 <tbody>
        //                     <tr>
        //                         <th colSpan={2} style={{ textAlign: "center" }}>Current List</th>
        //                     </tr>
        //                     <tr>
        //                         <td colSpan="3">
        //                             <ul className="staff-list mt-2">
        //                                 {staffList.map((member, idx) => (
        //                                     <li key={idx} className="flex justify-between border-b py-2">
        //                                         <span>{member.staffEmail} — {member.role}
        //                                             {member.staffFullName} - {member.staffNumber}
        //                                         </span>
        //                                         <button onClick={() => handleRemoveStaff(idx)} className="text-red-500">❌</button>
        //                                     </li>
        //                                 ))}
        //                             </ul>
        //                         </td>
        //                     </tr>
        //                 </tbody>
        //             </table>
        //         </div>
        //         <button type="submit" className="submitButtonProfile" style={{ display: "block", margin: "auto" }}>
        //             {getButtonText()}
        //         </button>
        //     </form>
        // </>
    );
}

export default Profile;