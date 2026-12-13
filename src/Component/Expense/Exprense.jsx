import React, { useState, useCallback, useEffect, useMemo } from "react";
import { Icons } from "../Assest/icons";
import './Expense.css';
import AddExpenseModal from "./Buttons/AddExpenseModal";
import FilterExpenseModal, { emptyExpenseFilters, countActiveFilters, matchesExpenseFilters } from "./Buttons/FilterExpenseModal";
import UploadFileModal from "../File Upload/uploadFileModal";
import { dateFormat, handleError, baseUrl } from "../Common/utils";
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
    const { Search, Add, Filter } = Icons;
    const [totalAmount, setTotalAmount] = useState(null);
    const [totalOptAmount, setTotalOptAmount] = useState(null);
    const [showDeleteBox, setShowDeleteBox] = useState(false);
    const [modalMode, setModalMode] = useState(null);
    const [expenseModalMode, setExpenseModalMode] = useState(null);
    const [showExpDeleteBox, setShowExpDeleteBox] = useState(false);
    const [selectCost, setSelectCost] = useState([]);
    const [selectedMonth, setSelectedMonth] = useState(null);
    const [isPickerOpen, setIsPickerOpen] = useState(false);
    const [showFilter, setShowFilter] = useState(false);
    const [filters, setFilters] = useState(emptyExpenseFilters);
    const activeFilterCount = countActiveFilters(filters);

    // Search + filter popup are applied to the month's expenses on the client.
    const visibleInvoice = useMemo(() => {
        const q = search.trim().toLowerCase();
        return invoice.filter((item) => {
            if (!matchesExpenseFilters(item, filters)) return false;
            if (!q) return true;
            return [item.expense_id, item.invoice_number, item.category, item.company_name, item.payment_method, item.status]
                .some((v) => String(v ?? '').toLowerCase().includes(q));
        });
    }, [invoice, filters, search]);
    const isNarrowed = activeFilterCount > 0 || search.trim() !== '';
    const visibleTotal = visibleInvoice.reduce((sum, item) => sum + (Number(item.total_amount) || 0), 0);

    const handleMonthChange = (newDate) => {
        setSelectedMonth(newDate);
        setIsPickerOpen(false);
    };
    const handleClose = () => {
        setModalMode(null);
        setExpenseModalMode(null);
        setShowExpDeleteBox(false);
        setShowDeleteBox(false);
    }

    const fetchExpense = useCallback(async (storeId, monthYear) => {
        setLoading(true);
        if (!storeId) return null;
        try {
            const response = await fetch(
                `${baseUrl}/invoice/getInvoice/${storeId}/${monthYear}`, {
                method: 'GET',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                }
            });
            const result = await response.json();
            const { success, total } = result;
            if (success) {
                setTotalAmount(total);
                setInvoice(result.data);
                // console.log("Inventory fetched:", result.data);
            } else {
                console.error("Error fetching inventory:", result.message);
                setInvoice([]);
            }
        } catch (err) {
            console.log("Error: ", err);
        } finally {
            setLoading(false);
        }
    }, [token]);

    const fetchOperatingCost = useCallback(async (storeId, monthYear) => {
        setLoading(true);
        if (!storeId) return null;
        try {
            const response = await fetch(
                `${baseUrl}/operatingCost/getCost/${storeId}/${monthYear}`, {
                method: 'GET',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                }
            });
            const result = await response.json();
            const { success, totalAmount } = result;
            if (success) {
                setCost(result.data);
                setTotalOptAmount(totalAmount);
                // console.log("Inventory fetched:", result.data);
            } else {
                console.error("Error fetching inventory:", result.message);
                setCost([]);
            }
        } catch (err) {
            handleError(err.message);
            console.log("Error: ", err.message)
        } finally {
            setLoading(false);
        }
    }, [token]);

    useEffect(() => {
        setSelectedMonth(new Date().toLocaleString("default", { month: "long", year: "numeric" }));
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
                {/* Filter popup */}
                <button type="button" className="btnInv" onClick={() => setShowFilter(true)}>
                    Filter{activeFilterCount > 0 ? ` (${activeFilterCount})` : ''} <Filter className="iconAction" />
                </button>
                <FilterExpenseModal
                    show={showFilter}
                    onClose={() => setShowFilter(false)}
                    onSuccess={setFilters}
                    filters={filters}
                    expenses={invoice}
                />
                {/* Month picker */}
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
                        onSuccess={() => fetchExpense(storeId)}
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
                {isNarrowed && (
                    <>
                        <h3>| Showing {visibleInvoice.length} of {invoice.length}: ${visibleTotal.toFixed(2)}</h3>
                        <button type="button" className="btnInv"
                            onClick={() => { setFilters(emptyExpenseFilters); setSearch(''); }}>
                            Clear filters
                        </button>
                    </>
                )}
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
                    {visibleInvoice.length === 0 && (
                        <tr><td colSpan={10}>{isNarrowed ? 'No expenses match your filters.' : 'No expenses for this month.'}</td></tr>
                    )}
                    {visibleInvoice.map((item, index) => (
                        <tr key={item._id}>
                            <td>{index + 1}</td>
                            <td>{item.expense_id}</td>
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
                    isOpen={modalMode}
                    onRequestClose={handleClose}
                    ariaHideApp={false}
                    id="opterating-modal"
                    className="demo">
                    <AddExpenseModal
                        onClose={handleClose}
                        onSuccess={() => fetchOperatingCost(storeId)}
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
                        <th>Accociate</th>
                        <th>Description</th>
                        <th>Notes</th>
                        <th>Action</th>
                    </tr>
                </thead>
                <tbody>
                    {cost.map((item, index) => (
                        <tr key={item._id}>
                            <td>{index + 1}</td>
                            <td>{dateFormat(item.invoice_date)}</td>
                            <td>{item.category}</td>
                            <td>${item.amount}</td>
                            <td>{item.staffId?.name || ''} - {item.staffId?.role || ''}</td>
                            <td>{item.description || '-'}</td>
                            <td>{item.notes}</td>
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