import React from "react";
import Modal from "react-modal";

const AddExpenseModal = ({show, onClose, onSuccess}) => {
    if(!show) return null;
    return(
        <Modal isOpen={true} onRequestClose={onClose} ariaHideApp={false} className="demo">
            <h3>Add Expense</h3>
        </Modal>
    )
}

export default AddExpenseModal;