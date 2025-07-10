import React, { useState, useEffect } from "react";
import Modal from "react-modal";
import { handleError, handleSuccess } from "../Common/utils";

function AddShiftModal({ onClose, onSuccess, storeId}) {
  const [loading, setLoading] = useState(false);
  const [staffOptions, setStaffOptions] = useState([]);
  const [selectedStaffId, setSelectedStaffId] = useState('');
  const [form, setForm] = useState({
    date: "",
    startTime: "",
    endTime: "",
    location: "",
    notes: ""
  });

  const fetchStaffForStore = async (storeId) => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`http://localhost:8080/staff/${storeId}`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      const result = await response.json();
      if (result.success) {
        setStaffOptions(result.data);
      } else {
        setStaffOptions([]); // ← important fallback
      }
    } catch (error) {
      console.error('Error fetching staff:', error);
      setStaffOptions([]); // ← important fallback on network failure too
    }
  };

  useEffect(() => {
    if (storeId) {
      fetchStaffForStore(storeId);
    }
  }, [storeId]);


  const handleChange = e => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async e => {
    e.preventDefault();
    setLoading(true);
    if (!selectedStaffId || !form.date || !form.startTime || !form.endTime) {
      return handleError("All fields are required")
    } try {
      const token = localStorage.getItem('token');
      const url = `http://localhost:8080/schedule/create-schedule`;

      const response = await fetch(url, {
        method: "POST",
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          storeId: storeId,
          staffId: selectedStaffId,
          shiftDate: form.date,
          startTime: form.startTime,
          endTime: form.endTime,
          location: form.location,
          notes: form.notes
        })
      });
      const result = await response.json();
      const { message, success } = result;
      if (success) {
        handleSuccess(message);
        if (onSuccess) await onSuccess();
        setSelectedStaffId('');
        setForm('');
        onClose();
      } else {
        handleError(message);
      }
    } catch (err) {
      handleError(err);
      console.log(err);
    } finally {
      setLoading(false);
    }
    // onClose();
  };

  return (
    <Modal isOpen={true} onRequestClose={onClose} ariaHideApp={false} className='demo'>
      <h3 >Add New Shift</h3>
      <form onSubmit={handleSubmit}>
        <select
          className="inputFieldProfile"
          value={selectedStaffId}
          onChange={(e) => setSelectedStaffId(e.target.value)}
        >
          <option value="">Select Staff</option>
          {(staffOptions || []).map((staff) => (
            <option key={staff._id} value={staff._id}>
              {staff.name} — {staff.role}
            </option>
          ))}
        </select>
        <input name="date" type="date" onChange={handleChange} required />
        <input name="startTime" type="time" onChange={handleChange} required />
        <input name="endTime" type="time" onChange={handleChange} required />
        <input name="location" placeholder="Location" onChange={handleChange} />
        <input name="notes" placeholder="Notes" onChange={handleChange} />
        <button type="submit">Add Shift</button>
        <button onClick={onClose} type="button">Cancel</button>
      </form>
    </Modal>
  );
}

export default AddShiftModal;
