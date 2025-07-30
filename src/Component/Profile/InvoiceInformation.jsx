import React, { useState, useEffect } from "react";
import { Icons } from "../Assest/icons";
import { handleError } from "../Common/utils";

const InvoiceInformation = ({ storeId, token }) => {
    const [invoiceType, setInvoiceType] = useState([]);
    const { Edit, Delete } = Icons;

    const fetchInvoiceType = async (storeId) => {
        try {
            const response = await fetch(`http://localhost:8080/invoiceType/store/${storeId}`, {
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            });
            const result = await response.json();
            if (result.success) {
                console.log(result.data);
                setInvoiceType(result.data);
                // setStaffList([...staffList, { staffFullName, staffNumber, staffEmail, role }]);
            } else {
                setInvoiceType([]); // ← important fallback
            }
        } catch (err) {
            handleError(`Something went wrong: ${err}`);
        }
    }
    useEffect(() => {
        console.log("Fetching staff list...");
        if (storeId) fetchInvoiceType(storeId);
    }, [storeId]);

    return (
        <div>
            <div className="input-div">
                <label>Invoice Type</label>
                <input className="inputFieldProfile" placeholder="Name" />
            </div>
            <hr />
            <div className="button-container">
                <button type="button" className="submitButton">Add Type</button>
            </div>
            <div>
                <h3>Current Invoice List</h3>
                <ul className="staff-list mt-2">
                    {invoiceType.map((type) => (
                        <li key={type._id} className="staff-underlist">
                            <div className="staff-div">
                                <span>Name: {type.name}</span>
                            </div>
                            <button className="btnStaff edit">Edit
                                <Edit style={{ padding: '0 5px' }} />
                            </button>
                            <button className="btnStaff delete">Delete
                                <Delete style={{ padding: '0 5px' }} />
                            </button>
                        </li>
                    ))}
                </ul>
            </div>
        </div>
    );
}

export default InvoiceInformation;