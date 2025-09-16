import React, { useState } from "react";
import Modal from "react-modal";
function FilterTaskModal({ show, onClose, onSuccess, storeId }) {
    // const [staffOptions, setStaffOptions] = useState([]);
    // const [selectedStaffId, setSelectedStaffId] = useState('');
    // const userId = localStorage.getItem('UserId');
    const [form, setForm] = useState({
        title: "",
        description: "",
        assignedTo: "",
        status: "",
    });
    const handleChange = e => setForm({ ...form, [e.target.name]: e.target.value });

    // const fetchStaffForStore = useCallback(async (storeId) => {
    //     console.log(userId);
    //     try {
    //         const token = localStorage.getItem('token');
    //         const response = await fetch(`http://localhost:8080/staff/${storeId}`, {
    //             headers: {
    //                 'Authorization': `Bearer ${token}`
    //             }
    //         });
    //         const result = await response.json();
    //         if (result.success) {
    //             setStaffOptions(result.data);
    //         } else {
    //             setStaffOptions([]); // ← important fallback
    //         }
    //     } catch (error) {
    //         console.error('Error fetching staff:', error);
    //         setStaffOptions([]); // ← important fallback on network failure too
    //     }
    // },[userId]);

    // useEffect(() => {
    //     if (storeId) {
    //         fetchStaffForStore(storeId);
    //     }
    // }, [storeId,fetchStaffForStore]);

    const handleSubmit = (e) => {
        e.preventDefault();
        const filters = {
            title: form.title,
            description: form.description,
            status: form.status
        }

        onSuccess(filters);
        onClose();
    }

    if (!show) return null;
    return (
        <Modal isOpen={true} onRequestClose={onClose} ariaHideApp={false} className='demo'>
            <h3 >Filter Task</h3>
            <form onSubmit={handleSubmit}>
                <input name="title" placeholder="Title" onChange={handleChange} />
                <input name="description" placeholder="Description" onChange={handleChange} />
                {/* <select
                    placeholder="Assigned To"
                    className="inputFieldProfile"
                    value={selectedStaffId}
                    onChange={(e) => setSelectedStaffId(e.target.value)}
                >
                    <option value="">Select Staff</option>
                    <option value="Me">Personal</option>
                    {(staffOptions || []).map((staff) => (
                        <option key={staff._id} value={staff._id}>
                            {staff.name} — {staff.role}
                        </option>
                    ))}
                </select> */}
                <select
                    placeholder="Status"
                    className="inputFieldProfile"
                    name="status"
                    onChange={handleChange}>
                    <option value="">Select Status</option>
                    <option value="pending">Pending</option>
                    <option value="In Progress">In Progress</option>
                    <option value="Completed">Completed</option>
                </select>
                <button type="submit">Apply</button>
                <button onClick={onClose} type="button">Cancel</button>
            </form>
        </Modal>
    )
}

export default FilterTaskModal;