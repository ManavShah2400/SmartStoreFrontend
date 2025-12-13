import React, { useState, useEffect } from "react";
import Modal from "react-modal";
import { handleError, handleSuccess, baseUrl } from "../Common/utils";
import DeleteTaskModal from "../Task/DeleteTaskModal";

function AddShiftModal({ onClose, onSuccess, storeId, event }) {
  const [loading, setLoading] = useState(false);
  const [staffOptions, setStaffOptions] = useState([]);
  const [selectedStaffId, setSelectedStaffId] = useState("");
  const [scheduleId, setScheduleId] = useState('');
  const [showDelete, setDeleteModal] = useState(false);
  const [raw, setRaw] = useState(null);

  const weekdays = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

  const [form, setForm] = useState({
    startDate: "",
    endDate: "",
    startTime: "",
    endTime: "",
    notes: "",
  });

  const [selectedDays, setSelectedDays] = useState([]);
  const isEdit = !!event;

  const fetchStaffForStore = async (storeId) => {
    try {
      const token = localStorage.getItem("token");
      const response = await fetch(`${baseUrl}/staff/${storeId}`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      const result = await response.json();
      if (result.success) {
        setStaffOptions(result.data);
      } else {
        setStaffOptions([]);
      }
    } catch (error) {
      console.error("Error fetching staff:", error);
      setStaffOptions([]);
    }
  };
  useEffect(() => {
    // console.log("In useEffect", event);
    // console.log("show", show);
    // console.log("event", event);
    if (event) {
      const { raw } = event;
      // console.log(raw);
      setRaw(raw);
      setForm({
        startDate: raw.shiftDate.split('T')[0] || '',
        startTime: raw.startTime || '',
        endTime: raw.endTime || '',
        notes: raw.notes || ''
      });
      setSelectedStaffId(raw.staffId._id || '');
      setScheduleId(raw._id);
    } else if (!event) {
      setForm({
        startDate: "",
        startTime: "",
        endTime: "",
        notes: "",
      });
      setSelectedStaffId('');
    }
  }, [event]);
  useEffect(() => {
    if (storeId) {
      fetchStaffForStore(storeId);
    }
  }, [storeId]);

  const handleChange = (e) =>
    setForm({ ...form, [e.target.name]: e.target.value });

  const toggleDay = (day) => {
    setSelectedDays((prev) =>
      prev.includes(day) ? prev.filter((d) => d !== day) : [...prev, day]
    );
  };

  const formatDate = (date) => {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");
    return `${year}-${month}-${day}`;
  };

  const generateDates = (startDate, endDate, selectedDays) => {
    if (!startDate || !endDate || !selectedDays || selectedDays.length === 0) return [];

    let start = new Date(startDate + "T00:00:00"); // force local midnight
    const end = new Date(endDate + "T00:00:00");

    const allDates = [];
    const dayMap = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
    const normalized = selectedDays.map(d => d.toLowerCase());

    while (start <= end) {
      const dayName = dayMap[start.getDay()];

      if (normalized.includes(dayName.toLowerCase())) {
        allDates.push(formatDate(start)); // save as YYYY-MM-DD (local)
      }

      start.setDate(start.getDate() + 1);
    }

    return allDates;
  };


  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    if (
      !selectedStaffId ||
        !form.startDate ||
        isEdit ? '' : !form.endDate ||
        !form.startTime ||
      !form.endTime
    ) {
      setLoading(false);
      return handleError("All fields are required.");
    }

    try {
      const dates = generateDates(form.startDate, form.endDate, selectedDays);
      const shifts = dates.map((d) => ({
        shiftDate: d, // "YYYY-MM-DD"
        startTime: form.startTime,
        endTime: form.endTime,
        notes: form.notes,
      }));
      const token = localStorage.getItem("token");
      console.log("edit date", form.startDate);
      console.log("edit time", form.startTime);
      console.log("edit end time", form.endTime);
      console.log(scheduleId);
      const url = isEdit ? `${baseUrl}/schedule/scheduleId/${scheduleId}`
        : `${baseUrl}/schedule/create-schedule`;
      const response = await fetch(url, {
        method: isEdit ? "PUT" : "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: isEdit ? JSON.stringify({
          storeId: storeId,
          staffId: selectedStaffId,
          shiftDate: form.startDate,
          startTime: form.startTime,
          endTime: form.endTime,
          note: form.notes
        }) : JSON.stringify({
          storeId: storeId,
          staffId: selectedStaffId,
          shifts,
        }),
      });

      const result = await response.json();
      const { message, success } = result;

      if (success) {
        handleSuccess(message);
        if (onSuccess) await onSuccess();
        setSelectedStaffId("");
        setForm({
          startDate: "",
          endDate: "",
          startTime: "",
          endTime: "",
          notes: "",
        });
        setSelectedDays([]);
        onClose();
      } else {
        handleError(message);
      }
    } catch (err) {
      handleError(err.message || "Something went wrong");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <h3>{isEdit ? 'Edit Shift' : 'Add New Shift'}</h3>
      <form onSubmit={handleSubmit}>
        <div className="invoice-modal">


          <div className="modalField">
            <label>Select Associate</label>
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
          </div>
          <div className="modalField">
            <label>Start Date</label>
            <input name="startDate" value={form.startDate} type="date" onChange={handleChange} required />
          </div>
          {!isEdit ? <div className="modalField">
            <label>End Date</label>
            <input name="endDate" type="date" onChange={handleChange} required /> </div> : null}

          {!isEdit ? <div>
            <label>Select Days:</label>
            <div style={{ display: "flex", gap: "10px" }}>
              {weekdays.map((day) => (
                <label key={day}>
                  <input
                    type="checkbox"
                    checked={selectedDays.includes(day)}
                    onChange={() => toggleDay(day)}
                  />
                  {day}
                </label>
              ))}
            </div>
          </div>
            : null}
          <div className="modalField">
            <label>Start Time</label>
            <input name="startTime" value={form.startTime} type="time" onChange={handleChange} required />
          </div>
          <div className="modalField">
            <label>End Time</label>
            <input name="endTime" type="time" value={form.endTime} onChange={handleChange} required />
          </div>
          <div className="modalField">
            <label>Notes</label>
            <input name="notes" placeholder="Notes" value={form.notes} onChange={handleChange} />
          </div>
        </div>
        {isEdit ? <div className="two-btn">
          <button type="submit" disabled={loading}>{loading ? 'Editing..' : 'Edit Shift'}</button>
          <button type="button" disabled={loading} style={{ backgroundColor: '#DC2626' }}
            onClick={() => setDeleteModal(true)}>
            {loading ? 'Deleting...' : 'Delete Shift'}</button>
        </div> : <button type="submit" disabled={loading}>
          {loading ? "Adding..." : "Add Shifts"}
        </button>}
        <button onClick={onClose} type="button">Cancel</button>
      </form>
      <Modal
        isOpen={showDelete}
        onRequestClose={() => setDeleteModal(false)}
        ariaHideApp={false}
        id="delete-modal"
        className="demo">
        <DeleteTaskModal
          path={"Schedule"}
          onClose={() => setDeleteModal(false)}
          onSuccess={() => { onClose(); onSuccess() }}
          item={raw}
        />
      </Modal>
    </div>
  );
}

export default AddShiftModal;
