import React, { useState, useEffect, useCallback } from "react";
import "../Task/Tasks.css";
import AddTaskModal from "./AddTaskModal";
import DeleteTaskModal from "./DeleteTaskModal";
import UpdateTaskModal from "./UpdateTaskModal";
import { Icons } from "../Assest/icons";
import FilterTaskModal from "./FilterTaskModal";
import { handleError, handleSuccess, baseUrl } from "../Common/utils";
import Modal from "react-modal";

function Tasks() {
    const [loading, setLoading] = useState(false);
    const [storeId, setStoreId] = useState(null);
    const [task, setTask] = useState([]);
    const [selectedItem, setSelectedItem] = useState(null);
    const [modalMode, setModalMode] = useState(null);
    const [showDelete, setShowDelete] = useState(false);
    const userId = localStorage.getItem('UserId');
    const [search, setSearch] = useState('');
    const [showFilter, setShowFilter] = useState(false);
    const [token, setToken] = useState('');
    const { Search, Filter, Add } = Icons;

    const fetchTask = useCallback(async (storeIdParam) => {
        setLoading(true);

        if (!storeIdParam) return null;
        try {
            const response = await fetch(`${baseUrl}/task/get/${storeIdParam}`, {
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
    }, [token]);

    const fetchTaskSearch = async (storeId, search) => {
        setLoading(true);
        try {
            const response = await fetch(`${baseUrl}/task/${storeId}/search?query=${search}`, {
                method: 'GET',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                }
            });

            const result = await response.json();
            const { message, success } = result;
            if (success) {
                handleSuccess(message);
                setTask(result.data);
            } else {
                handleError(message)
                console.error("Error fetching task:", result.message);
                setTask([]);
            }
        } catch (err) {
            console.log("Error: ", err.message);
            handleError(err.message);
        } finally {
            setLoading(false);
        }
    }

    const fetchTaskFilter = async (storeId, filters) => {
        setLoading(true);
        if (!storeId || !filters) return null;
        const params = new URLSearchParams();
        if (filters.title) params.append("title", filters.title);
        if (filters.description) params.append("description", filters.description);
        if (filters.status) params.append("status", filters.status);
        try {
            const response = await fetch(`${baseUrl}/task/${storeId}/filter?${params.toString()}`, {
                method: 'GET',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                }
            });
            const result = await response.json();
            const { message, success } = result;
            if (success) {
                handleSuccess(message);
                setTask(result.data);
                console.log("Inventory fetched:", result.data);
            } else {
                console.error("Error fetching inventory:", result.message);
                setTask([]);
            }
        } catch (err) {
            console.log("Error: ", err.message);
            handleError(err.message);
        } finally {
            setLoading(false);
        }
    }

    // On component load, set storeId from localStorage
    useEffect(() => {
        const savedStoreId = localStorage.getItem('storeId');
        const token = localStorage.getItem('token');
        setStoreId(savedStoreId);
        setToken(token);
    }, []);

    // Whenever storeId updates, fetch task
    useEffect(() => {
        if (storeId || token) {
            fetchTask(storeId);
        }
    }, [storeId, token, fetchTask]);

    const getStatusClass = (status) => {
        if (status === "Pending") return "status pending";
        if (status === "In Progress") return "status in-Progress";
        if (status === "Completed") return "status completed";
        return "status";
    };
    const handleFilter = () => setShowFilter(true);
    const handleClose = () => {
        setModalMode(null);
        setShowDelete(false);
        setShowFilter(false);
        setSelectedItem(null);
    };
    const handleRowClick = (task, action) => {
        setSelectedItem(task);
        if (action === 'delete') setShowDelete(true);
        if (action === 'edit') setModalMode('edit');
    }
    const handleKeyDown = (e) => {
        if (e.key === "Enter") {
            e.preventDefault();
            fetchTaskSearch(storeId, search);
        }
    }

    return (
        <div className="mainTask">
            {/* Header */}
            <div className="task__header">
                <h2 className="task__title">Task & To-do List</h2>
                <div className='searchInv'>
                    {/* Search */}
                    <Search className='searchInv-icon' />
                    <input
                        type='text'
                        placeholder='Search Task'
                        className='searchInv-text'
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        onKeyDown={handleKeyDown}
                    />
                </div>
                {/* Filter */}
                <button type="button" className="btnInv" onClick={handleFilter}>
                    Filter <Filter className="iconAction" />
                </button>
                <Modal
                    isOpen={showFilter}
                    onRequestClose={handleClose}
                    ariaHideApp={false}
                    id="filter-modal"
                    className="demo">
                    <FilterTaskModal
                        show={showFilter}
                        onClose={handleClose}
                        storeId={storeId}
                        onSuccess={(filters) => fetchTaskFilter(storeId, filters)} />
                </Modal>

                {/* Add */}
                <button onClick={() => setModalMode('add')} className="btnInv">
                    Add <Add className="iconAction" />
                </button>
            </div>
            <div className="main-task">
                <ul>
                    <li>
                        <span className="legend-color" style={{ background: '#F5F5DC' }}></span>
                        Personal Task or Assigned to You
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
                            <th>Due Date</th>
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
                                <td>{item.dueDate}</td>
                                <td>
                                    <span className={getStatusClass(item.status)}>{item.status}</span>
                                </td>
                                <td>{item.note}</td>
                                <td>
                                    <button className="btn edit" onClick={() => handleRowClick(item, 'edit')}>
                                        Update
                                    </button>
                                    <button className="btn delete" onClick={() => handleRowClick(item, 'delete')}>
                                        Delete
                                    </button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
                <Modal
                    isOpen={showDelete}
                    onRequestClose={handleClose}
                    ariaHideApp={false}
                    id="add-task"
                    className="demo">
                    <DeleteTaskModal
                        onClose={handleClose}
                        onSuccess={() => fetchTask(storeId)}
                        item={selectedItem}
                    />
                </Modal>
                <Modal
                    isOpen={modalMode}
                    onRequestClose={handleClose}
                    ariaHideApp={false}
                    id="add-task"
                    className="demo">
                    <AddTaskModal
                        onClose={handleClose}
                        storeId={storeId}
                        onSuccess={() => fetchTask(storeId)}
                        item={modalMode === 'edit' ? selectedItem : null}
                    />
                </Modal>
            </div>
        </div>
    );
}

export default Tasks;
