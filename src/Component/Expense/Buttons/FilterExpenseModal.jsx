import React from "react";
import Modal from "react-modal";

const FilterExpenseModal = ({ show, onClose, onSuccess }) => {
    if (!show) return null;
    return (
        <Modal isOpen={true} onRequestClose={onClose} ariaHideApp={false} className="demo">
            <h3>Filter Expense</h3>
            
        </Modal>
    );
}

export default FilterExpenseModal;