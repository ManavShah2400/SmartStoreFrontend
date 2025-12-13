import React, { useState, useEffect } from "react";
import './AddCustomer.css';
import { handleError, handleSuccess, baseUrl } from "../../Common/utils.js";


function AddCustomerModal({ onClose, onSuccess, customer, storeId, token }) {
    const [loading, setLoading] = useState(false);
    const [fullName, setFullName] = useState('');
    const [phoneNumber, setphoneNumber] = useState('');
    const [licenseNumber, setlicenseNumber] = useState('');
    const isEditing = !!customer;

    useEffect(() => {
        if (customer) {
            setFullName(customer.name || '');
            setphoneNumber(customer.phoneNumber || '');
            setlicenseNumber(customer.driverLicense || '');
        } else {
            clearFields()
        }
    }, [customer]);

    const clearFields = () => {
        setFullName('');
        setphoneNumber('');
        setlicenseNumber('');
    }

    const handleSubmit = async (e) => {
        setLoading(true);
        e.preventDefault();
        console.log("tried to add new customer");
        if (!fullName || !phoneNumber || !licenseNumber) {
            console.log("0");
            return handleError("All fields are required")
        }
        if (!/^\d{10}$/.test(phoneNumber)) {
            setLoading(false);
            return handleError("Phone number must be exactly 10 digits");
        }
        if (!/^[A-Za-z0-9]{6,12}$/.test(licenseNumber)) {
            setLoading(false);
            return handleError("License number must be 6–12 alphanumeric characters");
        }
        let result;
        try {
            console.log(1);
            const url = isEditing ? `${baseUrl}/customer/editCustomer/${storeId}/${customer._id}`
                : `${baseUrl}/customer/addCustomer/${storeId}`;

            const response = await fetch(url, {
                method: isEditing ? "PUT" : "POST",
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify({
                    name: fullName,
                    phoneNumber: phoneNumber,
                    driverLicense: licenseNumber,
                })
            });
            console.log(2);
            result = await response.json();
            const { message, success } = result;
            if (success) {
                console.log(3);
                handleSuccess(message);
                if (onSuccess) await onSuccess();
                clearFields();
                onClose();
            } else {
                console.log(5);
                handleError(message);
            }
        } catch (err) {
            handleError(err);
            console.log(err);
        } finally {
            setLoading(false);
        }
    }
    return (
        <div>
            <h2>{isEditing ? "Edit Customer" : "Add New Customer"}</h2>
            <form onSubmit={handleSubmit}>
                <div className="form-group">
                    <label>Full Name</label>
                    <input
                        type="text"
                        required
                        placeholder="Enter Name"
                        value={fullName}
                        pattern="[A-Za-z ]{2,50}"
                        onChange={(e) => setFullName(e.target.value)} />
                </div>
                <div className="form-group">
                    <label>Phone Number</label>
                    <input
                        required
                        type="tel"
                        placeholder="Enter Number"
                        value={phoneNumber}
                        pattern="\d{10}"
                        maxLength={10}
                        onChange={(e) => setphoneNumber(e.target.value)} />
                </div>
                <div className="form-group">
                    <label>Driver's License</label>
                    <input
                        required
                        type="text"
                        placeholder="Enter License Number"
                        value={licenseNumber}
                        pattern="[A-Za-z0-9]{6,13}"
                        onChange={(e) => setlicenseNumber(e.target.value)} />
                </div>
                <button type="Submit">
                    {loading ? (
                        <span>
                            <span className="loader mr-2 inline-block"></span> Loading...
                        </span>
                    ) : (
                        isEditing ? "Edit Customer" : "Add Customer"
                    )}
                </button>
                <button onClick={onClose} type="button">Cancel</button>
            </form>
        </div>
        // <div>
        //     <h2>{isEditing ? "Edit Customer" : "Add New Customer"}</h2>

        // </div>
    );
}

export default AddCustomerModal;