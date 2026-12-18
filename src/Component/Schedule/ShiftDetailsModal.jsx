import React from "react";
import Modal from "react-modal";

function ShiftDetailsModal({ show, event, onClose }) {
  if (!event) return null; // prevent crash when no event is selected

  const { title, start, end, location, role } = event;

  // if(!show) return null;

  return (
    <Modal className='demo' isOpen={true} onRequestClose={onClose} id="shift-detail" ariaHideApp={false}>
      <h3>Shift Details</h3>
      <p><strong>Title:</strong> {title}</p>
      <p><strong>Date:</strong> {start.toLocaleDateString()}</p>
      <p><strong>Start:</strong> {start.toLocaleTimeString()}</p>
      <p><strong>End:</strong> {end.toLocaleTimeString()}</p>
      <p><strong>Role:</strong> {role}</p>
      {location && <p><strong>Location:</strong> {location}</p>}
      <button onClick={onClose} className="btn-secondary">Close</button>
    </Modal>
  );
}

export default ShiftDetailsModal;
