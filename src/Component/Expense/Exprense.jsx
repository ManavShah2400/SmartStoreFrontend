import React, { useState, useCallback, useEffect } from "react";
import { Icons } from "../Assest/icons";
import './Expense.css';
import AddExpenseModal from "./Buttons/AddExpenseModal";
import UploadFileModal from "../File Upload/uploadFileModal";
import { dateFormat, handleError, baseUrl, apiError } from "../Common/utils";
import Modal from "react-modal";
import { DesktopDatePicker } from '@mui/x-date-pickers/DesktopDatePicker';
import { format } from 'date-fns';
import DeleteTaskModal from "../Task/DeleteTaskModal";

function Expense() {
    const [loading, setLoading] = useState(false);
    const [search, setSearch] = useState('');
    const [token, setToken] = useState(null);
    const [storeId, setStoreId] = useState(null);
    const [invoice, setInvoice] = useState([]);
    const [cost, setCost] = useState([]);
    const { Search, Add } = Icons;
    const [totalAmount, setTotalAmount] = useState(0);
    const [totalOptAmount, setTotalOptAmount] = useState(0);
    const [staffNames, setStaffNames] = useState({});
    const [showDeleteBox, setShowDeleteBox] = useState(false);
    const [modalMode, setModalMode] = useState(null);
    const [expenseModalMode, setExpenseModalMode] = useState(null);
    const [showExpDeleteBox, setShowExpDeleteBox] = useState(false);
    const [selectCost, setSelectCost] = useState(null);
    const [selectedMonth, setSelectedMonth] = useState(() => new Date());
    const [isPickerOpen, setIsPickerOpen] = useState(false);

    const handleMonthChange = (newDate) => {
        if (newDate && !isNaN(newDate)) setSelectedMonth(newDate);
        setIsPickerOpen(false);
    };
    const handleClose = () => {
        setModalMode(null);
        setExpenseModalMode(null);
        setShowExpDeleteBox(false);
        setShowDeleteBox(false);
    }

    const fetchExpense = useCallback(async (storeId, month) => {
        if (!storeId) return null;
        setLoading(true);
        try {
            const response = await fetch(
                `${baseUrl}/invoice/getInvoice/${storeId}/${format(month, 'MMMM yyyy')}`, {
                method: 'GET',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                }
            });
            const result = await response.json();
            if (result.success) {
                setTotalAmount(result.total_amount);
                setInvoice(result.data);
            } else {
                handleError(apiError(result));
                setTotalAmount(0);
                setInvoice([]);
            }
        } catch (err) {
            console.log("Error: ", err);
        } finally {
            setLoading(false);
        }
    }, [token]);

    const fetchOperatingCost = useCallback(async (storeId, month) => {
        if (!storeId) return null;
        setLoading(true);
        try {
            const response = await fetch(
                `${baseUrl}/operatingCost/getCost/${storeId}/${format(month, 'MMMM yyyy')}`, {
                method: 'GET',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                }
            });
            const result = await response.json();
            if (result.success) {
                setCost(result.data);
                setTotalOptAmount(result.total_amount);
            } else {
                // The API also answers this way when the month has no costs yet
                setCost([]);
                setTotalOptAmount(0);
            }
        } catch (err) {
            handleError(err.message);
            console.log("Error: ", err.message)
        } finally {
            setLoading(false);
        }
    }, [token]);

    // Costs only carry a staff id, so look the names up
    const fetchStaffNames = useCallback(async (storeId) => {
        try {
            const response = await fetch(`${baseUrl}/staff/${storeId}`, {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            const result = await response.json();
            if (result.success) {
                setStaffNames(Object.fromEntries(result.data.map(s => [s.id, `${s.name} - ${s.role}`])));
            }
        } catch (err) {
            console.log("Error: ", err);
        }
    }, [token]);

    useEffect(() => {
        const savedStoreId = localStorage.getItem('storeId');
        setToken(localStorage.getItem('token'));
        setStoreId(savedStoreId);
    }, []);

    const getStatusClass = (status) => {
        if (status === "Paid") return "status paid";
        if (status === "Pending") return "status pending";
        return "status";
    };
    // Whenever storeId updates, fetch inventory
    useEffect(() => {
        if (storeId && token) {
            fetchExpense(storeId, selectedMonth);
            fetchOperatingCost(storeId, selectedMonth)
        };
    }, [storeId, token, fetchExpense, fetchOperatingCost, selectedMonth]);

    useEffect(() => {
        if (storeId && token) fetchStaffNames(storeId);
    }, [storeId, token, fetchStaffNames]);

    const handleRowClick = (cost, action, type) => {
        setSelectCost(cost);
        if (action === 'delete') if (type === 'expense') setShowExpDeleteBox(true); else setShowDeleteBox(true);
        if (action === 'edit') if (type === 'expense') setExpenseModalMode('edit'); else setModalMode('edit');
    }

    return (
        <div className="main">
            {loading && <p>Loading....</p>}
            <div className="actionBar">
                <h1>Expense</h1>
                {/* Search */}
                <div className="searchInv">
                    <Search className='searchInv-icon' />
                    <input
                        type="text"
                        placeholder="Search"
                        className="searchInv-text"
                        value={search}
                        onChange={(e) => setSearch(e.target.value)} />
                </div>
                {/* Filter Button */}
                <button type="button" className="btnInv" onClick={() => setIsPickerOpen(true)}>
                    {selectedMonth ? format(selectedMonth, 'MMMM yyyy') : 'Select a Month'}
                </button>
                {/* The DatePicker component is hidden by default and controlled by state */}
                <Modal
                    isOpen={isPickerOpen}
                    onRequestClose={() => setIsPickerOpen(false)}
                    ariaHideApp={false}
                    id="sales-modal"
                    className="demo">
                    <h3>Select a Month</h3>
                    <DesktopDatePicker
                        views={['month', 'year']}
                        // onClose={() => setIsPickerOpen(false)}
                        value={selectedMonth}
                        onChange={handleMonthChange}
                        maxDate={new Date()}
                    // slotProps={{
                    //     textField: {
                    //         variant: 'standard',
                    //     },
                    // }}
                    />
                    <button style={{ marginTop: '2rem' }} type="button"
                        onClick={() => setIsPickerOpen(false)} >cancel</button>
                </Modal>
                <Modal
                    isOpen={showExpDeleteBox}
                    onRequestClose={handleClose}
                    ariaHideApp={false}
                    id="delete-modal"
                    className="demo">
                    <DeleteTaskModal
                        path={"Invoice"}
                        onClose={handleClose}
                        onSuccess={() => fetchExpense(storeId, selectedMonth)}
                        item={selectCost}
                        storeId={storeId}
                    />
                </Modal>
                <Modal
                    isOpen={showDeleteBox}
                    onRequestClose={handleClose}
                    ariaHideApp={false}
                    id="delete-modal"
                    className="demo">
                    <DeleteTaskModal
                        path={"Operating"}
                        onClose={handleClose}
                        onSuccess={() => fetchOperatingCost(storeId, selectedMonth)}
                        item={selectCost}
                        storeId={storeId}
                    />
                </Modal>
                {/* Add Button */}
                <button type="button" className="btnInv" onClick={() => setExpenseModalMode('add')}>
                    Add <Add className="classAction" />
                </button>
                <Modal
                    isOpen={expenseModalMode !== null}
                    onRequestClose={handleClose}
                    ariaHideApp={false}
                    id="expense-modal"
                    className="demo">
                    <UploadFileModal
                        path='Expense'
                        onClose={handleClose}
                        storeId={storeId}
                        onSuccess={() => fetchExpense(storeId, selectedMonth)}
                        expense={expenseModalMode === 'edit' ? selectCost : null}
                    />
                </Modal>
                {/* Sort Button */}
                <button type="button" className="btnInv">
                    Sort
                </button>
            </div>
            <div className="total_expense">
                <h3>Monthly Expense: </h3>
                <h3>${totalAmount}</h3>
            </div>
            <table className="Expense-table">
                <thead>
                    <tr>
                        <th>No.</th>
                        <th>Expense ID</th>
                        <th>Invoice No.</th>
                        <th>Category</th>
                        <th>Vendor's Name</th>
                        <th>Date</th>
                        <th>Total</th>
                        <th>Payment Method</th>
                        <th>Status</th>
                        <th>Action</th>
                    </tr>
                </thead>
                <tbody>
                    {invoice.map((item, index) => (
                        <tr key={item.id}>
                            <td>{index + 1}</td>
                            <td>{item.id}</td>
                            <td>{item.invoice_number}</td>
                            <td>{item.category}</td>
                            <td>{item.company_name}</td>
                            <td>{dateFormat(item.invoice_date)}</td>
                            <td>${item.total_amount}</td>
                            <td>{item.payment_method}</td>
                            <td>
                                <span className={getStatusClass(item.status)}>{item.status}</span>
                            </td>
                            <td>
                                <button className="btn edit"
                                    onClick={() => handleRowClick(item, 'edit', 'expense')}>Edit</button>
                                <button className="btn delete"
                                    onClick={() => handleRowClick(item, 'delete', 'expense')}>Delete</button>
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
            <div style={{ display: 'flex', flexDirection: 'row', alignItems: 'center', maxHeight: '5rem' }}>
                <h1>Operating Cost</h1>
                <button type="button" className="btnInv" onClick={() => setModalMode('add')}>
                    Add <Add className="classAction" />
                </button>
                <Modal
                    isOpen={modalMode !== null}
                    onRequestClose={handleClose}
                    ariaHideApp={false}
                    id="opterating-modal"
                    className="demo">
                    <AddExpenseModal
                        onClose={handleClose}
                        onSuccess={() => fetchOperatingCost(storeId, selectedMonth)}
                        storeId={storeId}
                        token={token}
                        cost={modalMode === 'edit' ? selectCost : null} />
                </Modal>
            </div>
            <div className="total_expense">
                <h3>Monthly Operating Cost: </h3>
                <h3>${totalOptAmount}</h3>
            </div>
            <table className="Expense-table">
                <thead>
                    <tr>
                        <th>No.</th>
                        <th>Date</th>
                        <th>Category</th>
                        <th>Amount</th>
                        <th>Associate</th>
                        <th>Description</th>
                        <th>Action</th>
                    </tr>
                </thead>
                <tbody>
                    {cost.map((item, index) => (
                        <tr key={item.id}>
                            <td>{index + 1}</td>
                            <td>{dateFormat(item.date)}</td>
                            <td>{item.category}</td>
                            <td>${item.amount}</td>
                            <td>{item.staff_id ? staffNames[item.staff_id] || 'Former staff' : '-'}</td>
                            <td>{item.description || '-'}</td>
                            <td>
                                <button className="btn edit"
                                    onClick={() => handleRowClick(item, 'edit', 'operating')}>Edit</button>
                                <button className="btn delete"
                                    onClick={() => handleRowClick(item, 'delete', 'operating')}>Delete</button>
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    )
}

export default Expense;