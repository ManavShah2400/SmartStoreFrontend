import React, { useState, useEffect, useCallback } from "react";
import { Icons } from "../Assest/icons";
import { handleError, handleSuccess, baseUrl } from "../Common/utils";
import EditStaffModal from "./EditStaffModal";
import DeleteTaskModal from "../Task/DeleteTaskModal";

const StaffInformation = ({ storeId, token }) => {
    const { Edit, Delete } = Icons;
    const [role, setRole] = useState('');
    const [staffEmail, setStaffEmail] = useState('');
    const [staffFullName, setStaffFullName] = useState('');
    const [staffNumber, setStaffNUmber] = useState('');
    const [staffList, setStaffList] = useState([]);
    const [loading, setLoading] = useState(false);
    const [showEdit, setShowEdit] = useState(false);
    const [showDelete, setShowDelete] = useState(false);
    const [selectedItem, setSelectedItem] = useState(null);

    //Also implement get staff list
    const fetchStaffForStore = useCallback( async (storeId) => {
        try {
            const response = await fetch(`${baseUrl}/staff/${storeId}`, {
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            });
            const result = await response.json();
            if (result.success) {
                console.log(result.data);
                setStaffList(result.data);
                // setStaffList([...staffList, { staffFullName, staffNumber, staffEmail, role }]);
            } else {
                setStaffList([]); // ← important fallback
            }
        } catch (error) {
            console.error('Error fetching staff:', error);
            setStaffList([]); // ← important fallback on network failure too
        }
    }, [token] );

    useEffect(() => {
        console.log("Fetching staff list...");
        if (storeId) {
            if (storeId) fetchStaffForStore(storeId);
        }
    }, [storeId, fetchStaffForStore]);

    const handleAddStaff = async (e) => {
        setLoading(true);
        e.preventDefault();
        try {
            if (!staffEmail) return;
            const url = `${baseUrl}/staff/stores/${storeId}/staff`;
            const response = await fetch(url, {
                method: "POST",
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify({
                    name: staffFullName,
                    email: staffEmail,
                    phone: staffNumber,
                    role: role
                })
            });
            const result = await response.json();
            const { success, message, error } = result;
            if (success) {
                console.log("In success");
                handleSuccess(message);
                await fetchStaffForStore(storeId);
                setStaffEmail('');
                setStaffFullName('');
                setStaffNUmber('');
                setRole('');
            } else {
                handleError(error);
            }
        } catch (err) {
            console.log("Error: ", err);
            handleError(`Something went wrong: ${err}`);
        }
    };

    const handleEdit = (item) => {
        setShowEdit(true);
        setSelectedItem(item);
    }
    const handleDelete = (item) => {
        setShowDelete(true);
        setSelectedItem(item)
    }
    const handleClose = () => {
        setShowEdit(false);
        setShowDelete(false);
        setSelectedItem(null);
    }
    // const handleRemoveStaff = (index) => {
    //     const updated = [...staffList];
    //     updated.splice(index, 1);
    //     setStaffList(updated);
    // };
    return (
        <div>
            <h2>Invite Staff to store</h2>
            <div className="input-div">
                <label>Full Name</label>
                <input className="inputFieldProfile"
                    placeholder="Full Name"
                    value={staffFullName}
                    onChange={(e) => setStaffFullName(e.target.value)} />
            </div>
            <hr />
            <div className="input-div">
                <label>Email</label>
                <input className="inputFieldProfile" placeholder="Staff's Email"
                    value={staffEmail}
                    onChange={(e) => setStaffEmail(e.target.value)} />
            </div>
            <hr />
            <div className="input-div">
                <label>Contact Number</label>
                <input className="inputFieldProfile" placeholder="Phone Number"
                    value={staffNumber}
                    onChange={(e) => setStaffNUmber(e.target.value)} />
            </div>
            <hr />
            <div className="input-div">
                <label>Role</label>
                <select
                    className="inputFieldProfile"
                    value={role}
                    onChange={(e) => setRole(e.target.value)}
                >
                    <option value="">Select Role</option>
                    <option value="Manager">Manager</option>
                    <option value="Employee">Employee</option>
                </select>
            </div>
            <hr />
            <div className="button-container">
                <button type="button" onClick={handleAddStaff} className="submitButton">
                    {loading ? (
                        <span>
                            <span className="loader mr-2 inline-block"></span> Loading...
                        </span>
                    ) : (
                        "Add Staff"
                    )}
                </button>
            </div>
            <div>
                <h3>Current Staff List</h3>
                <ul className="staff-list mt-2">
                    {staffList.map((member) => (
                        <li key={member._id} className="staff-underlist">
                            <div className="staff-div">
                                <span>Name: {member.staffFullName || member.name} — Role: {member.role}</span>
                                <span>Email: {member.staffEmail || member.email} - Phone Number: {member.staffNumber || member.phone}</span>
                            </div>
                            <button onClick={() => handleEdit(member)} className="btnStaff edit">Edit
                                <Edit style={{ padding: '0 5px' }} />
                            </button>
                            <button onClick={() => handleDelete(member)} className="btnStaff delete">Remove
                                <Delete style={{ padding: '0 5px' }} />
                            </button>
                        </li>
                    ))}
                </ul>
            </div>
            {selectedItem && (
                <EditStaffModal
                    show={showEdit}
                    onClose={handleClose}
                    onSuccess={() => fetchStaffForStore(storeId)}
                    item={selectedItem}
                    token={token}
                />
            )}
            {selectedItem && (
                <DeleteTaskModal
                    show={showDelete}
                    onClose={handleClose}
                    onSuccess={() => fetchStaffForStore(storeId)}
                    item={selectedItem}
                />
            )}
        </div>

    );
}

export default StaffInformation;