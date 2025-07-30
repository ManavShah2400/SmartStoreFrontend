import React, { useState, useEffect } from "react";
import "../Task/Tasks.css";
import AddTaskModal from "./AddTaskModal";
import DeleteTaskModal from "./DeleteTaskModal";
import UpdateTaskModal from "./UpdateTaskModal";

function Tasks() {
    const [loading, setLoading] = useState(false);
    const [showAddModal, setShowAddModal] = useState(false);
    const [storeId, setStoreId] = useState(null);
    const [task, setTask] = useState([]);
    const [selectedItem, setSelectedItem] = useState(null);
    const [showEdit, setShowEdit] = useState(false);
    const [showDelete, setShowDelete] = useState(false);
    const userId = localStorage.getItem('UserId');

    const fetchTask = async (storeIdParam) => {
        setLoading(true);
        const token = localStorage.getItem('token');
        if (!storeIdParam) return null;
        try {
            setLoading(true);
            const response = await fetch(`http://localhost:8080/task/storeId/${storeIdParam}`, {
                method: 'GET',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                }
            });

            const result = await response.json();

            if (response.ok && Array.isArray(result.data)) {
                setTask(result.data);
                console.log("Task fetched:", result.data);
            } else {
                console.error("Error fetching task:", result.message);
                setTask([]);
            }

        } catch (err) {
            console.error("Fetch error:", err);
            setTask([]);
        } finally {
            setLoading(false);
        }
    };

    // On component load, set storeId from localStorage
    useEffect(() => {
        const savedStoreId = localStorage.getItem('storeId');
        setStoreId(savedStoreId);
    }, []);

    // Whenever storeId updates, fetch task
    useEffect(() => {
        if (storeId) {
            fetchTask(storeId);
        }
    }, [storeId]);

    const getStatusClass = (status) => {
        if (status === "Pending") return "status pending";
        if (status === "In Progress") return "status in-Progress";
        if (status === "Completed") return "status completed";
        return "status";
    };

    const handleEdit = (item) => {
        setSelectedItem(item);
        setShowEdit(true);
    };
    const handleDelete = (item) => {
        setSelectedItem(item);
        setShowDelete(true);
    }
    const handleClose = () => {
        setShowAddModal(false);
        setShowEdit(false);
        setShowDelete(false);
        setSelectedItem(null);
    };
    return (
        <div className="mainTask">
            <div className="task__header">
                <h2 className="task__title">Task & To-do List</h2>
                <button onClick={() => setShowAddModal(true)} className="schedule__add-btn">
                    + Add
                </button>
            </div>
            <div className="main-task">
                <ul>
                    <li>
                        <span className="legend-color" style={{ background: '#F5F5DC' }}></span> Personal Task or Assigned to You
                    </li>
                    <li>
                        <span className="legend-color"></span> Other Tasks
                    </li>
                </ul>
                {task.length === 0 && <span>No Task found.</span>}
                <table className="task-table">
                    <thead>
                        <tr>
                            <th>No.</th>
                            <th>Title</th>
                            <th>Description</th>
                            <th>Assigned To</th>
                            <th>Status</th>
                            <th>Note</th>
                            <th>Action</th>
                        </tr>
                    </thead>
                    <tbody>

                        {task.map((item, index) => (
                            <tr key={item._id} style={{
                                background: item.isPersonal || item.assignedTo?._id === userId ? '#F5F5DC' : ''
                            }}>
                                <td>{index + 1}</td>
                                <td>{item.title}</td>
                                <td>{item.description}</td>
                                <td>{item.assignedTo.name}</td>
                                <td>
                                    <span className={getStatusClass(item.status)}>{item.status}</span>
                                </td>
                                <td>{item.note}</td>
                                <td>
                                    <button className="btn edit" onClick={() => handleEdit(item)}>
                                        Update
                                    </button>
                                    <button className="btn delete" onClick={() => handleDelete(item)}>
                                        Delete
                                    </button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
                {selectedItem && (
                    <UpdateTaskModal
                        show={showEdit}
                        onClose={handleClose}
                        onSuccess={() => fetchTask(storeId)}
                        item={selectedItem}
                    />
                )}
                {selectedItem && (
                    <DeleteTaskModal
                        show={showDelete}
                        onClose={handleClose}
                        onSuccess={() => fetchTask(storeId)}
                        item={selectedItem}
                    />
                )}
                {showAddModal && (
                    <AddTaskModal
                        onClose={handleClose}
                        storeId={storeId}
                        onSuccess={() => fetchTask(storeId)}
                    />
                )}
            </div>
        </div>
    );
}

export default Tasks;
