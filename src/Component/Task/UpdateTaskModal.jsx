import React, { useState } from "react";
import Modal from "react-modal";
import { handleError, handleSuccess, baseUrl } from "../Common/utils";

function UpdateTaskModal({ show, onClose, onSuccess, item, storeId }) {
    const [loading, setLoading] = useState(false);
    const [title, setTitle] = useState(item.title);
    const [description, setDescription] = useState(item.description);
    const [note, setNote] = useState(item.note);
    const [status, setStatus] = useState(item.status);

    const clearFields = () => {
        setTitle('');
        setDescription('');
        setNote('');
        setStatus('');
    }
    if (!show) {
        return null;
    }

    const handleSubmit = async (event) => {
        event.preventDefault();
        setLoading(true);
        console.log("Update the task");
        if (!title || !description || !note || !status) {
            return handleError('All fields are required')
        }
        try {
            const token = localStorage.getItem('token');
            const url = `${baseUrl}/task/${storeId}/taskId/${item.id}`;

            const response = await fetch(url, {
                method: "PUT",
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify({
                    title: title,
                    description: description,
                    note: note,
                    status: status
                })
            });
            const result = await response.json();
            const { message, success, error } = result;
            if (success) {
                handleSuccess(message);
                if (onSuccess) await onSuccess();
                clearFields();
                onClose();
            } else if (error) {
                handleError(error);
            }
        } catch (err) {
            console.log('errpe: ', err);
            handleError(err);
        } finally {
            setLoading(false);
        }
    }
    return (
        <Modal isOpen={true} ariaHideApp={false} className='demo'>
            <h3 >Update Task</h3>
            <form onSubmit={handleSubmit}>
                <input name="title" placeholder="Title" required value={title} />
                <input name="description" placeholder="Description" required value={description} />
                <input name="notes" placeholder="Notes" value={note} />
                <select
                    placeholder="Status"
                    className="inputFieldProfile"
                    value={status}
                    onChange={(e) => setStatus(e.target.value)}
                >
                    <option value="">Select Status</option>
                    <option value="Pending">Pending</option>
                    <option value="In Progress">In Progress</option>
                    <option value="Completed">Completed</option>
                </select>
                <button type="Submit">
                    {loading ? (
                        <span>
                            <span className="loader mr-2 inline-block"></span> Loading...
                        </span>
                    ) : (
                        "Update Task"
                    )}
                </button>
                <button onClick={onClose} type="button" className="btn-secondary">Cancel</button>
            </form>
        </Modal>
    )
}

export default UpdateTaskModal;