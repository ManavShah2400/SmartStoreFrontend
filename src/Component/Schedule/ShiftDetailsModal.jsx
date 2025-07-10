import React from "react";
import Modal from "react-modal";

function ShiftDetailsModal({ event, onClose }) {
  const { title, start, end, location, role} = event;

  return (
    <Modal className='demo' isOpen={true} onRequestClose={onClose} ariaHideApp={false}>
      <h3>Shift Details</h3>
      <p><strong>Title:</strong> {title}</p>
      <p><strong>Date:</strong> {start.toLocaleDateString()}</p>
      <p><strong>Start:</strong> {start.toLocaleTimeString()}</p>
      <p><strong>End:</strong> {end.toLocaleTimeString()}</p>
      <p><strong>Location:</strong> {location}</p>
      <p><strong>Role</strong> {role}</p>
      <button onClick={onClose}>Close</button>
    </Modal>
  );
}

export default ShiftDetailsModal;
