import React, { useState, useEffect } from "react";
import Modal from "react-modal";
import { handleError, handleSuccess, baseUrl, toDateInput, apiError } from "../Common/utils";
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
    if (event) {
      const { raw } = event;
      setRaw(raw);
      setForm({
        startDate: toDateInput(raw.shift_date),
        startTime: raw.start_time.slice(0, 5),
        endTime: raw.end_time.slice(0, 5),
        notes: raw.notes || ''
      });
      setSelectedStaffId(String(raw.user_id));
      setScheduleId(raw.id);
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

    if (!selectedStaffId || !form.startDate || (!isEdit && !form.endDate) || !form.startTime || !form.endTime) {
      return handleError("All fields are required.");
    }
    if (form.startTime === form.endTime) {
      return handleError("Start and end time cannot be the same.");
    }
    const dates = isEdit ? [form.startDate] : generateDates(form.startDate, form.endDate, selectedDays);
    if (dates.length === 0) {
      return handleError("Select at least one weekday that falls between the start and end date.");
    }

    setLoading(true);
    let saved = 0;
    try {
      const token = localStorage.getItem("token");
      const staff = staffOptions.find((s) => String(s.id) === selectedStaffId);
      const url = isEdit ? `${baseUrl}/schedule/${storeId}/scheduleId/${scheduleId}`
        : `${baseUrl}/schedule/create-schedule`;
      let result;
      // The API saves one shift per request
      for (const shift_date of dates) {
        const response = await fetch(url, {
          method: isEdit ? "PUT" : "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            shift_date, // "YYYY-MM-DD"
            start_time: form.startTime,
            end_time: form.endTime,
            notes: form.notes,
            ...(isEdit ? {} : {
              storeId,
              userId: Number(selectedStaffId),
              role_in_store: staff?.role_in_store || staff?.role,
            }),
          }),
        });
        result = await response.json();
        if (!result.success) break;
        saved++;
      }

      if (result.success) {
        handleSuccess(isEdit ? result.message : `${saved} shift${saved === 1 ? '' : 's'} added`);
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
        // Close when some shifts were saved, so trying again cannot add them twice
        handleError(saved ? `Only ${saved} of ${dates.length} shifts were added: ${apiError(result)}` : apiError(result));
        if (saved) {
          if (onSuccess) await onSuccess();
          onClose();
        }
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
              disabled={isEdit}
              onChange={(e) => setSelectedStaffId(e.target.value)}
            >
              {/* A saved shift stays with its person: delete it and add a new one to reassign it */}
              {isEdit ? <option value={selectedStaffId}>{event.staffName}</option>
                : <option value="">Select Staff</option>}
              {isEdit ? null : staffOptions.map((staff) => (
                <option key={staff.id} value={staff.id}>
                  {staff.name} — {staff.role_in_store || staff.role}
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
        <button onClick={onClose} type="button" className="btn-secondary">Cancel</button>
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
          storeId={storeId}
        />
      </Modal>
    </div>
  );
}

export default AddShiftModal;
